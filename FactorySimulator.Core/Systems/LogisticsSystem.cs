using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class LogisticsSystem(Corporation corporation)
{
    private Corporation Corporation { get; } = corporation;

    public void Tick()
    {
        foreach (var enterprise in Corporation.Enterprises.Where(e => e.Category == ConstructionCategory.Energy))
        {
            ProcessEnergyRoutes(enterprise);
        }

        foreach (var enterprise in Corporation.Enterprises.Where(e => e.Category != ConstructionCategory.Energy))
        {
            switch (enterprise.Category)
            {
                case ConstructionCategory.Extraction:
                    ProcessExtractionRoutes(enterprise);
                    break;
                case ConstructionCategory.Melting or ConstructionCategory.Production:
                    ProcessProductionRoutes(enterprise);
                    break;
            }
        }
    }

    private void ProcessExtractionRoutes(Enterprise enterprise)
    {
        if (enterprise.Status is not (EnterpriseStatus.Operational or EnterpriseStatus.NoResources or EnterpriseStatus.NoWarehouseSpace or EnterpriseStatus.NoRoutes or EnterpriseStatus.NoPower)) return;

        if (!enterprise.IsConnect) return;

        var energyStation = enterprise.PowerSupplyStation;

        if (energyStation is null) return;

        if (energyStation.Status != EnterpriseStatus.Operational)
        {
            enterprise.Status = EnterpriseStatus.NoPower;
            return;
        }

        enterprise.Status = EnterpriseStatus.Operational;

        var outgoingRoutes = Corporation.EnterpriseToWarehouseRoutes.Where(outgoingRoute => enterprise.Id == outgoingRoute.Source.Id).ToList();

        if (outgoingRoutes.Count == 0)
        {
            enterprise.Status = EnterpriseStatus.NoRoutes;
            return;
        }

        outgoingRoutes.RemoveAll(r => r.Target.TotalRemainingCapacity() <= 0);

        if (outgoingRoutes.Count == 0)
        {
            enterprise.Status = EnterpriseStatus.NoWarehouseSpace;
            return;
        }

        var amountPerRoute = (decimal)enterprise.Equipment.ProductionPerSecond * enterprise.EquipmentCount / outgoingRoutes.Count;

        var deposit = enterprise.Deposit;

        if (deposit is null || !deposit.IsAvailableExtraction)
        {
            enterprise.Status = EnterpriseStatus.NoResources;
            return;
        }

        enterprise.Status = EnterpriseStatus.Operational;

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

            var extractedAmount = enterprise.Extract(deposit, amountToAdd);

            if (extractedAmount > 0)
            {
                warehouseTarget.AddResource(resource, extractedAmount);
            }
        }
    }

    private void ProcessProductionRoutes(Enterprise enterprise)
    {
        if (enterprise.Status is not (EnterpriseStatus.Operational or EnterpriseStatus.NoResources or EnterpriseStatus.NoWarehouseSpace or EnterpriseStatus.NoRoutes or EnterpriseStatus.NoPower)) return;

        if (!enterprise.IsConnect) return;

        var energyStation = enterprise.PowerSupplyStation;

        if (energyStation is null) return;

        if (energyStation.Status != EnterpriseStatus.Operational)
        {
            enterprise.Status = EnterpriseStatus.NoPower;
            return;
        }

        enterprise.Status = EnterpriseStatus.Operational;

        var deductionPlan = new List<(Warehouse Warehouse, Resource Resource, decimal Amount)>();

        var deliveryPlan = new List<(Warehouse Warehouse, Resource Resource, decimal Amount)>();

        var incomingRoutes = Corporation.WarehouseToEnterpriseRoutes.Where(el => el.Target == enterprise).ToList();

        if (incomingRoutes.Count == 0)
        {
            enterprise.Status = EnterpriseStatus.NoRoutes;
            return;
        }

        var outgoingRoutes = Corporation.EnterpriseToWarehouseRoutes.Where(outgoingRoute => enterprise.Id == outgoingRoute.
        Source.Id).ToList();

        if (outgoingRoutes.Count == 0)
        {
            enterprise.Status = EnterpriseStatus.NoRoutes;
            return;
        }

        outgoingRoutes.RemoveAll(r => r.Target.TotalRemainingCapacity() <= 0);

        var requiredResources = CreateRequiredRecipeResourcesList(enterprise, enterprise.EquipmentCount);

        FillDeductionPlan(incomingRoutes, requiredResources, deductionPlan);

        var equipmentCountByResources = CalculateEquipmentCountByResources(enterprise.Recipe, deductionPlan);

        if (equipmentCountByResources == 0)
        {
            enterprise.Status = EnterpriseStatus.NoResources;
            return;
        }

        var availableEquipmentCount = Math.Min(equipmentCountByResources, enterprise.EquipmentCount);

        var rawProduction = enterprise.Equipment.ProductionPerSecond * availableEquipmentCount;

        FillDeliveryPlan(outgoingRoutes, rawProduction, enterprise, deliveryPlan);

        if (deliveryPlan.Count == 0 && rawProduction > 0)
        {
            enterprise.Status = EnterpriseStatus.NoWarehouseSpace;
            return;
        }

        var availableProductionSum = deliveryPlan.Sum(i => i.Amount);

        var productionCycles = availableProductionSum / enterprise.Equipment.ProductionPerSecond;

        var newRecipeResourceList = CreateRequiredRecipeResourcesList(enterprise, productionCycles);

        deductionPlan.Clear();

        FillDeductionPlan(incomingRoutes, newRecipeResourceList, deductionPlan);

        DeductResources(deductionPlan);

        DeliverResources(deliveryPlan);

        enterprise.Status = EnterpriseStatus.Operational;

    }

    private void ProcessEnergyRoutes(Enterprise enterprise)
    {
        if (enterprise.Status is not (EnterpriseStatus.Operational or EnterpriseStatus.NoResources or EnterpriseStatus.NoRoutes)) return;

        var incomingRoutes = Corporation.WarehouseToEnterpriseRoutes.Where(el => el.Target == enterprise).ToList();

        if (incomingRoutes.Count == 0)
        {
            enterprise.Status = EnterpriseStatus.NoRoutes;
            return;
        }

        var deductionPlan = new List<(Warehouse Warehouse, Resource Resource, decimal Amount)>();

        var requiredResources = CreateRequiredRecipeResourcesList(enterprise, enterprise.EquipmentCount);

        FillDeductionPlan(incomingRoutes, requiredResources, deductionPlan);

        var equipmentCountByResources = CalculateEquipmentCountByResources(enterprise.Recipe, deductionPlan);

        if (equipmentCountByResources < enterprise.EquipmentCount)
        {
            enterprise.Status = EnterpriseStatus.NoResources;
            return;
        }

        DeductResources(deductionPlan);

        enterprise.Status = EnterpriseStatus.Operational;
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

    private List<ResourceAmount> CreateRequiredRecipeResourcesList(Enterprise enterprise, decimal productionCycles)
    {
        var requiredRecipeResourcesList = new List<ResourceAmount>();
        foreach (var item in enterprise.Recipe.Inputs)
        {
            requiredRecipeResourcesList.Add(
              new ResourceAmount(item.Resource, item.Amount * productionCycles));
        }
        return requiredRecipeResourcesList;
    }

    private void FillDeductionPlan(IEnumerable<WarehouseToEnterpriseRoute> incomingRoutes, List<ResourceAmount> requiredRecipeResources, List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deductionPlan)
    {
        foreach (var incomingRoute in incomingRoutes)
        {
            TryCollectResources(incomingRoute.Resources, incomingRoute.Source, deductionPlan, requiredRecipeResources);
        }
    }

    private void FillDeliveryPlan(List<EnterpriseToWarehouseRoute> outgoingRoutes, decimal rawProduction, Enterprise enterprise, List<(Warehouse Warehouse, Resource Resource, decimal Amount)> deliveryPlan)
    {
        if (outgoingRoutes.Count == 0) return;

        List<EnterpriseToWarehouseRoute> unsuitableRoutes = [];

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
                    deliveryPlan.Add((warehouse, enterprise.Recipe.OutputResource, deliveryAmount));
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