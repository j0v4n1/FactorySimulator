using FactorySimulator.Core;
using FactorySimulator.Core.Entities;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;
using FactorySimulator.Server.Contracts;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public class MarketEndpoints
{
  public static void MapEndpoints(WebApplication app)
  {
    app.MapPost("api/market/purchase", async (AppDbContext db, PurchaseResourceRequest request,
        Game game,
        IHubContext<GameHub> hubContext) =>
    {

      var resourceId = request.resourceId;
      var resourceAmount = request.Amount;
      var warehouseId = request.warehouseId;
      var resourceModel = await db.Resources.FirstOrDefaultAsync(r => r.Id == resourceId);
      var warehouseModel = await db.Warehouses.FirstOrDefaultAsync(w => w.Id == warehouseId);
      var resourceObject = game.GameData.Resources.FirstOrDefault(r => r.Id == resourceId);
      var warehouseObject = game.Corporation.Warehouses.FirstOrDefault(w => w.Id == warehouseId);

      if (resourceModel is null || resourceObject is null) return Results.NotFound("not_found_resource");
      if (warehouseModel is null || warehouseObject is null) return Results.NotFound("not_found_warehouse");
      if (resourceAmount <= 0) return Results.BadRequest("incorrect_value");

      var totalPrice = resourceObject.BasePrice * resourceAmount;

      if (!game.Corporation.TrySpend(totalPrice)) return Results.Conflict("not_enough_money");

      warehouseObject.AddResource(resourceObject, resourceAmount);

      if (!warehouseObject.IsAvailableAdding) return Results.Conflict("not_enough_space");

      game.Corporation.Spend(totalPrice);

      var resourcesResponse = new
      { warehouseId, resourceId, Amount = resourceAmount };

      await hubContext.Clients.All.SendAsync("BalanceUpdated", game.Corporation.Balance);

      return Results.Ok(resourcesResponse);
    });

    app.MapPost("api/market/order", async (AppDbContext db, SellOrderRequest request, Game game) =>
    {
      if (request.WarehouseId is null || request.WarehouseId == Guid.Empty || request.ResourceId is null || request.ResourceId == Guid.Empty)
        return Results.BadRequest("incorrect_id");

      if (request.AmountPerSecond <= 0) return Results.BadRequest("invalid_amount");

      var warehouseId = request.WarehouseId.Value;
      var resourceId = request.ResourceId.Value;
      var amountPerSecond = request.AmountPerSecond;

      var warehouseModel = await db.Warehouses.FirstOrDefaultAsync(w => w.Id == warehouseId);
      var resourceModel = await db.Resources.FirstOrDefaultAsync(r => r.Id == resourceId);
      var warehouseObject = game.Corporation.Warehouses.FirstOrDefault(w => w.Id == warehouseId);
      var resourceObject = game.GameData.Resources.FirstOrDefault(r => r.Id == resourceId);

      if (warehouseModel is null || resourceModel is null || warehouseObject is null || resourceObject is null) return Results.BadRequest("incorrect_id");


      var autoSellOrder = new AutoSellOrder(warehouseObject, resourceObject, amountPerSecond, true);

      game.Corporation.AddAutoSellOrder(autoSellOrder);

      var autoSellOrderModel = new AutoSellOrderModel
      {
        Id = autoSellOrder.Id,
        WarehouseId = warehouseId,
        ResourceId = resourceId,
        AmountPerSecond = amountPerSecond,
        IsActive = true
      };

      await db.AutoSellOrder.AddAsync(autoSellOrderModel);
      await db.SaveChangesAsync();

      return Results.Ok(new
      {
        AutoSellOrderId = autoSellOrder.Id,
        Warehouse = warehouseObject,
        Resource = resourceObject,
        AmountPerSecond = amountPerSecond,
        IsActive = true
      });

    });
  }
}