using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class LogisticsSystem
{
  public LogisticsSystem(Corporation corporation)
  {
    Corporation = corporation;
  }

  public Corporation Corporation { get; set; }


  public void RouteFromEnterpriseToWarehouse()
  {
    foreach (var corporationEnterprise in Corporation.Enterprises)
    {
      var logisticsRoute =
        Corporation.EnterpriseToWarehouseRoutes.FirstOrDefault(lr => corporationEnterprise.Id == lr.Source.Id);

      if (logisticsRoute is null) continue;

      var enterpriseSource = logisticsRoute.Source;

      var totalResourceProduction = enterpriseSource.Equipment.ProductionPerSecond * enterpriseSource.EquipmentCount;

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

      var mathFlooredTotalResourceProduction = (int)Math.Floor(multiplier * totalResourceProduction);

      var reservesBefore = deposit.RemainingReserves;

      if (enterpriseSource.Status != EnterpriseStatus.Operational) continue;

      if (!deposit.IsAvailableExtraction)
      {
        enterpriseSource.Status = EnterpriseStatus.NoResources;
        continue;
      }

      var freeSpace = warehouseTarget.TotalRemainingCapacity();

      var requestedAmount = Math.Min(mathFlooredTotalResourceProduction, freeSpace);

      if (requestedAmount <= 0) continue;

      var extractedAmount = enterpriseSource.Extract(deposit, requestedAmount);

      if (extractedAmount == 0) continue;

      warehouseTarget.AddResource(resource, extractedAmount);

      var extracted = reservesBefore - deposit.RemainingReserves;
      var warehouseAmount = warehouseTarget.Items
        .Where(item => item.Resource.Id == resource.Id)
        .Sum(item => item.Amount);

      Console.WriteLine($"""
                         {enterpriseSource.Name}
                           Склад: {warehouseTarget.Name}
                           Ресурс: {resource.Name}
                           Лимит маршрута: {mathFlooredTotalResourceProduction} ед.
                           Списано из месторождения: {extracted} ед.
                           Остаток до добычи: {reservesBefore:N0}
                           Остаток после добычи: {deposit.RemainingReserves:N0}
                           Всего ресурса на складе: {warehouseAmount:N0}

                         """);
    }
  }

  public void RouteFromWarehouseToEnterprise()
  {
    foreach (var warehouse in Corporation.Warehouses)
    {
      var logisticsRoute = Corporation.WarehouseToEnterpriseRoutes.FirstOrDefault(lr => lr.Source.Id == warehouse.Id);

      if (logisticsRoute is null) continue;

      var warehouseSource = logisticsRoute.Source;

      var enterpriseTarget = logisticsRoute.Target;

      var requiredResources = enterpriseTarget.Recipe.Inputs.Select(input =>
      {
        return new ResourceAmount(input.Resource, input.Amount * enterpriseTarget.EquipmentCount);
      }).ToList();
      
     
      
      foreach (var requiredResource in requiredResources)
      {
        foreach (var warehouseResource in warehouseSource.Items)
        {
        if (warehouseResource.Resource.Id == requiredResource.Resource.Id)
        {
          if (warehouseResource.Amount >= requiredResource.Amount)
          {
            continue;
          }
          enterpriseTarget.Status = EnterpriseStatus.NoResources;
          break;
        }
       
        }
      }

      if (enterpriseTarget.Status == EnterpriseStatus.NoResources)
      {
        continue;
      }
      
      foreach (var resourceAmount in requiredResources)
      {
        warehouseSource.DeductStock(resourceAmount.Resource, resourceAmount.Amount);
      }
      
      Console.WriteLine($"Склад: {warehouseSource.Name}");

      foreach (var item in warehouseSource.Items)
      {
        Console.WriteLine($"  {item.Resource.Name}: {item.Amount} ед.");
      }
    }
  }
}