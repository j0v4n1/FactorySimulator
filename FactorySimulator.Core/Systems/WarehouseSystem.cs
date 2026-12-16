using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class WarehouseSystem(Corporation corporation)
{
    public bool TryBuildWarehouse(Distance distance, decimal rentPrice)
    {
        var multiplier = distance switch
        {
            Distance.Near => 1m,
            Distance.Medium => 0.7m,
            Distance.Far => 0.5m,
            _ => 1m
        };

        var total = rentPrice * multiplier;

        return corporation.TrySpend(total);
    }

    public Warehouse BuildWarehouse(string name, WarehouseTypeEnum warehouseTypeEnum, WarehouseSize size,
      Enterprise? enterprise,
      int capacity,
      Distance distanceFromEnterprise,
      decimal? rentPrice, decimal? warehousePrice)
    {
        var fullName = $"{name} №{corporation.Warehouses.Count + 1}";

        var warehouse = new Warehouse(fullName, size, warehouseTypeEnum, enterprise, capacity,
          distanceFromEnterprise,
          rentPrice, warehousePrice);

        corporation.AddWarehouse(warehouse);


        enterprise?.Warehouse = warehouse;

        return warehouse;
    }
}