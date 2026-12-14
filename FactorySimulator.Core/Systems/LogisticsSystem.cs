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
    List<Enterprise> routesEnterprises = [];
    List<Warehouse> routesWarehouses = [];

    foreach (var warehouse in Corporation.Warehouses)
    {
      var logisticsRoute = Corporation.WarehouseToEnterpriseRoutes.FirstOrDefault(lr => lr.Source.Id == warehouse.Id);

      if (logisticsRoute is null) continue;

      var warehouseSource = logisticsRoute.Source;

      var enterpriseTarget = logisticsRoute.Target;

      if (enterpriseTarget.Status != EnterpriseStatus.Operational &&
       enterpriseTarget.Status != EnterpriseStatus.NoResources) continue;

      if (!routesEnterprises.Contains(enterpriseTarget)) routesEnterprises.Add(enterpriseTarget);

      if (!routesWarehouses.Contains(warehouseSource)) routesWarehouses.Add(warehouseSource);

      var requiredRecipeResources = new List<ResourceAmount>();

      foreach (var routeResource in logisticsRoute.Resources)
      {
        var recipeInput = enterpriseTarget.Recipe.Inputs
          .FirstOrDefault(input => input.Resource.Id == routeResource.Id);

        if (recipeInput is null)
          continue;

        requiredRecipeResources.Add(
          new ResourceAmount(routeResource, recipeInput.Amount * enterpriseTarget.EquipmentCount));
      }

      foreach (var requiredResource in requiredRecipeResources)
      {
        var item = warehouseSource.Items.FirstOrDefault(i => i.Resource.Id == requiredResource.Resource.Id);

        if (item is null || item.Amount < requiredResource.Amount)
        {
          continue;
        }
        else
        {
          if (!enterpriseTarget.RequiredResourcesForRecipe.Contains(requiredResource))
          {
            enterpriseTarget.AddRequiredResourcesForRecipe(requiredResource);
          }
        }
      }

      foreach (var resourceAmount in requiredRecipeResources)
        warehouseSource.AddResourcesToTempStock(
          new ResourceAmount(resourceAmount.Resource, resourceAmount.Amount
          ));

      enterpriseTarget.WarehouseSource.Add(warehouseSource);

    }

    foreach (var enterprise in routesEnterprises)
    {
      enterprise.CheckRecipeResource();

      if (enterprise.HasAllResourcesForRecipe)
      {
        enterprise.Status = EnterpriseStatus.Operational;

        foreach (var warehouse in enterprise.WarehouseSource) warehouse.DeductStock();
      }
      else
      {
        enterprise.Status = EnterpriseStatus.NoResources;
      }

      enterprise.RequiredResourcesForRecipe = [];

      foreach (var warehouse in enterprise.WarehouseSource) warehouse.TempStock.Clear();

      enterprise.WarehouseSource = [];
    }
  }
}