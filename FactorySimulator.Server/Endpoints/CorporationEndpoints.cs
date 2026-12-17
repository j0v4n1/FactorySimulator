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

    private static int CalculateTotalFacilitiesPowerConsumption(IEnumerable<Facility> facilities,
      Facility energyStation)
    {
        var total = facilities.Where(e => e.IsConnect)
          .Where(e => e.PowerSupplyStation?.Id == energyStation.Id)
          .Sum(e => e.Equipment.PowerConsumption * e.EquipmentCount);

        return total;
    }

    private static int CalculateTotalEnergyStationPower(Facility energyStation)
    {
        return energyStation.EquipmentCount * energyStation.Equipment.ProductionPerSecond * 1000;
    }

    public static void MapEndpoints(WebApplication app)
    {
        app.MapGet("/api/corporation", (Game game) =>
        {
            var facilities = game.Corporation.Facilities.Select(e => new
            {
                e.Id,
                e.Name,
                e.EquipmentCount,
                e.Employees,
                e.TotalConstructionCost,
                e.Construction,
                PowerSupplyStationId = e.PowerSupplyStation?.Id,
                ConnectedFacilityIds = e.ConnectedFacilities?.Select(connected => connected.Id).ToArray()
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
                FacilityId = w.Facility?.Id,
                w.Capacity,
                w.Distance,
                w.RentPrice,
                w.BuildPrice,
                w.Items
            }).ToList();

            return Results.Ok(new
            {
                game.Corporation.Balance,
                facilities,
                warehouses
            });
        });

        app.MapPost("/api/corporation/connect", async (Game game, JsonElement body, AppDbContext db) =>
        {
            var facilityId = body.GetProperty("facilityId").GetGuid();

            var energyStationId = body.GetProperty("energyStationId").GetGuid();

            var facilityModels = await db.Facilities.ToListAsync();

            var energyStationModel = facilityModels.FirstOrDefault(e => e.Id == energyStationId);
            if (energyStationModel is null) return Results.BadRequest("Power plant not found.");

            var facilityModel = facilityModels.FirstOrDefault(e => e.Id == facilityId);
            if (facilityModel is null) return Results.BadRequest("Facility not found in the database.");

            var facility = game.Corporation.Facilities.FirstOrDefault(e => e.Id == facilityId);
            if (facility is null) return Results.BadRequest("Facility not found in the current game.");

            var energyStation = game.Corporation.Facilities.FirstOrDefault(e => e.Id == energyStationId);
            if (energyStation is null || energyStation.Category != ConstructionCategory.Energy)
                return Results.BadRequest("Power plant not found.");

            var totalFacilitiesPowerConsumption =
          CalculateTotalFacilitiesPowerConsumption(game.Corporation.Facilities, energyStation);
            var totalEnergyStationPower = CalculateTotalEnergyStationPower(energyStation);
            var totalConnectingFacilityPowerConsumption = facility.Equipment.PowerConsumption * facility.EquipmentCount;

            if (totalEnergyStationPower -
            totalFacilitiesPowerConsumption <
            totalConnectingFacilityPowerConsumption)
                return Results.Conflict("insufficient_power");

            var connectedIds = energyStationModel.ConnectedFacilityIds ??= [];

            if (!connectedIds.Contains(facilityId))
                connectedIds.Add(facilityModel.Id);
            else
                return Results.Conflict("already_connected");

            facilityModel.PowerSupplyStationId = energyStationId;
            facilityModel.IsConnect = true;
            facilityModel.Status = FacilityStatus.Operational;

            if (!energyStation.ConnectedFacilities.Contains(facility))
                energyStation.ConnectedFacilities.Add(facility);
            else
                return Results.Conflict("already_connected");

            await db.SaveChangesAsync();

            facility.PowerSupplyStation = energyStation;
            facility.IsConnect = true;
            facility.Status = FacilityStatus.Operational;

            return Results.Ok();
        });

        app.MapPatch("/api/corporation/facilities/{id:guid}/employees",
          async (Guid id, UpdateFacilitySettingsRequest request, Game game,
            AppDbContext db, CancellationToken cancellationToken) =>
          {
              if (request.Employees is not int employees)
                  return Results.BadRequest("Enter the number of employees.");

              await SettingsLock.WaitAsync(cancellationToken);

              try
              {
                  var facility = game.Corporation.Facilities.FirstOrDefault(e => e.Id == id);
                  if (facility is null)
                      return Results.NotFound("Facility not found.");

                  var construction = facility.Construction;
                  if (employees < construction.MinEmployees || employees > construction.MaxEmployees)
                      return Results.BadRequest("Invalid employee count.");

                  var model = await db.Facilities.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
                  if (model is null)
                      return Results.NotFound("Facility not found in the database.");

                  model.Employees = employees;
                  await db.SaveChangesAsync();

                  facility.UpdateSettings(null, employees);
                  return Results.NoContent();
              }
              finally
              {
                  SettingsLock.Release();
              }
          });

        app.MapPatch("/api/corporation/facilities/{id:guid}/equipment",
          async (Guid id, UpdateFacilitySettingsRequest request, Game game,
            AppDbContext db, CancellationToken cancellationToken) =>
          {
              if (request.EquipmentCount is not int equipmentCount)
                  return Results.BadRequest("Enter the number of machines.");

              await SettingsLock.WaitAsync(cancellationToken);

              try
              {
                  var facilities = game.Corporation.Facilities;
                  var facility = facilities.FirstOrDefault(e => e.Id == id);
                  if (facility is null)
                      return Results.NotFound("Facility not found.");

                  var allowedEquipment = facility.Construction.AllowedEquipment;
                  if (equipmentCount < allowedEquipment.MinCount || equipmentCount > allowedEquipment.MaxCount)
                      return Results.BadRequest("Invalid machine count.");

                  if (facility.Category == ConstructionCategory.Energy)
                  {
                      var currentLoad = CalculateTotalFacilitiesPowerConsumption(facilities, facility);
                      var newStationPower = equipmentCount * facility.Equipment.ProductionPerSecond * 1000;

                      if (currentLoad > newStationPower)
                          return Results.Conflict("not_enough_power");
                  }
                  else if (facility.IsConnect && facility.PowerSupplyStation is { } station)
                  {
                      var currentLoad = CalculateTotalFacilitiesPowerConsumption(facilities, station);
                      var equipmentDifference = equipmentCount - facility.EquipmentCount;
                      var newLoad = currentLoad + equipmentDifference * facility.Equipment.PowerConsumption;

                      if (newLoad > CalculateTotalEnergyStationPower(station))
                          return Results.Conflict("not_enough_power");
                  }

                  var model = await db.Facilities.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
                  if (model is null)
                      return Results.NotFound("Facility not found in the database.");

                  model.EquipmentCount = equipmentCount;
                  await db.SaveChangesAsync();

                  facility.UpdateSettings(equipmentCount, null);
                  return Results.NoContent();
              }
              finally
              {
                  SettingsLock.Release();
              }
          });

        app.MapDelete("/api/corporation/facilities/{id:guid}/power-connection", async (Guid id, Game game,
          AppDbContext db) =>
        {
            var facilityModel = await db.Facilities.FirstOrDefaultAsync(em => em.Id == id);
            var facilityObject = game.Corporation.Facilities.FirstOrDefault(e => e.Id == id);

            if (facilityModel is null || facilityObject is null)
            {
                return Results.NotFound("Facility not found.");
            }

            var energyStationObject = facilityObject.PowerSupplyStation;

            if (energyStationObject is null || !facilityObject.IsConnect)
            {
                return Results.NotFound("Power plant not found or facility not connected.");
            }

            var energyStationModel = db.Facilities.FirstOrDefault(es => energyStationObject.Id == es.Id);

            if (energyStationModel is null || !facilityModel.IsConnect)
            {
                return Results.NotFound("Power plant not found or facility not connected.");
            }

            energyStationModel.ConnectedFacilityIds?.Remove(facilityModel.Id);
            facilityModel.IsConnect = false;
            facilityModel.PowerSupplyStationId = null;
            facilityModel.Status = FacilityStatus.AwaitingPowerConnection;

            await db.SaveChangesAsync();

            energyStationObject.ConnectedFacilities.Remove(facilityObject);
            facilityObject.IsConnect = false;
            facilityObject.PowerSupplyStation = null;
            facilityObject.Status = FacilityStatus.AwaitingPowerConnection;

            return Results.StatusCode(204);

        });

        app.MapDelete("/api/corporation/facilities/{id:guid}", async (Guid id, Game game,
          AppDbContext db) =>
        {
            var facilityModel = await db.Facilities.FirstOrDefaultAsync(em => em.Id == id);
            var logistcsRoutes = await db.LogisticsRoutes.ToListAsync();
            var facilityObject = game.Corporation.Facilities.FirstOrDefault(e => e.Id == id);
            var logisticsNodePosition = await db.LogisticsNodePositions.FirstOrDefaultAsync(l => l.NodeId == id);

            if (logisticsNodePosition is not null) db.LogisticsNodePositions.Remove(logisticsNodePosition);

            if (logistcsRoutes.Any(r => r.TargetId == id && r.TargetType == NodeType.Facility) || logistcsRoutes.Any(r => r.SourceId == id && r.SourceType == NodeType.Facility))
            {
                return Results.Conflict("facility_has_routes");
            }

            if (facilityModel is null || facilityObject is null)
            {
                return Results.NotFound("facility_not_found");
            }

            if (game.Corporation.WarehouseToFacilityRoutes.Any(r => r.Target.Id == id) || game.Corporation.FacilityToWarehouseRoutes.Any(r => r.Source.Id == id))
            {
                return Results.Conflict("facility_has_routes");
            }

            if (!game.Corporation.CanRemoveFacility(facilityObject)) return Results.Conflict("facility_cant_remove");

            db.Facilities.Remove(facilityModel);

            await db.SaveChangesAsync();

            game.Corporation.RemoveFacility(facilityObject);

            return Results.Ok(new { id = facilityObject.Id });

        });
    }
}