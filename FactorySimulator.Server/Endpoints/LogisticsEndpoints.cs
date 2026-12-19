using FactorySimulator.Core;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;
using FactorySimulator.Server.Contracts;
using FactorySimulator.Server.MappingExtensions;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public class LogisticsEndpoints
{
  public static void MapEndpoints(IEndpointRouteBuilder app)
  {
    app.MapPost("/api/logistics/routes",
      async (LogisticsRoutesRequest request, AppDbContext db, Game game) =>
      {
        if (request.ResourceIds is not { Count: > 0 })
          return Results.BadRequest("Select at least one resource.");

        var route = new LogisticsRouteModel
        {
          Id = Guid.NewGuid(),
          SourceId = request.SourceId,
          SourceType = request.SourceType,
          TargetId = request.TargetId,
          TargetType = request.TargetType,
          ResourceIds = request.ResourceIds.Distinct().ToList()
        };

        var corporation = game.Corporation;
        var resources = game.GameData.Resources;
        var outgoing = route.ToFacilityToWarehouseRoute(corporation.Facilities, corporation.Warehouses, resources);
        var incoming = route.ToWarehouseToFacilityRoute(corporation.Facilities, corporation.Warehouses, resources);
        if ((outgoing?.Resources.Count ?? incoming?.Resources.Count) != route.ResourceIds.Count)
          return Results.BadRequest("The selected resources are incompatible with this route.");

        if (await db.LogisticsRoutes.AnyAsync(r => r.SourceId == route.SourceId &&
            r.SourceType == route.SourceType && r.TargetId == route.TargetId && r.TargetType == route.TargetType))
          return Results.Conflict("These locations already have a route in this direction.");

        db.LogisticsRoutes.Add(route);
        await db.SaveChangesAsync();

        if (outgoing is not null) corporation.AddFacilityToWarehouseRoute(outgoing);
        else if (incoming is not null) corporation.AddWarehouseToFacilityRoute(incoming);

        return Results.Ok(new { newLogisticsRoute = route });
      });

    app.MapGet("/api/logistics/routes", async (AppDbContext db, Game game) =>
    {
      // Keep invalid saved routes visible for removal, but mark them as inactive.
      var active = game.Corporation.FacilityToWarehouseRoutes.Select(r => r.RouteId)
        .Concat(game.Corporation.WarehouseToFacilityRoutes.Select(r => r.RouteId)).ToHashSet();
      var routes = (await db.LogisticsRoutes.AsNoTracking().ToListAsync()).Select(r => new
      {
        r.Id, r.SourceId, r.SourceType, r.TargetId, r.TargetType, r.ResourceIds,
        IsActive = active.Contains(r.Id)
      }).ToArray();
      return Results.Ok(new { routes });
    });

    app.MapPost("/api/logistics/positions", async (LogisticsPositionsRequest request, AppDbContext db, Game game) =>
    {
      var facility = game.Corporation.Facilities.FirstOrDefault(e => e.Id == request.NodeId);
      var warehouse = game.Corporation.Warehouses.FirstOrDefault(w => w.Id == request.NodeId);

      if (facility is not null)
        if (request.NodeType == NodeType.Facility)
        {
          var logisticNodePositions = await db.LogisticsNodePositions.ToListAsync();
          var node = logisticNodePositions.FirstOrDefault(l =>
            l.NodeId == request.NodeId && l.NodeType == request.NodeType);
          var isFacility = request.NodeType == NodeType.Facility;

          if (node is null && isFacility)
          {
            var newLogisticNodePositionModel = new LogisticsNodePositionModel
            {
              NodeId = request.NodeId,
              NodeType = request.NodeType,
              X = request.PositionX,
              Y = request.PositionY
            };
            await db.LogisticsNodePositions.AddAsync(newLogisticNodePositionModel);
            await db.SaveChangesAsync();
            return Results.Ok();
          }

          if (node is null) return Results.BadRequest();
          node.X = request.PositionX;
          node.Y = request.PositionY;
          await db.SaveChangesAsync();
          return Results.Ok();
        }

      if (warehouse is not null)
        if (request.NodeType == NodeType.Warehouse)
        {
          var logisticNodePositions = await db.LogisticsNodePositions.ToListAsync();
          var node = logisticNodePositions.FirstOrDefault(l =>
            l.NodeId == request.NodeId && l.NodeType == request.NodeType);
          var isWarehouse = request.NodeType == NodeType.Warehouse;
          if (node is null && isWarehouse)
          {
            var newLogisticNodePositionModel = new LogisticsNodePositionModel
            {
              NodeId = request.NodeId,
              NodeType = request.NodeType,
              X = request.PositionX,
              Y = request.PositionY
            };
            await db.LogisticsNodePositions.AddAsync(newLogisticNodePositionModel);
            await db.SaveChangesAsync();
            return Results.Ok();
          }

          if (node is null) return Results.BadRequest("node is null 73");
          node.X = request.PositionX;
          node.Y = request.PositionY;
          await db.SaveChangesAsync();
          return Results.Ok();
        }

      return Results.BadRequest("BadRequest 80");
    });

    app.MapGet("/api/logistics/positions", async (AppDbContext db) =>
    {
      var positions = await db.LogisticsNodePositions.ToListAsync();
      if (positions is null) Results.BadRequest();
      return Results.Ok(new { positions });
    });

    app.MapDelete("/api/logistics/routes/{id:guid}", async (Guid id, AppDbContext db, Game game) =>
    {
      var routeModel = await db.LogisticsRoutes.FirstOrDefaultAsync(r => r.Id == id);

      if (routeModel is null)
      {
        return Results.NotFound("not_found_route");
      }

      var corporation = game.Corporation;
      var outgoing = corporation.FacilityToWarehouseRoutes.FirstOrDefault(r => r.RouteId == id);
      var incoming = corporation.WarehouseToFacilityRoutes.FirstOrDefault(r => r.RouteId == id);

      db.LogisticsRoutes.Remove(routeModel);
      await db.SaveChangesAsync();
      if (outgoing is not null) corporation.RemoveFacilityToWarehouseRoute(outgoing);
      if (incoming is not null) corporation.RemoveWarehouseToFacilityRoute(incoming);
      return Results.Ok(id);
    });
  }
}