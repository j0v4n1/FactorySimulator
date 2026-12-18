namespace FactorySimulator.Core.Entities
{
  public class AutoSellOrder(Warehouse warehouse, Resource resource, int amountPerSecond, bool isActive)
  {
    public Guid Id { get; set; } = Guid.NewGuid();
    public Warehouse Warehouse { get; set; } = warehouse;
    public Resource Resource { get; set; } = resource;
    public int AmountPerSecond { get; set; } = amountPerSecond;
    public bool IsActive { get; set; } = isActive;
  }
}