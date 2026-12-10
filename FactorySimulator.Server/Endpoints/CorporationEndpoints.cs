using System.Text.Json;
using FactorySimulator.Core;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using Microsoft.EntityFrameworkCore;
using FactorySimulator.Server.Contracts;

namespace FactorySimulator.Server.Endpoints;

public static class CorporationEndpoints
{
  private static readonly SemaphoreSlim SettingsLock = new(1, 1);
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

      var enterprises = await db.Enterprises.ToListAsync();

      var enterpriseModel = enterprises.FirstOrDefault(e => e.Id == enterpriseId);

      if (enterpriseModel is null) return Results.BadRequest("Не найдено предприятие в БД по ID");

      var enterprise = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == enterpriseId);
      if (enterprise is null) return Results.BadRequest("Не найдено предприятие в ОП по ID");

      var energyStation = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == energyStationId);
      if (energyStation is null) return Results.BadRequest("Не найдена электростанция");

      enterpriseModel.PowerSupplyStationId = energyStationId;
      enterpriseModel.IsConnect = true;

      await db.SaveChangesAsync();

      enterprise.PowerSupplyStation = energyStation;
      enterprise.IsConnect = true;
      enterprise.Status = EnterpriseStatus.Operational;

      return Results.Ok();
    });
    
    app.MapPatch("/api/corporation/enterprises/{id:guid}",
      async (Guid id, UpdateEnterpriseSettingsRequest request, Game game,
        AppDbContext db, CancellationToken cancellationToken) =>
      {
        var equipmentCount = request.EquipmentCount;
        var employees = request.Employees;

        if (equipmentCount is null && employees is null)
          return Results.BadRequest("Укажи количество оборудования или сотрудников");

        await SettingsLock.WaitAsync(cancellationToken);

        try
        {
          var enterprise = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == id);
          if (enterprise is null)
            return Results.NotFound("Предприятие не найдено");

          var construction = enterprise.Construction;
          var equipment = construction.AllowedEquipment;

          if (equipmentCount.HasValue &&
              (equipmentCount.Value < equipment.MinCount ||
               equipmentCount.Value > equipment.MaxCount))
            return Results.BadRequest("Недопустимое количество оборудования");

          if (employees.HasValue &&
              (employees.Value < construction.MinEmployees ||
               employees.Value > construction.MaxEmployees))
            return Results.BadRequest("Недопустимое количество сотрудников");

          var model = await db.Enterprises.FirstOrDefaultAsync(e => e.Id == id);
          if (model is null)
            return Results.NotFound("Предприятие не найдено в БД");

          if (equipmentCount.HasValue)
            model.EquipmentCount = equipmentCount.Value;

          if (employees.HasValue)
            model.Employees = employees.Value;

          await db.SaveChangesAsync();
          enterprise.UpdateSettings(equipmentCount, employees);

          return Results.NoContent();
        }
        finally
        {
          SettingsLock.Release();
        }
      });
  }
}