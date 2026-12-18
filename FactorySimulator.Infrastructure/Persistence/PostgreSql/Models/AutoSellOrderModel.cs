namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models
{
  public class AutoSellOrderModel
  {
    public Guid Id { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid ResourceId { get; set; }
    public int AmountPerSecond { get; set; }
    public bool IsActive { get; set; }
  }
}