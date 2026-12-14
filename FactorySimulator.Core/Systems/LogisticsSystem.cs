using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class LogisticsSystem(Corporation corporation)
{
  private Corporation Corporation { get; } = corporation;

  public void RouteFromEnterpriseToWarehouse()
  {
    foreach (var corporationEnterprise in Corporation.Enterprises)
    {

      var logisticsRoutes =
      Corporation.EnterpriseToWarehouseRoutes.Where(lr => corporationEnterprise.Id == lr.Source.Id && lr.Target.TotalRemainingCapacity() > 0).ToList();

      var availableRoutesCount = logisticsRoutes.Count;

      if (availableRoutesCount == 0) continue;

      var rawProduction = corporationEnterprise.Equipment.ProductionPerSecond * corporationEnterprise.EquipmentCount;

      var (baseAmountPerRoute, remainder) = Math.DivRem(rawProduction, availableRoutesCount);

      foreach (var logisticsRoute in logisticsRoutes)
      {
        var enterpriseSource = logisticsRoute.Source;

        var deposit = enterpriseSource.Deposit;

        if (deposit is null) continue;

        var resource = deposit.Resource;

        if (!logisticsRoute.Resources.Contains(resource))
          throw new Exception("Ресурс в маршруте не совпадает с ресурсом у предприятия");

        var warehouseTarget = logisticsRoute.Target;

        var multiplier = warehouseTarget.Distance switch
        {
          Distance.Near => 1,
          Distance.Medium => 0.5,
          Distance.Far => 0.25,
          _ => throw new ArgumentOutOfRangeException(nameof(warehouseTarget.Distance))
        };

        if (enterpriseSource.Status != EnterpriseStatus.Operational) continue;

        if (!deposit.IsAvailableExtraction)
        {
          enterpriseSource.Status = EnterpriseStatus.NoResources;
          continue;
        }

        var productionAmount = 0;
        var amount = 0;

        if (remainder > 0)
        {
          amount = baseAmountPerRoute + 1;
          remainder--;
        }
        else
        {
          amount = baseAmountPerRoute;
        }

        productionAmount = (int)(logisticsRoute.FractionalRemainder + amount * multiplier);

        var extractableAmount = deposit.GetExtractableAmount(productionAmount);

        var freeSpace = warehouseTarget.TotalRemainingCapacity();

        var amountToAdd = Math.Min(freeSpace, extractableAmount);

        if (freeSpace == 0)
          continue;

        var extractedAmount = enterpriseSource.Extract(deposit, amountToAdd);

        logisticsRoute.FractionalRemainder +=
          amount * multiplier - productionAmount;

        if (extractedAmount > 0)
        {
          warehouseTarget.AddResource(resource, extractedAmount);
        }
      }
    }

  }

  public void RouteFromWarehouseToEnterprise()
  {
    foreach (var enterprise in Corporation.Enterprises.Where(e => (e.Status == EnterpriseStatus.Operational || e.Status == EnterpriseStatus.NoResources) && e.Recipe.Inputs.Any()))
    {
      var incomingRoutes = Corporation.WarehouseToEnterpriseRoutes.Where(el => el.Target == enterprise);

      var requiredRecipeResources = new List<ResourceAmount>();

      foreach (var item in enterprise.Recipe.Inputs)
      {
        requiredRecipeResources.Add(
          new ResourceAmount(item.Resource, item.Amount * enterprise.EquipmentCount));
      }

      var deductionPlan = new List<(Warehouse Warehouse, Resource Resource, int Amount)>();

      var hasAllResources = true;

      foreach (var incomingRoute in incomingRoutes)
      {

        TryCollectResources(incomingRoute.Resources, incomingRoute.Source, deductionPlan, requiredRecipeResources);

      }

      foreach (var resourceAmount in requiredRecipeResources)
      {
        var sum = deductionPlan.Where(i => resourceAmount.Resource.Id == i.Resource.Id).Sum(r => r.Amount);

        if (sum != resourceAmount.Amount)
        {
          hasAllResources = false;
          break;
        }

      }

      if (hasAllResources)
      {
        enterprise.Status = EnterpriseStatus.Operational;
        DeductResources(deductionPlan);
      }
      else
      {
        enterprise.Status = EnterpriseStatus.NoResources;
      }

    }
  }

  private void TryCollectResources(List<Resource> routeResources, Warehouse warehouseSource, List<(Warehouse Warehouse, Resource Resource, int Amount)> deductionPlan, List<ResourceAmount> requiredRecipeResources)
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

  private void DeductResources(List<(Warehouse Warehouse, Resource Resource, int Amount)> deductionPlan)
  {
    foreach (var item in deductionPlan)
    {
      var resource = item.Warehouse.Items.Find(i => i.Resource.Id == item.Resource.Id);
      if (resource is null) continue;
      resource.Amount -= item.Amount;
    }
  }
}