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
    public static void MapEndpoints(WebApplication app)
    {
        app.MapPost("/api/logistics/routes",
          async (LogisticsRoutesRequest request, AppDbContext db, Game game) =>
          {
              if (request.ResourceIds.Count == 0)
                  return Results.BadRequest("Выбери хотя бы один ресурс");

              if (request.ResourceIds.Any(id => !game.GameData.Resources.Any(r => r.Id == id)))
                  return Results.BadRequest("Один из ресурсов не найден");

              var enterpriseSource = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == request.SourceId);
              var warehouseSource = game.Corporation.Warehouses.FirstOrDefault(w => w.Id == request.SourceId);
              var enterpriseTarget = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == request.TargetId);
              var warehouseTarget = game.Corporation.Warehouses.FirstOrDefault(w => w.Id == request.TargetId);

              if (enterpriseSource is not null && warehouseTarget is not null)
              {
                  if (request.SourceType == NodeType.Enterprise)
                      if (request.TargetType == NodeType.Warehouse)
                      {
                          var logisticsRoute = await db.LogisticsRoutes.FirstOrDefaultAsync(lr =>
                        lr.SourceId == request.SourceId &&
                        lr.SourceType == request.SourceType &&
                        lr.TargetId == request.TargetId &&
                        lr.TargetType == request.TargetType);
                          if (logisticsRoute is null)
                          {
                              var newLogisticsRouteModel = new LogisticsRouteModel
                              {
                                  SourceId = request.SourceId,
                                  SourceType = request.SourceType,
                                  TargetId = request.TargetId,
                                  TargetType = request.TargetType,
                                  ResourceIds = request.ResourceIds
                              };

                              await db.LogisticsRoutes.AddAsync(newLogisticsRouteModel);
                              await db.SaveChangesAsync();

                              var newLogisticsRouteGameObj = newLogisticsRouteModel.ToEnterpriseToWarehouseRoute(
                            game.Corporation.Enterprises,
                            game.Corporation.Warehouses, game.GameData.Resources);

                              if (newLogisticsRouteGameObj is null)
                                  return Results.BadRequest("Не удалось создать игровую сущность newLogisticsRouteGameObj");

                              game.Corporation.AddEnterpriseToWarehouseRoute(newLogisticsRouteGameObj);

                              return Results.Ok(new { newLogisticsRoute = newLogisticsRouteModel });
                          }
                      }

                  return Results.BadRequest("56");
              }

              if (warehouseSource is not null && enterpriseTarget is not null)
                  if (request.SourceType == NodeType.Warehouse)
                      if (request.TargetType == NodeType.Enterprise)
                      {
                          var logisticsRoute = await db.LogisticsRoutes.FirstOrDefaultAsync(lr =>
                        lr.SourceId == request.SourceId &&
                        lr.SourceType == request.SourceType &&
                        lr.TargetId == request.TargetId &&
                        lr.TargetType == request.TargetType);

                          if (logisticsRoute is null)
                          {
                              var newLogisticsRoute = new LogisticsRouteModel
                              {
                                  SourceId = request.SourceId,
                                  SourceType = request.SourceType,
                                  TargetId = request.TargetId,
                                  TargetType = request.TargetType,
                                  ResourceIds = request.ResourceIds
                              };

                              await db.LogisticsRoutes.AddAsync(newLogisticsRoute);
                              await db.SaveChangesAsync();

                              var newLogisticsRouteGameObj = newLogisticsRoute.ToWarehouseToEnterpriseRoute(
                           game.Corporation.Enterprises,
                           game.Corporation.Warehouses, game.GameData.Resources);

                              if (newLogisticsRouteGameObj is null)
                                  return Results.BadRequest("Не удалось создать игровую сущность newLogisticsRouteGameObj");

                              game.Corporation.AddWarehouseToEnterpriseRoute(newLogisticsRouteGameObj);

                              return Results.Ok(new { newLogisticsRoute });
                          }
                      }

              return Results.BadRequest("87");
          });

        app.MapGet("/api/logistics/routes", async (AppDbContext db) =>
        {
            var routes = await db.LogisticsRoutes.ToListAsync();
            if (routes is null) Results.BadRequest();
            return Results.Ok(new { routes });
        });

        app.MapPost("/api/logistics/positions", async (LogisticsPositionsRequest request, AppDbContext db, Game game) =>
        {
            var enterprise = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == request.NodeId);
            var warehouse = game.Corporation.Warehouses.FirstOrDefault(w => w.Id == request.NodeId);

            if (enterprise is not null)
                if (request.NodeType == NodeType.Enterprise)
                {
                    var logisticNodePositions = await db.LogisticsNodePositions.ToListAsync();
                    var node = logisticNodePositions.FirstOrDefault(l =>
                  l.NodeId == request.NodeId && l.NodeType == request.NodeType);
                    var isEnterprise = request.NodeType == NodeType.Enterprise;

                    if (node is null && isEnterprise)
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

            var entToWareRoute = game.Corporation.EnterpriseToWarehouseRoutes.FirstOrDefault(r => r.RouteId == id);
            var wareToEntRoute = game.Corporation.WarehouseToEnterpriseRoutes.FirstOrDefault(r => r.RouteId == id);

            if (entToWareRoute is null && wareToEntRoute is null)
            {
                return Results.NotFound("not_found_route");
            }

            if (wareToEntRoute is not null)
            {
                if (game.Corporation.CanRemoveWarehouseToEnterpriseRoute(wareToEntRoute))
                {
                    db.LogisticsRoutes.Remove(routeModel);
                    await db.SaveChangesAsync();
                    game.Corporation.RemoveWarehouseToEnterpriseRoute(wareToEntRoute);
                    return Results.Ok(routeModel.Id);
                }
                else
                {
                    return Results.Conflict("error_find_route");
                }
            }

            if (entToWareRoute is not null)
            {
                if (game.Corporation.CanRemoveEnterpriseToWarehouseRoute(entToWareRoute))
                {
                    db.LogisticsRoutes.Remove(routeModel);
                    await db.SaveChangesAsync();
                    game.Corporation.RemoveEnterpriseToWarehouseRoute(entToWareRoute);
                    return Results.Ok(routeModel.Id);
                }
                else
                {
                    return Results.Conflict("error_find_route");
                }
            }

            return Results.BadRequest("error_request");

        });
    }
}