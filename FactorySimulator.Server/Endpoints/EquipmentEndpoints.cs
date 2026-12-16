using FactorySimulator.Core;

namespace FactorySimulator.Server.Endpoints;

public static class EquipmentEndpoints
{
    public static void MapEndpoints(WebApplication app)
    {
        app.MapGet("/api/equipments", (Game game) =>
        {
            var equipments = game.GameData.Equipments;

            return Results.Ok(new { equipments });
        });
    }
}