using FactorySimulator.Core;

namespace FactorySimulator.Server.Endpoints;

public class GameEndpoints
{
    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/game", (Game game) =>
        {
            var recipes = game.GameData.Recipes;
            var resources = game.GameData.Resources;
            var warehouses = game.GameData.WarehouseTypes;
            var depositsGameData = game.GameData.Deposits;
            var equipments = game.GameData.Equipments;
            var constructions = game.GameData.Constructions;
            var isStarted = game.IsStarted;

            var deposits = depositsGameData.Select(d =>
        {
              return new
              {
                  d.Id,
                  d.Name,
                  d.Description,
                  d.Resource,
                  d.TotalReserves,
                  d.RemainingReserves,
                  d.Distance,
                  d.RentPrice,
                  d.PurchasePrice,
                  d.IsOwned,
                  d.IsLeased,
                  FacilityId = d.Facility?.Id
              };
          }).ToArray();
            return Results.Ok(new
            {
                recipes,
                resources,
                warehouses,
                deposits,
                equipments,
                constructions,
                isStarted
            });
        });

        app.MapPost("/api/game/start", (Game game) =>
        {
            game.Start();
            var isStarted = game.IsStarted;
            return Results.Ok(new
            {
                isStarted
            });
        });

        app.MapPost("/api/game/pause", (Game game) =>
        {
            game.Pause();
            return Results.Ok(new { isStarted = game.IsStarted });
        });
    }
}
