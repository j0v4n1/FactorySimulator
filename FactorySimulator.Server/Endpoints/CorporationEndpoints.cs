using System.Text.Json;
using FactorySimulator.Core;
using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Server.Contracts;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public static class CorporationEndpoints
{
    private static readonly SemaphoreSlim SettingsLock = new(1, 1);

    private static int CalculateTotalEnterprisesPowerConsumption(IEnumerable<Enterprise> enterprises,
      Enterprise energyStation)
    {
        var total = enterprises.Where(e => e.IsConnect)
          .Where(e => e.PowerSupplyStation?.Id == energyStation.Id)
          .Sum(e => e.Equipment.PowerConsumption * e.EquipmentCount);

        return total;
    }

    private static int CalculateTotalEnergyStationPower(Enterprise energyStation)
    {
        return energyStation.EquipmentCount * energyStation.Equipment.ProductionPerSecond * 1000;
    }

    public static void MapEndpoints(WebApplication app)
    {
        app.MapGet("/api/corporation", (Game game) =>
        {
            var enterprises = game.Corporation.Enterprises.Select(e => new
            {
                e.Id,
                e.Name,
                e.EquipmentCount,
                e.Employees,
                e.TotalConstructionCost,
                e.Construction,
                PowerSupplyStationId = e.PowerSupplyStation?.Id,
                ConnectedEnterpriseIds = e.ConnectedEnterprises?.Select(connected => connected.Id).ToArray()
                                   ?? Array.Empty<Guid>(),
                e.IsConnect,
                e.Category,
                e.Status,
                e.Recipe,
                e.Equipment,
                DepositId = e.Deposit?.Id
            }).ToList();

            var warehouses = game.Corporation.Warehouses.Select(w => new
            {
                w.Id,
                w.Name,
                w.Size,
                Type = w.TypeEnum,
                EnterpriseId = w.Enterprise?.Id,
                w.Capacity,
                w.Distance,
                w.RentPrice,
                w.BuildPrice,
                w.Items
            }).ToList();

            return Results.Ok(new
            {
                game.Corporation.Balance,
                enterprises,
                warehouses
            });
        });

        app.MapPost("/api/corporation/connect", async (Game game, JsonElement body, AppDbContext db) =>
        {
            var enterpriseId = body.GetProperty("enterpriseId").GetGuid();

            var energyStationId = body.GetProperty("energyStationId").GetGuid();

            var enterpriseModels = await db.Enterprises.ToListAsync();

            var energyStationModel = enterpriseModels.FirstOrDefault(e => e.Id == energyStationId);
            if (energyStationModel is null) return Results.BadRequest("Не найдена электростанция в БД по ID");

            var enterpriseModel = enterpriseModels.FirstOrDefault(e => e.Id == enterpriseId);
            if (enterpriseModel is null) return Results.BadRequest("Не найдено предприятие в БД по ID");

            var enterprise = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == enterpriseId);
            if (enterprise is null) return Results.BadRequest("Не найдено предприятие в ОП по ID");

            var energyStation = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == energyStationId);
            if (energyStation is null || energyStation.Category != ConstructionCategory.Energy)
                return Results.BadRequest("Не найдена электростанция");

            var totalEnterprisesPowerConsumption =
          CalculateTotalEnterprisesPowerConsumption(game.Corporation.Enterprises, energyStation);
            var totalEnergyStationPower = CalculateTotalEnergyStationPower(energyStation);
            var totalConnectingEnterprisePowerConsumption = enterprise.Equipment.PowerConsumption * enterprise.EquipmentCount;

            if (totalEnergyStationPower -
            totalEnterprisesPowerConsumption <
            totalConnectingEnterprisePowerConsumption)
                return Results.Conflict("insufficient_power");

            var connectedIds = energyStationModel.ConnectedEnterpriseIds ??= [];

            if (!connectedIds.Contains(enterpriseId))
                connectedIds.Add(enterpriseModel.Id);
            else
                return Results.Conflict("already_connected");

            enterpriseModel.PowerSupplyStationId = energyStationId;
            enterpriseModel.IsConnect = true;
            enterpriseModel.Status = EnterpriseStatus.Operational;

            if (!energyStation.ConnectedEnterprises.Contains(enterprise))
                energyStation.ConnectedEnterprises.Add(enterprise);
            else
                return Results.Conflict("already_connected");

            await db.SaveChangesAsync();

            enterprise.PowerSupplyStation = energyStation;
            enterprise.IsConnect = true;
            enterprise.Status = EnterpriseStatus.Operational;

            return Results.Ok();
        });

        app.MapPatch("/api/corporation/enterprises/{id:guid}/employees",
          async (Guid id, UpdateEnterpriseSettingsRequest request, Game game,
            AppDbContext db, CancellationToken cancellationToken) =>
          {
              if (request.Employees is not int employees)
                  return Results.BadRequest("Укажи количество сотрудников");

              await SettingsLock.WaitAsync(cancellationToken);

              try
              {
                  var enterprise = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == id);
                  if (enterprise is null)
                      return Results.NotFound("Предприятие не найдено");

                  var construction = enterprise.Construction;
                  if (employees < construction.MinEmployees || employees > construction.MaxEmployees)
                      return Results.BadRequest("Недопустимое количество сотрудников");

                  var model = await db.Enterprises.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
                  if (model is null)
                      return Results.NotFound("Предприятие не найдено в БД");

                  model.Employees = employees;
                  await db.SaveChangesAsync();

                  enterprise.UpdateSettings(null, employees);
                  return Results.NoContent();
              }
              finally
              {
                  SettingsLock.Release();
              }
          });

        app.MapPatch("/api/corporation/enterprises/{id:guid}/equipment",
          async (Guid id, UpdateEnterpriseSettingsRequest request, Game game,
            AppDbContext db, CancellationToken cancellationToken) =>
          {
              if (request.EquipmentCount is not int equipmentCount)
                  return Results.BadRequest("Укажи количество оборудования");

              await SettingsLock.WaitAsync(cancellationToken);

              try
              {
                  var enterprises = game.Corporation.Enterprises;
                  var enterprise = enterprises.FirstOrDefault(e => e.Id == id);
                  if (enterprise is null)
                      return Results.NotFound("Предприятие не найдено");

                  var allowedEquipment = enterprise.Construction.AllowedEquipment;
                  if (equipmentCount < allowedEquipment.MinCount || equipmentCount > allowedEquipment.MaxCount)
                      return Results.BadRequest("Недопустимое количество оборудования");

                  if (enterprise.Category == ConstructionCategory.Energy)
                  {
                      var currentLoad = CalculateTotalEnterprisesPowerConsumption(enterprises, enterprise);
                      var newStationPower = equipmentCount * enterprise.Equipment.ProductionPerSecond * 1000;

                      if (currentLoad > newStationPower)
                          return Results.Conflict("not_enough_power");
                  }
                  else if (enterprise.IsConnect && enterprise.PowerSupplyStation is { } station)
                  {
                      var currentLoad = CalculateTotalEnterprisesPowerConsumption(enterprises, station);
                      var equipmentDifference = equipmentCount - enterprise.EquipmentCount;
                      var newLoad = currentLoad + equipmentDifference * enterprise.Equipment.PowerConsumption;

                      if (newLoad > CalculateTotalEnergyStationPower(station))
                          return Results.Conflict("not_enough_power");
                  }

                  var model = await db.Enterprises.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
                  if (model is null)
                      return Results.NotFound("Предприятие не найдено в БД");

                  model.EquipmentCount = equipmentCount;
                  await db.SaveChangesAsync();

                  enterprise.UpdateSettings(equipmentCount, null);
                  return Results.NoContent();
              }
              finally
              {
                  SettingsLock.Release();
              }
          });

        app.MapDelete("/api/corporation/enterprises/{id:guid}/power-connection", async (Guid id, Game game,
          AppDbContext db) =>
        {
            var enterpriseModel = await db.Enterprises.FirstOrDefaultAsync(em => em.Id == id);
            var enterpriseObject = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == id);

            if (enterpriseModel is null || enterpriseObject is null)
            {
                return Results.NotFound("Предприятие не найдено");
            }

            var energyStationObject = enterpriseObject.PowerSupplyStation;

            if (energyStationObject is null || !enterpriseObject.IsConnect)
            {
                return Results.NotFound("Не найдена станция или предприятие не подключено");
            }

            var energyStationModel = db.Enterprises.FirstOrDefault(es => energyStationObject.Id == es.Id);

            if (energyStationModel is null || !enterpriseModel.IsConnect)
            {
                return Results.NotFound("Не найдена станция в БД или предприятие не подключено");
            }

            energyStationModel.ConnectedEnterpriseIds?.Remove(enterpriseModel.Id);
            enterpriseModel.IsConnect = false;
            enterpriseModel.PowerSupplyStationId = null;
            enterpriseModel.Status = EnterpriseStatus.AwaitingPowerConnection;

            await db.SaveChangesAsync();

            energyStationObject.ConnectedEnterprises.Remove(enterpriseObject);
            enterpriseObject.IsConnect = false;
            enterpriseObject.PowerSupplyStation = null;
            enterpriseObject.Status = EnterpriseStatus.AwaitingPowerConnection;

            return Results.StatusCode(204);

        });

        app.MapDelete("/api/corporation/enterprises/{id:guid}", async (Guid id, Game game,
          AppDbContext db) =>
        {
            var enterpriseModel = await db.Enterprises.FirstOrDefaultAsync(em => em.Id == id);
            var logistcsRoutes = await db.LogisticsRoutes.ToListAsync();
            var enterpriseObject = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == id);
            var logisticsNodePosition = await db.LogisticsNodePositions.FirstOrDefaultAsync(l => l.NodeId == id);

            if (logisticsNodePosition is not null) db.LogisticsNodePositions.Remove(logisticsNodePosition);

            if (logistcsRoutes.Any(r => r.TargetId == id && r.TargetType == NodeType.Enterprise) || logistcsRoutes.Any(r => r.SourceId == id && r.SourceType == NodeType.Enterprise))
            {
                return Results.Conflict("enterprise_has_routes");
            }

            if (enterpriseModel is null || enterpriseObject is null)
            {
                return Results.NotFound("enterprise_not_found");
            }

            if (game.Corporation.WarehouseToEnterpriseRoutes.Any(r => r.Target.Id == id) || game.Corporation.EnterpriseToWarehouseRoutes.Any(r => r.Source.Id == id))
            {
                return Results.Conflict("enterprise_has_routes");
            }

            if (!game.Corporation.CanRemoveEnterprise(enterpriseObject)) return Results.Conflict("enterprise_cant_remove");

            db.Enterprises.Remove(enterpriseModel);

            await db.SaveChangesAsync();

            game.Corporation.RemoveEnterprise(enterpriseObject);

            return Results.Ok(new { id = enterpriseObject.Id });

        });
    }
}