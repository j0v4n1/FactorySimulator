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

  // ToFacilityDomain
  public static Facility ToFacilityDomain(
      this FacilityModel facility,
      List<Recipe> allRecipes,
      List<Construction> allConstructions,
      List<Equipment> allEquipments,
      List<Deposit> allDeposits
  )
  {
    var construction = allConstructions.First(c => c.Id == facility.ConstructionId);
    var recipe = allRecipes.First(r => r.Id == facility.RecipeId);
    var equipment = allEquipments.First(eq => eq.Id == facility.EquipmentId);
    var deposit = allDeposits.FirstOrDefault(d => d.Id == facility.DepositId);

    return new Facility(
        facility.Id,
        facility.Name,
        facility.EquipmentCount,
        facility.Employees,
        facility.TotalConstructionCost,
        construction,
        null,
        facility.IsConnect,
        facility.Category,
        facility.Status,
        recipe,
        equipment,
        deposit,
        null
    );
  }

  public static Warehouse ToWarehouseDomain(this WarehouseModel warehouse, Facility? warehouseFacility,
      IEnumerable<Resource> allResources)
  {
    return new Warehouse(
        warehouse.Id,
        warehouse.Name,
        warehouse.Size,
        warehouse.Type,
        warehouseFacility,
        warehouse.Capacity,
        warehouse.Distance,
        warehouse.RentPrice,
        warehouse.BuildPrice,
        warehouse.Items.Select(el => new WarehouseItem(
            allResources.First(resource => resource.Id == el.ResourceId),
            el.Amount)).ToList());
  }

  public static FacilityToWarehouseRoute? ToFacilityToWarehouseRoute(this LogisticsRouteModel logisticsRouteModel,
      IEnumerable<Facility> facilities, IEnumerable<Warehouse> warehouses, IEnumerable<Resource> resources)
  {
    var isSourceTypeFacility = logisticsRouteModel.SourceType == NodeType.Facility;
    if (!isSourceTypeFacility) return null;
    var isTargetTypeWarehouse = logisticsRouteModel.TargetType == NodeType.Warehouse;
    if (!isTargetTypeWarehouse) return null;

    var routeId = logisticsRouteModel.Id;

    var facility = facilities.FirstOrDefault(e => e.Id == logisticsRouteModel.SourceId);

    if (facility is null) return null;

    var warehouse = warehouses.FirstOrDefault(w => w.Id == logisticsRouteModel.TargetId);

    if (warehouse is null) return null;

    var output = facility.Category switch
    {
      ConstructionCategory.Extraction => facility.Deposit?.Resource,
      ConstructionCategory.Production or ConstructionCategory.Melting => facility.Recipe.OutputResource,
      _ => null
    };
    if (output is null || !logisticsRouteModel.ResourceIds.Contains(output.Id)) return null;
    var routeResources = resources.Where(r => r.Id == output.Id).ToList();
    if (routeResources.Count == 0) return null;

    return new FacilityToWarehouseRoute(routeId, facility, warehouse, routeResources);
  }

  public static WarehouseToFacilityRoute? ToWarehouseToFacilityRoute(this LogisticsRouteModel logisticsRouteModel,
      IEnumerable<Facility> facilities, IEnumerable<Warehouse> warehouses, IEnumerable<Resource> resources)
  {
    var isSourceTypeWarehouse = logisticsRouteModel.SourceType == NodeType.Warehouse;
    if (!isSourceTypeWarehouse) return null;
    var isTargetTypeFacility = logisticsRouteModel.TargetType == NodeType.Facility;
    if (!isTargetTypeFacility) return null;

    var routeId = logisticsRouteModel.Id;

    var warehouse = warehouses.FirstOrDefault(w => w.Id == logisticsRouteModel.SourceId);

    if (warehouse is null) return null;

    var facility = facilities.FirstOrDefault(e => e.Id == logisticsRouteModel.TargetId);

    if (facility is null) return null;

    if (facility.Category == ConstructionCategory.Extraction) return null;
    var routeResources = resources.Where(r => logisticsRouteModel.ResourceIds.Contains(r.Id) &&
      facility.Recipe.Inputs.Any(input => input.Resource.Id == r.Id)).ToList();
    if (routeResources.Count == 0) return null;

    return new WarehouseToFacilityRoute(routeId, warehouse, facility, routeResources);
  }

  public static AutoSellOrder ToDomainAutoSellOrder(this AutoSellOrderModel autoSellOrderModel, IEnumerable<Warehouse> warehouses, IEnumerable<Resource> resources)
  {
    var warehouse = warehouses.First(w => w.Id == autoSellOrderModel.WarehouseId);

    var resource = resources.First(r => r.Id == autoSellOrderModel.ResourceId);

    return new AutoSellOrder(warehouse, resource, autoSellOrderModel.AmountPerSecond, autoSellOrderModel.IsActive);
  }
}