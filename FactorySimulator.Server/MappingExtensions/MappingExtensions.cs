using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

namespace FactorySimulator.Server.MappingExtensions;

public static class MappingExtensions
{
    // ToRecipeDomain
    public static Recipe ToRecipeDomain(
        this RecipeModel rm,
        List<Resource> allResources)
    {
        var inputs = rm.Inputs.Select(input =>
            new ResourceAmount(
                allResources.First(res => res.Id == input.ResourceId),
                input.Amount
            )).ToList();

        var outputResource = allResources.First(r => r.Id == rm.OutputResourceId);

        return new Recipe(rm.Id, rm.Name, inputs, outputResource);
    }

    // ToConstructionDomain
    public static Construction ToConstructionDomain(this ConstructionModel cm, IEnumerable<Recipe> allRecipes,
        IEnumerable<Equipment> allEquipments)
    {
        var recipes = allRecipes.Where(r => cm.AllowedRecipeIds.Contains(r.Id)).ToList();
        var equipment = allEquipments.First(eq => eq.Id == cm.AllowedEquipment.EquipmentId);
        var allowedEquipment =
            new AllowedEquipment(cm.AllowedEquipment.MaxCount, cm.AllowedEquipment.MinCount, equipment);
        return new Construction(
            cm.Id,
            cm.Name,
            cm.Description,
            cm.Category,
            cm.Cost,
            cm.ImageKey,
            cm.MinEmployees,
            cm.MaxEmployees,
            recipes, allowedEquipment
        );
    }

    // ToEquipmentDomain
    public static Equipment ToEquipmentDomain(this EquipmentModel em)
    {
        return new Equipment(
            em.Id,
            em.Name,
            em.Description,
            em.PowerConsumption,
            em.UnitCost,
            em.ProductionPerSecond,
            em.ReducedProductionPerSecond
        );
    }

    // ToDepositDomain
    public static Deposit ToDepositDomain(
        this DepositModel dm,
        List<Resource> allResources)
    {
        var resource = allResources.First(r => r.Id == dm.ResourceId);

        return new Deposit(
            dm.Id,
            dm.Name,
            dm.Description,
            resource,
            dm.TotalReserves,
            dm.RemainingReserves,
            dm.Distance,
            dm.RentPrice,
            dm.PurchasePrice,
            dm.IsOwned,
            dm.IsLeased,
            null
        );
    }

    // ToResourceDomain
    public static Resource ToResourceDomain(this ResourceModel rm)
    {
        return new Resource(
            rm.Id,
            rm.Name,
            rm.ImageKey,
            rm.Description,
            rm.BasePrice
        );
    }

    // ToWarehouseTypeDomain
    public static WarehouseType ToWarehouseTypeDomain(
        this WarehouseTypesModel wtm,
        List<Resource> allResources)
    {
        var resourceAmount = wtm.ConstructionResources?.Select(cr =>
            new ResourceAmount(
                allResources.First(r => r.Id == cr.ResourceId),
                cr.Amount
            )).ToList();

        return new WarehouseType(
            wtm.Id,
            wtm.Name,
            wtm.Type,
            wtm.Size,
            wtm.Benefit,
            resourceAmount,
            wtm.Capacity,
            wtm.RentPrice,
            wtm.BuildPrice
        );
    }

    // ToEnterpriseDomain
    public static Enterprise ToEnterpriseDomain(
        this EnterpriseModel enterprise,
        List<Recipe> allRecipes,
        List<Construction> allConstructions,
        List<Equipment> allEquipments,
        List<Deposit> allDeposits
    )
    {
        var construction = allConstructions.First(c => c.Id == enterprise.ConstructionId);
        var recipe = allRecipes.First(r => r.Id == enterprise.RecipeId);
        var equipment = allEquipments.First(eq => eq.Id == enterprise.EquipmentId);
        var deposit = allDeposits.FirstOrDefault(d => d.Id == enterprise.DepositId);

        return new Enterprise(
            enterprise.Id,
            enterprise.Name,
            enterprise.EquipmentCount,
            enterprise.Employees,
            enterprise.TotalConstructionCost,
            construction,
            null,
            enterprise.IsConnect,
            enterprise.Category,
            enterprise.Status,
            recipe,
            equipment,
            deposit,
            null
        );
    }

    public static Warehouse ToWarehouseDomain(this WarehouseModel warehouse, Enterprise? warehouseEnterprise,
        IEnumerable<Resource> allResources)
    {
        return new Warehouse(
            warehouse.Id,
            warehouse.Name,
            warehouse.Size,
            warehouse.Type,
            warehouseEnterprise,
            warehouse.Capacity,
            warehouse.Distance,
            warehouse.RentPrice,
            warehouse.BuildPrice,
            warehouse.Items.Select(el => new ResourceAmount(
                allResources.First(resource => resource.Id == el.ResourceId),
                el.Amount)).ToList());
    }

    public static EnterpriseToWarehouseRoute? ToEnterpriseToWarehouseRoute(this LogisticsRouteModel logisticsRouteModel,
        IEnumerable<Enterprise> enterprises, IEnumerable<Warehouse> warehouses, IEnumerable<Resource> resources)
    {
        var isSourceTypeEnterprise = logisticsRouteModel.SourceType == NodeType.Enterprise;
        if (!isSourceTypeEnterprise) return null;
        var isTargetTypeWarehouse = logisticsRouteModel.TargetType == NodeType.Warehouse;
        if (!isTargetTypeWarehouse) return null;

        var routeId = logisticsRouteModel.Id;

        var enterprise = enterprises.FirstOrDefault(e => e.Id == logisticsRouteModel.SourceId);

        if (enterprise is null) return null;

        var warehouse = warehouses.FirstOrDefault(w => w.Id == logisticsRouteModel.TargetId);

        if (warehouse is null) return null;

        var routeResources = resources.Where(r => logisticsRouteModel.ResourceIds.Contains(r.Id)).ToList();

        return new EnterpriseToWarehouseRoute(routeId, enterprise, warehouse, routeResources);
    }

    public static WarehouseToEnterpriseRoute? ToWarehouseToEnterpriseRoute(this LogisticsRouteModel logisticsRouteModel,
        IEnumerable<Enterprise> enterprises, IEnumerable<Warehouse> warehouses, IEnumerable<Resource> resources)
    {
        var isSourceTypeWarehouse = logisticsRouteModel.SourceType == NodeType.Warehouse;
        if (!isSourceTypeWarehouse) return null;
        var isTargetTypeEnterprise = logisticsRouteModel.TargetType == NodeType.Enterprise;
        if (!isTargetTypeEnterprise) return null;

        var routeId = logisticsRouteModel.Id;

        var warehouse = warehouses.FirstOrDefault(w => w.Id == logisticsRouteModel.SourceId);

        if (warehouse is null) return null;

        var enterprise = enterprises.FirstOrDefault(e => e.Id == logisticsRouteModel.TargetId);

        if (enterprise is null) return null;

        var routeResources = resources.Where(r => logisticsRouteModel.ResourceIds.Contains(r.Id)).ToList();

        return new WarehouseToEnterpriseRoute(routeId, warehouse, enterprise, routeResources);
    }
}