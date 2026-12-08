using System.Text.Json;
using FactorySimulator.Core;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public static class CorporationEndpoints
{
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

      return Results.Ok();
    });
  }
}