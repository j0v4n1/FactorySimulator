using FactorySimulator.Core;
using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Server.MappingExtensions;
using Microsoft.EntityFrameworkCore;

namespace FactorySimulator.Server.Initializers;

public class GameInitializer(
  AppDbContext db,
  Game game)
{
    public async Task InitializeAsync()
    {
        var constructionModels = await db.Constructions.ToListAsync();
        var depositModels = await db.Deposits.ToListAsync();
        var enterpriseModels = await db.Enterprises.ToListAsync();
        var equipmentModels = await db.Equipments.ToListAsync();
        var recipeModels = await db.Recipes.ToListAsync();
        var resourceModels = await db.Resources.ToListAsync();
        var warehouseTypeModels = await db.WarehouseTypes.ToListAsync();
        var warehouseModels = await db.Warehouses.ToListAsync();
        var logisticsRoutes = await db.LogisticsRoutes.ToListAsync();


        var equipments = equipmentModels.Select(em => em.ToEquipmentDomain()).ToList();
        var resources = resourceModels.Select(rm => rm.ToResourceDomain()).ToList();
        var recipes = recipeModels.Select(rm => rm.ToRecipeDomain(resources)).ToList();
        var constructions = constructionModels.Select(cm => cm.ToConstructionDomain(recipes, equipments))
          .ToList();
        var deposits = depositModels.Select(dm => dm.ToDepositDomain(resources)).ToList();
        var enterprises = enterpriseModels.Select(e =>
          e.ToEnterpriseDomain(recipes, constructions, equipments, deposits)).ToList();
        var warehouseTypes = warehouseTypeModels.Select(wm => wm.ToWarehouseTypeDomain(resources)).ToList();

        enterprises.ForEach(e =>
        {
            var enterpriseModel = enterpriseModels.Find(enterpriseModel => enterpriseModel.Id == e.Id);
            if (enterpriseModel is null) return;
            var energyStation =
          enterprises.FirstOrDefault(enterprise => enterprise.Id == enterpriseModel.PowerSupplyStationId);
            if (energyStation is null) return;
            e.PowerSupplyStation = energyStation;
            var connectedEnterprises =
          enterprises.Where(enterprise => enterpriseModel.ConnectedEnterpriseIds?.Contains(enterprise.Id) == true)
            .ToList();
            energyStation.ConnectedEnterprises = [];
            energyStation.ConnectedEnterprises = connectedEnterprises;
        });

        enterprises.ForEach(e =>
        {
            var enterpriseModel = enterpriseModels.Find(enterpriseModel => enterpriseModel.Id == e.Id);
            if (enterpriseModel is null) return;
            var connectedEnterprises =
          enterprises.Where(enterprise => enterpriseModel.ConnectedEnterpriseIds?.Contains(enterprise.Id) == true)
            .ToList();
            e.ConnectedEnterprises = connectedEnterprises;
        });

        var warehouses = warehouseModels.Select(warehouse =>
        {
            var warehouseEnterprise = enterprises.FirstOrDefault(e => e.Id == warehouse.EnterpriseId);

            return warehouse.ToWarehouseDomain(warehouseEnterprise, resources);
        }).ToList();

        warehouses.ForEach(w =>
        {
            var enterprise = w.Enterprise;
            if (enterprise is null) return;
            enterprise.Warehouse = w;
        });

        var leasedAndPurchasedDeposits = deposits.Where(d => d.IsLeased || d.IsOwned).ToList();

        var logisticsEnterpriseToWarehouseRoutes = logisticsRoutes.Where(lr =>
          lr is { SourceType: NodeType.Enterprise, TargetType: NodeType.Warehouse });

        foreach (var routeModel in logisticsEnterpriseToWarehouseRoutes)
        {
            var route = routeModel.ToEnterpriseToWarehouseRoute(enterprises, warehouses, resources);
            if (route is null)
            {
                Console.WriteLine(routeModel);
                continue;
            }

            game.Corporation.AddEnterpriseToWarehouseRoute(route);
        }

        var logisticsWarehouseToEnterpriseRoute = logisticsRoutes.Where(lr =>
          lr is { SourceType: NodeType.Warehouse, TargetType: NodeType.Enterprise });

        foreach (var routeModel in logisticsWarehouseToEnterpriseRoute)
        {
            var route = routeModel.ToWarehouseToEnterpriseRoute(enterprises, warehouses, resources);
            if (route is null)
            {
                Console.WriteLine(routeModel);
                continue;
            }

            game.Corporation.AddWarehouseToEnterpriseRoute(route);
        }

        game.LoadGameData(new GameData(constructions, deposits, equipments, recipes, resources, warehouseTypes));
        game.Corporation.LoadEnterprises(enterprises);
        game.Corporation.LoadWarehouses(warehouses);
        game.Corporation.LoadDeposits(leasedAndPurchasedDeposits);
    }
}