using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class LogisticsSystem(Corporation corporation)
{
  private readonly record struct Transfer(Warehouse Warehouse, Resource Resource, decimal Amount);

  public void Tick()
  {
    // Power is resolved first. A stable order also keeps shared stock allocation
    // independent of the order in which PostgreSQL returned the rows.
    foreach (var facility in corporation.Facilities
      .OrderByDescending(f => f.Category == ConstructionCategory.Energy)
      .ThenBy(f => f.Id))
    {
      if (facility.Status is FacilityStatus.Paused or FacilityStatus.UnderConstruction) continue;

      if (facility.Category != ConstructionCategory.Energy)
      {
        if (!facility.IsConnect || facility.PowerSupplyStation is null)
        {
          facility.Status = FacilityStatus.AwaitingPowerConnection;
          continue;
        }

        if (facility.PowerSupplyStation.Category != ConstructionCategory.Energy ||
            !corporation.Facilities.Contains(facility.PowerSupplyStation) ||
            facility.PowerSupplyStation.Status != FacilityStatus.Operational)
        {
          facility.Status = FacilityStatus.NoPower;
          continue;
        }
      }

      facility.Status = facility.Category switch
      {
        ConstructionCategory.Extraction => ProcessExtractionRoutes(facility),
        ConstructionCategory.Energy => ProcessRecipe(facility, isPowerPlant: true),
        ConstructionCategory.Melting or ConstructionCategory.Production =>
          ProcessRecipe(facility, isPowerPlant: false),
        _ => facility.Status
      };
    }
  }

  private List<Warehouse> OutputWarehouses(Facility facility, Resource output) =>
    corporation.FacilityToWarehouseRoutes
      .Where(route => route.Source.Id == facility.Id && System.Enum.IsDefined(route.Target.Distance) &&
                      route.Resources.Any(r => r.Id == output.Id))
      .Select(route => route.Target)
      .DistinctBy(w => w.Id)
      .OrderBy(w => w.Id)
      .ToList();

  private FacilityStatus ProcessExtractionRoutes(Facility facility)
  {
    var deposit = facility.Deposit;
    if (deposit is null || !deposit.IsAvailableExtraction) return FacilityStatus.NoResources;

    var targets = OutputWarehouses(facility, deposit.Resource);
    if (targets.Count == 0) return FacilityStatus.NoRoutes;
    targets.RemoveAll(w => w.TotalRemainingCapacity() <= 0);
    if (targets.Count == 0) return FacilityStatus.NoWarehouseSpace;

    var share = (decimal)facility.Equipment.ProductionPerSecond * facility.EquipmentCount / targets.Count;
    if (share <= 0) return FacilityStatus.NoResources;

    foreach (var target in targets)
    {
      var available = deposit.GetExtractableAmount(share * CalculateMultiplierByDistance(target.Distance));
      var amount = Math.Min(available, target.TotalRemainingCapacity());
      if (amount <= 0) continue;
      if (!target.TryAddResource(deposit.Resource, amount)) return FacilityStatus.NoWarehouseSpace;
      deposit.Extract(amount);
      if (!deposit.IsAvailableExtraction) return FacilityStatus.NoResources;
    }

    return FacilityStatus.Operational;
  }

  private FacilityStatus ProcessRecipe(Facility facility, bool isPowerPlant)
  {
    var recipe = facility.Recipe;
    var rate = facility.Equipment.ProductionPerSecond;
    if (facility.EquipmentCount <= 0 || (!isPowerPlant && rate <= 0) ||
        recipe.Inputs.Count == 0 || recipe.Inputs.Any(input => input.Amount <= 0))
      return FacilityStatus.NoResources;

    var routes = corporation.WarehouseToFacilityRoutes
      .Where(r => r.Target.Id == facility.Id)
      .OrderBy(r => r.Source.Id)
      .ToList();
    if (routes.Count == 0) return FacilityStatus.NoRoutes;

    var targets = isPowerPlant ? [] : OutputWarehouses(facility, recipe.OutputResource);
    if (!isPowerPlant && targets.Count == 0) return FacilityStatus.NoRoutes;

    // Reserve each resource at most once per source, even with repeated recipe
    // lines or legacy duplicate routes. No inventory is changed during planning.
    var inputs = recipe.Inputs.GroupBy(i => i.Resource.Id)
      .Select(group => new ResourceAmount(group.First().Resource, group.Sum(i => i.Amount)))
      .ToList();
    var available = new List<Transfer>();
    var totals = new Dictionary<Guid, decimal>();
    decimal production = (decimal)rate * facility.EquipmentCount;
    foreach (var input in inputs)
    {
      decimal total = 0;
      foreach (var source in routes.Where(r => r.Resources.Any(res => res.Id == input.Resource.Id))
                 .Select(r => r.Source).DistinctBy(w => w.Id))
      {
        var stock = source.Items.Find(i => i.Resource.Id == input.Resource.Id);
        if (stock is null || stock.Amount <= 0) continue;
        available.Add(new Transfer(source, input.Resource, stock.Amount));
        total += stock.Amount;
      }

      if (total <= 0 || (isPowerPlant && total < input.Amount * facility.EquipmentCount))
        return FacilityStatus.NoResources;
      totals[input.Resource.Id] = total;
      // Multiply before dividing to avoid rounding an intermediate cycle count.
      if (!isPowerPlant && total < input.Amount * facility.EquipmentCount)
        production = Math.Min(production, total * rate / input.Amount);
    }

    var deliveries = new List<Transfer>();
    if (!isPowerPlant)
    {
      deliveries = PlanDeliveries(targets, recipe.OutputResource, production);
      if (deliveries.Count == 0) return FacilityStatus.NoWarehouseSpace;
      production = Math.Min(production, deliveries.Sum(d => d.Amount));
    }

    var deductions = new List<Transfer>();
    foreach (var input in inputs)
    {
      var total = totals[input.Resource.Id];
      var remaining = isPowerPlant
        ? input.Amount * facility.EquipmentCount
        : input.Amount * production / rate;
      if (!isPowerPlant && total * rate / input.Amount == production)
        remaining = total;
      if (remaining <= 0) return FacilityStatus.NoResources;
      foreach (var stock in available.Where(s => s.Resource.Id == input.Resource.Id))
      {
        var amount = Math.Min(stock.Amount, remaining);
        deductions.Add(stock with { Amount = amount });
        remaining -= amount;
        if (remaining == 0) break;
      }
      if (remaining > 0) return FacilityStatus.NoResources;
    }

    return ApplyTransfers(deductions, deliveries);
  }

  private static List<Transfer> PlanDeliveries(List<Warehouse> targets, Resource output, decimal production)
  {
    targets.RemoveAll(w => w.TotalRemainingCapacity() <= 0);
    // Preserve the existing rule: redistribute whole shares if a target cannot fit its share.
    while (targets.Count > 0)
    {
      var share = production / targets.Count;
      if (targets.RemoveAll(w => share * CalculateMultiplierByDistance(w.Distance) >
                                 w.TotalRemainingCapacity()) > 0) continue;

      return targets.Select(w => new Transfer(w, output, share * CalculateMultiplierByDistance(w.Distance)))
        .Where(d => d.Amount > 0).ToList();
    }
    return [];
  }

  private static FacilityStatus ApplyTransfers(List<Transfer> deductions, List<Transfer> deliveries)
  {
    // The game loop owns the state for this entire tick. Save the original values
    // so a rejected transfer also rolls back the flow counters and any new item.
    var before = deductions.Concat(deliveries).Select(t =>
    {
      var item = t.Warehouse.Items.Find(i => i.Resource.Id == t.Resource.Id);
      return (t.Warehouse, t.Resource, Item: item, Amount: item?.Amount ?? 0,
        Incoming: item?.Incoming ?? 0, Outgoing: item?.Outgoing ?? 0);
    }).ToList();

    var committed = false;
    try
    {
      foreach (var transfer in deductions)
        if (!transfer.Warehouse.TryRemoveResource(transfer.Resource.Id, transfer.Amount))
          return FacilityStatus.NoResources;

      foreach (var transfer in deliveries)
        if (!transfer.Warehouse.TryAddResource(transfer.Resource, transfer.Amount))
          return FacilityStatus.NoWarehouseSpace;

      committed = true;
      return FacilityStatus.Operational;
    }
    finally
    {
      if (!committed)
      {
        foreach (var entry in before)
        {
          if (entry.Item is null)
            entry.Warehouse.Items.RemoveAll(i => i.Resource.Id == entry.Resource.Id);
          else
          {
            entry.Item.Amount = entry.Amount;
            entry.Item.Incoming = entry.Incoming;
            entry.Item.Outgoing = entry.Outgoing;
          }
        }
      }
    }
  }

  private static decimal CalculateMultiplierByDistance(Distance distance) => distance switch
  {
    Distance.Near => 1m,
    Distance.Medium => 0.5m,
    Distance.Far => 0.25m,
    _ => throw new ArgumentOutOfRangeException(nameof(distance))
  };
}
