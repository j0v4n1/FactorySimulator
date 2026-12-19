using System.Text.Json;
using FactorySimulator.Core;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public class DepositsEndpoints
{
    private static async Task<IResult> HandleDepositTransaction(AppDbContext db, JsonElement body, Game game,
      IHubContext<GameHub> hubContext, DepositOperationType type)
    {
        if (body.ValueKind != JsonValueKind.Object ||
            !body.TryGetProperty("id", out var idElement) ||
            idElement.ValueKind != JsonValueKind.String ||
            !idElement.TryGetGuid(out var depositId))
            return Results.BadRequest("Enter a valid deposit ID.");

        var deposits = game.GameData.Deposits;
        var depositObject = deposits.FirstOrDefault(d => d.Id == depositId);
        if (depositObject is null) return Results.BadRequest();

        var depositModel = await db.Deposits.FirstOrDefaultAsync(d => d.Id == depositId);
        if (depositModel is null) return Results.BadRequest("Deposit not found.");

        if (type == DepositOperationType.Rent)
        {
            var canRent = game.DepositSystem.TryRentDeposit(
              depositObject.RentPrice, depositObject
            );

            if (!canRent) return Results.BadRequest();

            depositModel.IsLeased = true;

            await db.SaveChangesAsync();

            game.Corporation.Spend(depositObject.RentPrice);

            game.DepositSystem.RentDeposit(depositObject);

            await hubContext.Clients.All.SendAsync(
              "BalanceUpdated",
              game.Corporation.Balance
            );

            return Results.Ok(new { isLeased = true });
        }

        if (type == DepositOperationType.Purchase)
        {
            var canPurchase = game.DepositSystem.TryPurchaseDeposit(
              depositObject.PurchasePrice, depositObject
            );

            if (!canPurchase) return Results.BadRequest();

            depositModel.IsOwned = true;

            await db.SaveChangesAsync();

            game.Corporation.Spend(depositObject.PurchasePrice);

            game.DepositSystem.PurchaseDeposit(depositObject);

            await hubContext.Clients.All.SendAsync(
              "BalanceUpdated",
              game.Corporation.Balance
            );

            return Results.Ok(new { isOwned = true });
        }

        return Results.BadRequest("Could not process the request.");
    }

    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapPost("/api/deposits/rent", async (AppDbContext db, JsonElement body, Game game,
          IHubContext<GameHub> hubContext) =>
        {
            return await HandleDepositTransaction(db, body, game, hubContext, DepositOperationType.Rent);
        });

        app.MapPost("/api/deposits/purchase", async (AppDbContext db, JsonElement body, Game game,
          IHubContext<GameHub> hubContext) =>
        {
            return await HandleDepositTransaction(db, body, game, hubContext, DepositOperationType.Purchase);
        });
    }
}