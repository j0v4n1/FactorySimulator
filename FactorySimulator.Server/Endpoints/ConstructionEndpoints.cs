using FactorySimulator.Core;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;
using FactorySimulator.Server.Contracts;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

// using FactorySimulator.Core.Entities;

namespace FactorySimulator.Server.Endpoints;

public static class ConstructionEndpoints
{
    public static void MapEndpoints(WebApplication app)
    {
        app.MapPost("/api/constructions/build",
          async (AppDbContext db, BuildEnterpriseRequest buildEnterpriseRequest, Game game,
            IHubContext<GameHub> hubContext, IServiceScopeFactory scopeFactory) =>
          {
              var recipes = game.GameData.Recipes;
              var equipments = game.GameData.Equipments;
              var deposits = game.GameData.Deposits;
              var сonstructions = game.GameData.Constructions;
              var warehouses = game.Corporation.Warehouses;

              var recipe = recipes.First(r => r.Id == buildEnterpriseRequest.RecipeId);
              var equipment = equipments.First(e => e.Id == buildEnterpriseRequest.EquipmentId);
              var deposit = deposits.FirstOrDefault(d => d.Id == buildEnterpriseRequest.DepositId);
              var сonstruction = сonstructions.First(c => c.Id == buildEnterpriseRequest.ConstructionId);
              var warehouse = warehouses.FirstOrDefault(w => w.Id == buildEnterpriseRequest.WarehouseId);

              if (deposit == null && buildEnterpriseRequest.DepositId != null)
                  return Results.BadRequest("Некорректный ID с клиента");

              var construction =
            game.GameData.Constructions.FirstOrDefault(c => c.Id == buildEnterpriseRequest.ConstructionId);

              if (construction is null)
                  return Results.NotFound("Не найден документ на постройку, строка 21 в файле ConstructionEndpoints");

              if (buildEnterpriseRequest.Employees < construction.MinEmployees ||
              buildEnterpriseRequest.Employees > construction.MaxEmployees)
                  return Results.BadRequest(
                "Ошибка в количестве сотрудников, строка 26 в файле ConstructionEndpoints");

              var equipmentObj =
            game.GameData.Equipments.FirstOrDefault(x => x.Id == construction.AllowedEquipment.Equipment.Id);

              if (equipmentObj is null)
                  return Results.NotFound(
                "Не найден документ на оборудование, строка 33 в файле ConstructionEndpoints");

              if (buildEnterpriseRequest.EquipmentCount < construction.AllowedEquipment.MinCount ||
              buildEnterpriseRequest.EquipmentCount > construction.AllowedEquipment.MaxCount)
                  return Results.BadRequest(
                "Ошибка в количестве оборудования, строка 38 в файле ConstructionEndpoints");

              var isAllowedRecipe =
            construction.AllowedRecipes.Contains(recipe);

              if (!isAllowedRecipe)
                  return Results.BadRequest("Ошибка рецепта, строка 43 в файле ConstructionEndpoints");

              var totalCost = construction.Cost +
                          equipmentObj.UnitCost * buildEnterpriseRequest.EquipmentCount;

              if (buildEnterpriseRequest.DepositId == Guid.Empty)
                  return Results.BadRequest("Некорректный ID пришёл с клиента");

              if (!game.ConstructionSystem.TryBuildEnterprise(buildEnterpriseRequest.EquipmentCount,
                buildEnterpriseRequest.Employees, totalCost))
                  return Results.BadRequest(
                "Не удалось создать предприятие, строка 50 в файле ConstructionEndpoints");

              game.Corporation.Spend(totalCost);

              var enterprise = game.ConstructionSystem.BuildEnterprise(construction.Name,
            buildEnterpriseRequest.EquipmentCount,
            buildEnterpriseRequest.Employees, totalCost, construction.Category,
            сonstruction, null, false,
            recipe,
            equipment,
            deposit, warehouse);

              var depositModel = await db.Deposits.FirstOrDefaultAsync(d => d.Id == buildEnterpriseRequest.DepositId);

              if (deposit != null && depositModel != null)
              {
                  depositModel.EnterpriseId = enterprise.Id;
                  await db.SaveChangesAsync();
              }

              var enterpriseModel = new EnterpriseModel
              {
                  Id = enterprise.Id,
                  Name = enterprise.Name,
                  TotalConstructionCost = enterprise.TotalConstructionCost,
                  Category = enterprise.Category,
                  ConstructionId = enterprise.Construction.Id,
                  PowerSupplyStationId = null,
                  IsConnect = false,
                  EquipmentCount = enterprise.EquipmentCount,
                  Employees = enterprise.Employees,
                  Status = enterprise.Status,
                  RecipeId = buildEnterpriseRequest.RecipeId,
                  EquipmentId = buildEnterpriseRequest.EquipmentId,
                  DepositId = buildEnterpriseRequest.DepositId,
                  WarehouseId = buildEnterpriseRequest.WarehouseId
              };

              await db.Enterprises.AddAsync(enterpriseModel);
              await db.SaveChangesAsync();

              await hubContext.Clients.All.SendAsync(
            "BalanceUpdated",
            game.Corporation.Balance
          );

              var enterpriseId = enterprise.Id;

              _ = Task.Run(async () =>
          {
                try
                {
                    await Task.Delay(60000);

                    var enterpriseObject = game.Corporation.Enterprises.FirstOrDefault(e => e.Id == enterpriseId);

                    if (enterpriseObject == null) return;

                    var enterpriseStatus = enterpriseObject.Category == ConstructionCategory.Energy ? EnterpriseStatus.Operational : EnterpriseStatus.AwaitingPowerConnection;

                    var canChangeStatus =
                  game.Corporation.TryChangeEnterpriseStatus(enterpriseStatus, enterpriseId);
                    if (!canChangeStatus) return;

                    using var scope = scopeFactory.CreateScope();

                    var scopedDb = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                    var scopedEnterpriseModel = await scopedDb.Enterprises.FirstOrDefaultAsync(e => e.Id == enterpriseId);

                    if (scopedEnterpriseModel is null) return;

                    if (scopedEnterpriseModel.Category == ConstructionCategory.Energy)
                    {
                        scopedEnterpriseModel.Status = EnterpriseStatus.Operational;
                    }
                    else
                    {
                        scopedEnterpriseModel.Status = EnterpriseStatus.AwaitingPowerConnection;
                    }

                    await scopedDb.SaveChangesAsync();

                    await hubContext.Clients.All.SendAsync("EnterpriseStatusUpdated", new[]
                {
              new
            {
              id = enterpriseObject.Id,
              status = enterpriseObject.Status
            }
                });
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[BackgroundTask Error]: {ex.Message}");
                }
            });

              return Results.Ok(enterprise);
          });
    }
}