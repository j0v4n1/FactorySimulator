using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Warehouse
{
  public Warehouse(string name, WarehouseSize size, WarehouseTypeEnum warehouseTypeEnum, Facility? facility,
    int capacity,
    Distance distance, decimal? rentPrice,
    decimal? buildPrice
  )
  {
    Id = Guid.NewGuid();
    Name = name;
    Size = size;
    TypeEnum = warehouseTypeEnum;
    Facility = facility;
    Capacity = capacity;
    Distance = distance;
    RentPrice = rentPrice;
    BuildPrice = buildPrice;
  }

  public Warehouse(Guid id, string name, WarehouseSize size, WarehouseTypeEnum typeEnum, Facility? facility,
    int capacity,
    Distance distance, decimal? rentPrice, decimal? buildPrice, List<WarehouseItem> items
  )
  {
    Id = id;
    Name = name;
    Size = size;
    TypeEnum = typeEnum;
    Facility = facility;
    Capacity = capacity;
    Distance = distance;
    RentPrice = rentPrice;
    BuildPrice = buildPrice;
    Items = items;
  }

  public Guid Id { get; set; }
  public string Name { get; set; }
  public WarehouseTypeEnum TypeEnum { get; set; }
  public WarehouseSize Size { get; set; }
  public Facility? Facility { get; set; }
  public int Capacity { get; set; }
  public Distance Distance { get; set; }
  public decimal? RentPrice { get; set; }
  public decimal? BuildPrice { get; set; }
  public List<WarehouseItem> Items { get; set; } = [];

  public bool TryAddResource(Resource resource, decimal amount)
  {
    if (amount <= 0 || TotalRemainingCapacity() < amount)
    {
      return false;
    }

    var warehouseItem = Items.Find(i => i.Resource.Id == resource.Id);

    if (warehouseItem is not null)
    {
      warehouseItem.Amount += amount;
      warehouseItem.Incoming += amount;
    }
    else
    {
      Items.Add(new WarehouseItem(resource, amount)
      {
        Incoming = amount,
      });
    }

    return true;
  }

  public bool TryRemoveResource(Guid resourceId, decimal amount)
  {
    var item = Items.Find(i => i.Resource.Id == resourceId);

    if (item is null || amount > item.Amount || amount <= 0)
    {
      return false;
    }

    item.Amount -= amount;
    item.Outgoing += amount;

    return true;
  }

  public decimal TotalRemainingCapacity()
  {
    return Capacity - Items.Sum(item => item.Amount);
  }

  public void ResetWarehouseCounters()
  {
    foreach (var item in Items)
    {
      item.Incoming = 0;
      item.Outgoing = 0;
    }
  }
}
