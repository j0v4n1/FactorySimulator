using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Corporation
{
    private readonly List<Deposit> _deposits = [];
    private readonly List<EnterpriseToWarehouseRoute> _enterpriseToWarehouseRoutes = [];
    private readonly List<Enterprise> _enterprises = [];
    private readonly List<WarehouseToEnterpriseRoute> _warehouseToEnterpriseRoutes = [];
    private readonly List<Warehouse> _warehouses = [];
    public decimal Balance { get; private set; } = 600_000_000m;
    public IReadOnlyCollection<Deposit> Deposits => _deposits.AsReadOnly();
    public IReadOnlyCollection<Warehouse> Warehouses => _warehouses.AsReadOnly();
    public IReadOnlyCollection<Enterprise> Enterprises => _enterprises.AsReadOnly();

    public IReadOnlyCollection<EnterpriseToWarehouseRoute> EnterpriseToWarehouseRoutes =>
      _enterpriseToWarehouseRoutes.AsReadOnly();

    public IReadOnlyCollection<WarehouseToEnterpriseRoute> WarehouseToEnterpriseRoutes =>
      _warehouseToEnterpriseRoutes.AsReadOnly();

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

    public void AddEnterprise(Enterprise enterprise)
    {
        ArgumentNullException.ThrowIfNull(enterprise);
        _enterprises.Add(enterprise);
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

    public void LoadEnterprises(IEnumerable<Enterprise> loadedEnterprises)
    {
        _enterprises.Clear();
        _enterprises.AddRange(loadedEnterprises);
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

    public void AddEnterpriseToWarehouseRoute(EnterpriseToWarehouseRoute enterpriseToWarehouseRoute)
    {
        _enterpriseToWarehouseRoutes.Add(enterpriseToWarehouseRoute);
    }

    public void AddWarehouseToEnterpriseRoute(WarehouseToEnterpriseRoute warehouseToEnterpriseRoute)
    {
        _warehouseToEnterpriseRoutes.Add(warehouseToEnterpriseRoute);
    }

    public bool TryChangeEnterpriseStatus(EnterpriseStatus status, Guid enterpriseId)
    {
        var enterprise = _enterprises.Find(e => e.Id == enterpriseId);

        if (enterprise is null) return false;

        enterprise.ChangeStatus(status);

        return true;
    }

    public bool CanRemoveEnterprise(Enterprise enterprise)
    {

        return _enterprises.Contains(enterprise);
    }

    public void RemoveEnterprise(Enterprise enterprise)
    {
        _enterprises.Remove(enterprise);
    }

    public bool CanRemoveEnterpriseToWarehouseRoute(EnterpriseToWarehouseRoute route)
    {

        return _enterpriseToWarehouseRoutes.Contains(route);
    }

    public void RemoveEnterpriseToWarehouseRoute(EnterpriseToWarehouseRoute route)
    {
        _enterpriseToWarehouseRoutes.Remove(route);
    }

    public bool CanRemoveWarehouseToEnterpriseRoute(WarehouseToEnterpriseRoute route)
    {

        return _warehouseToEnterpriseRoutes.Contains(route);
    }

    public void RemoveWarehouseToEnterpriseRoute(WarehouseToEnterpriseRoute route)
    {
        _warehouseToEnterpriseRoutes.Remove(route);
    }


}