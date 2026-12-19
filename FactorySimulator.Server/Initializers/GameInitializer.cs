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
        var facilityModels = await db.Facilities.ToListAsync();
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
        var facilities = facilityModels.Select(e =>
          e.ToFacilityDomain(recipes, constructions, equipments, deposits)).ToList();
        var warehouseTypes = warehouseTypeModels.Select(wm => wm.ToWarehouseTypeDomain(resources)).ToList();

        facilities.ForEach(e =>
        {
            var facilityModel = facilityModels.Find(facilityModel => facilityModel.Id == e.Id);
            if (facilityModel is null) return;
            var energyStation =
          facilities.FirstOrDefault(facility => facility.Id == facilityModel.PowerSupplyStationId);
            if (energyStation is null) return;
            e.PowerSupplyStation = energyStation;
            var connectedFacilities =
          facilities.Where(facility => facilityModel.ConnectedFacilityIds?.Contains(facility.Id) == true)
            .ToList();
            energyStation.ConnectedFacilities = [];
            energyStation.ConnectedFacilities = connectedFacilities;
        });

        facilities.ForEach(e =>
        {
            var facilityModel = facilityModels.Find(facilityModel => facilityModel.Id == e.Id);
            if (facilityModel is null) return;
            var connectedFacilities =
          facilities.Where(facility => facilityModel.ConnectedFacilityIds?.Contains(facility.Id) == true)
            .ToList();
            e.ConnectedFacilities = connectedFacilities;
        });

        var warehouses = warehouseModels.Select(warehouse =>
        {
            var warehouseFacility = facilities.FirstOrDefault(e => e.Id == warehouse.FacilityId);

            return warehouse.ToWarehouseDomain(warehouseFacility, resources);
        }).ToList();

        warehouses.ForEach(w =>
        {
            var facility = w.Facility;
            if (facility is null) return;
            facility.Warehouse = w;
        });

        var leasedAndPurchasedDeposits = deposits.Where(d => d.IsLeased || d.IsOwned).ToList();

        var logisticsFacilityToWarehouseRoutes = logisticsRoutes.Where(lr =>
          lr is { SourceType: NodeType.Facility, TargetType: NodeType.Warehouse });

        foreach (var routeModel in logisticsFacilityToWarehouseRoutes)
        {
            var route = routeModel.ToFacilityToWarehouseRoute(facilities, warehouses, resources);
            if (route is null)
            {
                Console.WriteLine($"Inactive logistics route {routeModel.Id}: missing endpoint or incompatible resources.");
                continue;
            }

            game.Corporation.AddFacilityToWarehouseRoute(route);
        }

        var logisticsWarehouseToFacilityRoute = logisticsRoutes.Where(lr =>
          lr is { SourceType: NodeType.Warehouse, TargetType: NodeType.Facility });

        foreach (var routeModel in logisticsWarehouseToFacilityRoute)
        {
            var route = routeModel.ToWarehouseToFacilityRoute(facilities, warehouses, resources);
            if (route is null)
            {
                Console.WriteLine($"Inactive logistics route {routeModel.Id}: missing endpoint or incompatible resources.");
                continue;
            }

            game.Corporation.AddWarehouseToFacilityRoute(route);
        }

        game.LoadGameData(new GameData(constructions, deposits, equipments, recipes, resources, warehouseTypes));
        game.Corporation.LoadFacilities(facilities);
        game.Corporation.LoadWarehouses(warehouses);
        game.Corporation.LoadDeposits(leasedAndPurchasedDeposits);
    }
}