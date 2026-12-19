using FactorySimulator.Core;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;
using FactorySimulator.Server.Contracts;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace FactorySimulator.Server.Endpoints;

public static class WarehouseEndpoints
{
    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapPost("api/warehouses/build", async (AppDbContext db, BuildWarehouseRequest buildWarehouseRequest,
          Game game,
          IHubContext<GameHub> hubContext) =>
        {
            var warehouseTypes = game.GameData.WarehouseTypes;

            var warehouse = warehouseTypes.FirstOrDefault(wm => wm.Id == buildWarehouseRequest.Id);

            if (warehouse is null || !Enum.IsDefined(buildWarehouseRequest.Distance)) return Results.BadRequest();

            var multiplier = buildWarehouseRequest.Distance switch
            {
                Distance.Near => 1m,
                Distance.Medium => 0.7m,
                Distance.Far => 0.5m,
                _ => 1m
            };

            var total = warehouse.RentPrice * multiplier;

            var canBuild =
          game.WarehouseSystem.TryBuildWarehouse(buildWarehouseRequest.Distance, total ?? 0m);

            if (!canBuild) return Results.BadRequest();

            game.Corporation.Spend(total ?? 0m);

            var facility = buildWarehouseRequest.FacilityId == null
          ? null
          : game.Corporation.Facilities.First(e => e.Id == buildWarehouseRequest.FacilityId);

            var newWarehouse = game.WarehouseSystem.BuildWarehouse(warehouse.Name,
          warehouse.Type,
          warehouse.Size,
          facility, warehouse.Capacity, buildWarehouseRequest.Distance,
          warehouse.RentPrice,
          warehouse.BuildPrice);

            var warehouseDbModel = new WarehouseModel
            {
                Id = newWarehouse.Id,
                Name = newWarehouse.Name,
                Type = newWarehouse.TypeEnum,
                Size = newWarehouse.Size,
                FacilityId = newWarehouse.Facility?.Id,
                Capacity = newWarehouse.Capacity,
                RentPrice = newWarehouse.RentPrice,
                BuildPrice = newWarehouse.BuildPrice,
                Distance = newWarehouse.Distance
            };

            await db.Warehouses.AddAsync(warehouseDbModel);
            await db.SaveChangesAsync();

            await hubContext.Clients.All.SendAsync(
          "BalanceUpdated",
          game.Corporation.Balance
        );

            return Results.Ok(newWarehouse);
        });
    }
}
