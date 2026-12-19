namespace FactorySimulator.Core.Entities
{
  public class WarehouseItem(Resource resource, decimal amount) : ResourceAmount(resource, amount)
  {
    public decimal Incoming { get; set; } = 0;
    public decimal Outgoing { get; set; } = 0;
  }
}