using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Warehouse
{
    public Warehouse(string name, WarehouseSize size, WarehouseTypeEnum warehouseTypeEnum, Enterprise? enterprise,
      int capacity,
      Distance distance, decimal? rentPrice,
      decimal? buildPrice
    )
    {
        Id = Guid.NewGuid();
        Name = name;
        Size = size;
        TypeEnum = warehouseTypeEnum;
        Enterprise = enterprise;
        Capacity = capacity;
        Distance = distance;
        RentPrice = rentPrice;
        BuildPrice = buildPrice;
    }

    public Warehouse(Guid id, string name, WarehouseSize size, WarehouseTypeEnum typeEnum, Enterprise? enterprise,
      int capacity,
      Distance distance, decimal? rentPrice, decimal? buildPrice, List<ResourceAmount> items
    )
    {
        Id = id;
        Name = name;
        Size = size;
        TypeEnum = typeEnum;
        Enterprise = enterprise;
        Capacity = capacity;
        Distance = distance;
        RentPrice = rentPrice;
        BuildPrice = buildPrice;
        Items = items;
        AvailableCapacity = Capacity - Items.Sum(item => item.Amount);
    }

    public Guid Id { get; set; }
    public string Name { get; set; }
    public WarehouseTypeEnum TypeEnum { get; set; }
    public WarehouseSize Size { get; set; }
    public Enterprise? Enterprise { get; set; }
    public int Capacity { get; set; }
    public Distance Distance { get; set; }
    public decimal? RentPrice { get; set; }
    public decimal? BuildPrice { get; set; }
    public List<ResourceAmount> Items { get; set; } = [];
    private decimal AvailableCapacity { get; set; }
    public bool IsAvailableAdding { get; set; } = true;
    public List<ResourceAmount> TempStock { get; set; } = [];

    public void AddResource(Resource resource, decimal amount)
    {
        AvailableCapacity = Capacity - Items.Sum(item => item.Amount);

        if (AvailableCapacity < amount)
        {
            IsAvailableAdding = false;
            return;
        }

        foreach (var item in Items)
            if (item.Resource.Id == resource.Id)
            {
                item.Amount += amount;
                return;
            }

        Items.Add(new ResourceAmount(resource, amount));
        IsAvailableAdding = true;
    }

    public decimal TotalRemainingCapacity()
    {
        return Capacity - Items.Sum(item => item.Amount);
    }

    public void DeductStock()
    {
        foreach (var item in TempStock.ToList())
        {
            var resourceAmount = Items.FirstOrDefault(i => i.Resource.Id == item.Resource.Id);
            if (resourceAmount is null) continue;
            resourceAmount.Amount -= item.Amount;
            TempStock.Remove(item);
        }
    }

    public void AddResourcesToTempStock(ResourceAmount resourceAmount)
    {
        foreach (var item in Items)
            if (item.Resource.Id == resourceAmount.Resource.Id)
                if (item.Amount >= resourceAmount.Amount)
                    TempStock.Add(resourceAmount);
    }
}