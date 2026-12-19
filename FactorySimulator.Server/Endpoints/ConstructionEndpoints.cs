using FactorySimulator.Core;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;
using FactorySimulator.Server.Contracts;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Endpoints;

public static class ConstructionEndpoints
{
    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapPost("/api/constructions/build",
          async (AppDbContext db, BuildFacilityRequest buildFacilityRequest, Game game,
            IHubContext<GameHub> hubContext, IServiceScopeFactory scopeFactory, GameAccess access) =>
          {
              var recipes = game.GameData.Recipes;
              var equipments = game.GameData.Equipments;
              var deposits = game.GameData.Deposits;
              var warehouses = game.Corporation.Warehouses;

              var recipe = recipes.FirstOrDefault(r => r.Id == buildFacilityRequest.RecipeId);
              var deposit = deposits.FirstOrDefault(d => d.Id == buildFacilityRequest.DepositId);
              var warehouse = warehouses.FirstOrDefault(w => w.Id == buildFacilityRequest.WarehouseId);

              if (deposit == null && buildFacilityRequest.DepositId != null)
                  return Results.BadRequest("Invalid ID.");

              var construction =
            game.GameData.Constructions.FirstOrDefault(c => c.Id == buildFacilityRequest.ConstructionId);

              if (construction is null)
                  return Results.NotFound("Construction type not found.");

              if (buildFacilityRequest.Employees < construction.MinEmployees ||
              buildFacilityRequest.Employees > construction.MaxEmployees)
                  return Results.BadRequest(
                "Invalid employee count.");

              var equipmentObj =
            game.GameData.Equipments.FirstOrDefault(x => x.Id == construction.AllowedEquipment.Equipment.Id);

              if (equipmentObj is null)
                  return Results.NotFound(
                "Equipment not found.");

              if (buildFacilityRequest.EquipmentCount < construction.AllowedEquipment.MinCount ||
              buildFacilityRequest.EquipmentCount > construction.AllowedEquipment.MaxCount)
                  return Results.BadRequest(
                "Invalid machine count.");

              if (equipmentObj.Id != buildFacilityRequest.EquipmentId)
                  return Results.BadRequest("Invalid equipment.");

              if (construction.Category == ConstructionCategory.Extraction &&
                  (deposit is null || deposit.Resource.Id != recipe?.OutputResource.Id))
                  return Results.BadRequest("The deposit must match the extraction recipe.");

              if (recipe is null || !construction.AllowedRecipes.Contains(recipe))
                  return Results.BadRequest("Invalid recipe.");

              var totalCost = construction.Cost +
                          equipmentObj.UnitCost * buildFacilityRequest.EquipmentCount;

              if (buildFacilityRequest.DepositId == Guid.Empty)
                  return Results.BadRequest("Invalid ID.");

              if (!game.ConstructionSystem.TryBuildFacility(buildFacilityRequest.EquipmentCount,
                buildFacilityRequest.Employees, totalCost))
                  return Results.BadRequest(
                "Could not build the facility.");

              game.Corporation.Spend(totalCost);

              var facility = game.ConstructionSystem.BuildFacility(construction.Name,
            buildFacilityRequest.EquipmentCount,
            buildFacilityRequest.Employees, totalCost, construction.Category,
            construction, null, false,
            recipe,
            equipmentObj,
            deposit, warehouse);

              var depositModel = await db.Deposits.FirstOrDefaultAsync(d => d.Id == buildFacilityRequest.DepositId);

              if (deposit != null && depositModel != null)
              {
                  depositModel.FacilityId = facility.Id;
                  await db.SaveChangesAsync();
              }

              var facilityModel = new FacilityModel
              {
                  Id = facility.Id,
                  Name = facility.Name,
                  TotalConstructionCost = facility.TotalConstructionCost,
                  Category = facility.Category,
                  ConstructionId = facility.Construction.Id,
                  PowerSupplyStationId = null,
                  IsConnect = false,
                  EquipmentCount = facility.EquipmentCount,
                  Employees = facility.Employees,
                  Status = facility.Status,
                  RecipeId = buildFacilityRequest.RecipeId,
                  EquipmentId = buildFacilityRequest.EquipmentId,
                  DepositId = buildFacilityRequest.DepositId,
                  WarehouseId = buildFacilityRequest.WarehouseId
              };

              await db.Facilities.AddAsync(facilityModel);
              await db.SaveChangesAsync();

              await hubContext.Clients.All.SendAsync(
            "BalanceUpdated",
            game.Corporation.Balance
          );

              var facilityId = facility.Id;

              _ = Task.Run(async () =>
          {
              try
              {
                  await Task.Delay(60000);
                  using var lease = await access.EnterAsync();

                  var facilityObject = game.Corporation.Facilities.FirstOrDefault(e => e.Id == facilityId);

                  if (facilityObject == null) return;

                  var facilityStatus = facilityObject.Category == ConstructionCategory.Energy ? FacilityStatus.Operational : FacilityStatus.AwaitingPowerConnection;

                  var canChangeStatus = game.Corporation.TryChangeFacilityStatus(facilityStatus, facilityId);
                  if (!canChangeStatus) return;

                  using var scope = scopeFactory.CreateScope();

                  var scopedDb = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                  var scopedFacilityModel = await scopedDb.Facilities.FirstOrDefaultAsync(e => e.Id == facilityId);

                  if (scopedFacilityModel is null) return;

                  if (scopedFacilityModel.Category == ConstructionCategory.Energy)
                  {
                      scopedFacilityModel.Status = FacilityStatus.Operational;
                  }
                  else
                  {
                      scopedFacilityModel.Status = FacilityStatus.AwaitingPowerConnection;
                  }

                  await scopedDb.SaveChangesAsync();

                  await hubContext.Clients.All.SendAsync("FacilityStatusUpdated", new[]
              {
              new
            {
              id = facilityObject.Id,
              status = facilityObject.Status
            }
                });
              }
              catch (Exception ex)
              {
                  Console.WriteLine($"[BackgroundTask Error]: {ex.Message}");
              }
          });

              return Results.Ok(facility);
          });
    }
}