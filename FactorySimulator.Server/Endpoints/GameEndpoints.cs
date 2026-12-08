using FactorySimulator.Core;

namespace FactorySimulator.Server.Endpoints;

public class GameEndpoints
{
  public static void MapEndpoints(WebApplication app)
  {
    app.MapGet("/api/game", (Game game) =>
    {
      var recipes = game.GameData.Recipes;
      var resources = game.GameData.Resources;
      var warehouses = game.GameData.WarehouseTypes;
      var depositsGameData = game.GameData.Deposits;
      var equipments = game.GameData.Equipments;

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
          EnterpriseId = d.Enterprise?.Id
        };
      });
      return Results.Ok(new
      {
        recipes, resources, warehouses, deposits, equipments
      });
    });
  }
}