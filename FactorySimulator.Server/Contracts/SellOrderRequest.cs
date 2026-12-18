namespace FactorySimulator.Server.Contracts
{
  public class SellOrderRequest
  {
    public Guid? WarehouseId { get; set; }
    public Guid? ResourceId { get; set; }
    public int AmountPerSecond { get; set; }
  }
}