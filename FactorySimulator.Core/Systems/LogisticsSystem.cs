using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class LogisticsSystem(Corporation corporation)
{
    private Corporation Corporation { get; } = corporation;

    public void Tick()
    {
        foreach (var facility in Corporation.Facilities.Where(e => e.Category == ConstructionCategory.Energy))
        {
            ProcessEnergyRoutes(facility);
        }

        foreach (var facility in Corporation.Facilities.Where(e => e.Category != ConstructionCategory.Energy))
        {
            switch (facility.Category)
            {
                case ConstructionCategory.Extraction:
                    ProcessExtractionRoutes(facility);
                    break;
                case ConstructionCategory.Melting or ConstructionCategory.Production:
                    ProcessProductionRoutes(facility);
                    break;
            }
        }
    }

    private void ProcessExtractionRoutes(Facility facility)
    {
        if (facility.Status is not (FacilityStatus.Operational or FacilityStatus.NoResources or FacilityStatus.NoWarehouseSpace or FacilityStatus.NoRoutes or FacilityStatus.NoPower)) return;

        if (!facility.IsConnect) return;

        var energyStation = facility.PowerSupplyStation;

        if (energyStation is null) return;

        if (energyStation.Status != FacilityStatus.Operational)
        {
            facility.Status = FacilityStatus.NoPower;
            return;
        }

        facility.Status = FacilityStatus.Operational;

        var outgoingRoutes = Corporation.FacilityToWarehouseRoutes.Where(outgoingRoute => facility.Id == outgoingRoute.Source.Id).ToList();

        if (outgoingRoutes.Count == 0)
        {
            facility.Status = FacilityStatus.NoRoutes;
            return;
        }

        outgoingRoutes.RemoveAll(r => r.Target.TotalRemainingCapacity() <= 0);

        if (outgoingRoutes.Count == 0)
        {
            facility.Status = FacilityStatus.NoWarehouseSpace;
            return;
        }

        var amountPerRoute = (decimal)facility.Equipment.ProductionPerSecond * facility.EquipmentCount / outgoingRoutes.Count;

        var deposit = facility.Deposit;

        if (deposit is null || !deposit.IsAvailableExtraction)
        {
            facility.Status = FacilityStatus.NoResources;
            return;
        }

        facility.Status = FacilityStatus.Operational;

        foreach (var outgoingRoute in outgoingRoutes)
        {
            var warehouseTarget = outgoingRoute.Target;

            var multiplier = CalculateMultiplierByDistance(warehouseTarget.Distance);

            var resource = deposit.Resource;

            if (!outgoingRoute.Resources.Contains(resource))
                throw new Exception("The route does not carry the resource produced by this facility.");

            decimal productionAmount = amountPerRoute * multiplier;

            var extractableAmount = deposit.GetExtractableAmount(productionAmount);

            var freeSpace = warehouseTarget.TotalRemainingCapacity();

            var amountToAdd = Math.Min(freeSpace, extractableAmount);

            var extractedAmount = facility.Extract(deposit, amountToAdd);

            if (extractedAmount > 0)
            {
                warehouseTarget.AddResource(resource, extractedAmount);
            }
        }
    }

    private void ProcessProductionRoutes(Facility facility)
    {
        if (facility.Status is not (FacilityStatus.Operational or FacilityStatus.NoResources or FacilityStatus.NoWarehouseSpace or FacilityStatus.NoRoutes or FacilityStatus.NoPower)) return;

        if (!facility.IsConnect) return;

        var energyStation = facility.PowerSupplyStation;

        if (energyStation is null) return;

        if (energyStation.Status != FacilityStatus.Operational)
        {
            facility.Status = FacilityStatus.NoPower;
            return;
        }

        facility.Status = FacilityStatus.Operational;

        var deductionPlan = new List<(Warehouse Warehouse, Resource Resource, decimal Amount)>();

        var deliveryPlan = new List<(Warehouse Warehouse, Resource Resource, decimal Amount)>();

        var incomingRoutes = Corporation.WarehouseToFacilityRoutes.Where(el => el.Target == facility).ToList();

        if (incomingRoutes.Count == 0)
        {
            facility.Status = FacilityStatus.NoRoutes;
            return;
        }

        var outgoingRoutes = Corporation.FacilityToWarehouseRoutes.Where(outgoingRoute => facility.Id == outgoingRoute.
        Source.Id).ToList();

        if (outgoingRoutes.Count == 0)
        {
            facility.Status = FacilityStatus.NoRoutes;
            return;
        }

        outgoingRoutes.RemoveAll(r => r.Target.TotalRemainingCapacity() <= 0);

        var requiredResources = CreateRequiredRecipeResourcesList(facility, facility.EquipmentCount);

        FillDeductionPlan(incomingRoutes, requiredResources, deductionPlan);

        var equipmentCountByResources = CalculateEquipmentCountByResources(facility.Recipe, deductionPlan);

        if (equipmentCountByResources == 0)
        {
            facility.Status = FacilityStatus.NoResources;
            return;
        }

        var availableEquipmentCount = Math.Min(equipmentCountByResources, facility.EquipmentCount);

        var rawProduction = facility.Equipment.ProductionPerSecond * availableEquipmentCount;

        FillDeliveryPlan(outgoingRoutes, rawProduction, facility, deliveryPlan);

        if (deliveryPlan.Count == 0 && rawProduction > 0)
        {
            facility.Status = FacilityStatus.NoWarehouseSpace;
            return;
        }

        var availableProductionSum = deliveryPlan.Sum(i => i.Amount);

        var productionCycles = availableProductionSum / facility.Equipment.ProductionPerSecond;

        var newRecipeResourceList = CreateRequiredRecipeResourcesList(facility, productionCycles);

        deductionPlan.Clear();

        FillDeductionPlan(incomingRoutes, newRecipeResourceList, deductionPlan);

        DeductResources(deductionPlan);

        DeliverResources(deliveryPlan);

        facility.Status = FacilityStatus.Operational;

    }

    private void ProcessEnergyRoutes(Facility facility)
    {
        if (facility.Status is not (FacilityStatus.Operational or FacilityStatus.NoResources or FacilityStatus.NoRoutes)) return;

        var incomingRoutes = Corporation.WarehouseToFacilityRoutes.Where(el => el.Target == facility).ToList();

        if (incomingRoutes.Count == 0)
        {
            facility.Status = FacilityStatus.NoRoutes;
            return;
        }

        var deductionPlan = new List<(Warehouse Warehouse, Resource Resource, decimal Amount)>();

        var requiredResources = CreateRequiredRecipeResourcesList(facility, facility.EquipmentCount);

        FillDeductionPlan(incomingRoutes, requiredResources, deductionPlan);

        var equipmentCountByResources = CalculateEquipmentCountByResources(facility.Recipe, deductionPlan);

        if (equipmentCountByResources < facility.EquipmentCount)
        {
            facility.Status = FacilityStatus.NoResources;
            return;
        }

        DeductResources(deductionPlan);

        facility.Status = FacilityStatus.Operational;
    }

    private void TryCollectResources(List<Resource> routeResources, Warehouse warehouseSource, List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deductionPlan, List<ResourceAmount> requiredRecipeResources)
    {
        foreach (var itemInStock in warehouseSource.Items)
        {
            foreach (var requiredResource in requiredRecipeResources)
            {
                if (itemInStock.Resource.Id == requiredResource.Resource.Id)
                {
                    if (!routeResources.Any(i => i.Id == requiredResource.Resource.Id)) continue;
                    var required = requiredResource.Amount;
                    var plannedAmount = deductionPlan.Where(i => i.Resource.Id == requiredResource.Resource.Id).Sum(i => i.Amount);
                    var remainingToFind = required - plannedAmount;
                    var amount = Math.Min(itemInStock.Amount, remainingToFind);
                    if (amount == 0) continue;
                    deductionPlan.Add((warehouseSource, requiredResource.Resource, amount));
                }
            }
        }
    }

    private void DeductResources(List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deductionPlan)
    {
        foreach (var item in deductionPlan)
        {
            var resource = item.Warehouse.Items.Find(i => i.Resource.Id == item.Resource.Id);
            if (resource is null) continue;
            resource.Amount -= item.Amount;
        }
    }

    private void DeliverResources(List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deliveryPlan)
    {
        foreach (var item in deliveryPlan) item.Warehouse.AddResource(item.Resource, item.Amount);
    }

    private decimal CalculateEquipmentCountByResources(Recipe recipe, List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deductionPlan)
    {
        List<decimal> list = [];

        foreach (var input in recipe.Inputs)
        {
            var totalAmount = deductionPlan.Where(i => i.Resource.Id == input.Resource.Id).Sum(i => i.Amount);
            list.Add(totalAmount / input.Amount);
        }

        return list.Min();
    }

    private List<ResourceAmount> CreateRequiredRecipeResourcesList(Facility facility, decimal productionCycles)
    {
        var requiredRecipeResourcesList = new List<ResourceAmount>();
        foreach (var item in facility.Recipe.Inputs)
        {
            requiredRecipeResourcesList.Add(
              new ResourceAmount(item.Resource, item.Amount * productionCycles));
        }
        return requiredRecipeResourcesList;
    }

    private void FillDeductionPlan(IEnumerable<WarehouseToFacilityRoute> incomingRoutes, List<ResourceAmount> requiredRecipeResources, List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deductionPlan)
    {
        foreach (var incomingRoute in incomingRoutes)
        {
            TryCollectResources(incomingRoute.Resources, incomingRoute.Source, deductionPlan, requiredRecipeResources);
        }
    }

    private void FillDeliveryPlan(List<FacilityToWarehouseRoute> outgoingRoutes, decimal rawProduction, Facility facility, List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deliveryPlan)
    {
        if (outgoingRoutes.Count == 0) return;

        List<FacilityToWarehouseRoute> unsuitableRoutes = [];

        while (outgoingRoutes.Count > 0)
        {
            deliveryPlan.Clear();

            unsuitableRoutes.Clear();

            decimal amountPerRoute = rawProduction / outgoingRoutes.Count;

            foreach (var outgoingRoute in outgoingRoutes)
            {
                var warehouse = outgoingRoute.Target;
                var multiplier = CalculateMultiplierByDistance(warehouse.Distance);
                var deliveryAmount = amountPerRoute * multiplier;

                var freeSpace = warehouse.TotalRemainingCapacity();

                if (deliveryAmount > freeSpace)
                {
                    unsuitableRoutes.Add(outgoingRoute);
                    continue;
                }

                if (deliveryAmount > 0)
                {
                    deliveryPlan.Add((warehouse, facility.Recipe.OutputResource, deliveryAmount));
                }
            }

            if (unsuitableRoutes.Count == 0)
            {
                break;
            }
            else
            {
                outgoingRoutes.RemoveAll(unsuitableRoutes.Contains);
            }
        }
    }

    private decimal CalculateMultiplierByDistance(Distance distance)
    {
        return distance switch
        {
            Distance.Near => 1m,
            Distance.Medium => 0.5m,
            Distance.Far => 0.25m,
            _ => throw new ArgumentOutOfRangeException(nameof(distance))
        };
    }
}