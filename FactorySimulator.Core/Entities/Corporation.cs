using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Corporation
{
  private readonly List<Deposit> _deposits = [];
  private readonly List<FacilityToWarehouseRoute> _facilityToWarehouseRoutes = [];
  private readonly List<Facility> _facilities = [];
  private readonly List<WarehouseToFacilityRoute> _warehouseToFacilityRoutes = [];
  private readonly List<Warehouse> _warehouses = [];
  private readonly List<AutoSellOrder> _autoSellOrders = [];
  public decimal Balance { get; private set; } = 600_000_000m;
  public IReadOnlyCollection<Deposit> Deposits => _deposits.AsReadOnly();
  public IReadOnlyCollection<Warehouse> Warehouses => _warehouses.AsReadOnly();
  public IReadOnlyCollection<Facility> Facilities => _facilities.AsReadOnly();
  public IReadOnlyCollection<AutoSellOrder> AutoSellOrders => _autoSellOrders.AsReadOnly();

  public IReadOnlyCollection<FacilityToWarehouseRoute> FacilityToWarehouseRoutes =>
    _facilityToWarehouseRoutes.AsReadOnly();

  public IReadOnlyCollection<WarehouseToFacilityRoute> WarehouseToFacilityRoutes =>
    _warehouseToFacilityRoutes.AsReadOnly();

  public bool TrySpend(decimal amount)
  {
    if (amount <= 0 || Balance < amount)
      return false;

    return true;
  }

  public void Spend(decimal amount)
  {
    Balance -= amount;
  }

  public void AddFacility(Facility facility)
  {
    ArgumentNullException.ThrowIfNull(facility);
    _facilities.Add(facility);
  }

  public void AddWarehouse(Warehouse warehouse)
  {
    ArgumentNullException.ThrowIfNull(warehouse);
    _warehouses.Add(warehouse);
  }

  public void AddDeposit(Deposit deposit)
  {
    ArgumentNullException.ThrowIfNull(deposit);
    _deposits.Add(deposit);
  }

  public void AddAutoSellOrder(AutoSellOrder autoSellOrder)
  {
    ArgumentNullException.ThrowIfNull(autoSellOrder);
    _autoSellOrders.Add(autoSellOrder);
  }

  public void LoadAutoSellOrders(IEnumerable<AutoSellOrder> autoSellOrder)
  {
    _autoSellOrders.Clear();
    _autoSellOrders.AddRange(autoSellOrder);
  }

  public void LoadFacilities(IEnumerable<Facility> loadedFacilities)
  {
    _facilities.Clear();
    _facilities.AddRange(loadedFacilities);
  }

  public void LoadDeposits(IEnumerable<Deposit> loadedDeposits)
  {
    _deposits.Clear();
    _deposits.AddRange(loadedDeposits);
  }

  public void LoadWarehouses(IEnumerable<Warehouse> loadedWarehouses)
  {
    _warehouses.Clear();
    _warehouses.AddRange(loadedWarehouses);
  }

  public void AddFacilityToWarehouseRoute(FacilityToWarehouseRoute facilityToWarehouseRoute)
  {
    _facilityToWarehouseRoutes.Add(facilityToWarehouseRoute);
  }

  public void AddWarehouseToFacilityRoute(WarehouseToFacilityRoute warehouseToFacilityRoute)
  {
    _warehouseToFacilityRoutes.Add(warehouseToFacilityRoute);
  }

  public bool TryChangeFacilityStatus(FacilityStatus status, Guid facilityId)
  {
    var facility = _facilities.Find(e => e.Id == facilityId);

    if (facility is null) return false;

    facility.ChangeStatus(status);

    return true;
  }

  public bool CanRemoveFacility(Facility facility)
  {

    return _facilities.Contains(facility);
  }

  public void RemoveFacility(Facility facility)
  {
    _facilities.Remove(facility);
  }

  public bool CanRemoveFacilityToWarehouseRoute(FacilityToWarehouseRoute route)
  {

    return _facilityToWarehouseRoutes.Contains(route);
  }

  public void RemoveFacilityToWarehouseRoute(FacilityToWarehouseRoute route)
  {
    _facilityToWarehouseRoutes.Remove(route);
  }

  public bool CanRemoveWarehouseToFacilityRoute(WarehouseToFacilityRoute route)
  {

    return _warehouseToFacilityRoutes.Contains(route);
  }

  public void RemoveWarehouseToFacilityRoute(WarehouseToFacilityRoute route)
  {
    _warehouseToFacilityRoutes.Remove(route);
  }


}