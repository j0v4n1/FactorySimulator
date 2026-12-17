using FactorySimulator.Core;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Server.Contracts;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public class MarketEndpoints
{
    public static void MapEndpoints(WebApplication app)
    {
        app.MapPost("api/market/purchase", async (AppDbContext db, PurchaseResourceRequest purchaseResourceRequest,
            Game game,
            IHubContext<GameHub> hubContext) =>
        {
            var resourceId = purchaseResourceRequest.resourceId;
            var resourceAmount = purchaseResourceRequest.Amount;
            var warehouseId = purchaseResourceRequest.warehouseId;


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
    }
}