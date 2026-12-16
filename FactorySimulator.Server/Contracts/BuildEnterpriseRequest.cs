namespace FactorySimulator.Server.Contracts;

public class BuildEnterpriseRequest
{
    public Guid ConstructionId { get; set; }
    public int EquipmentCount { get; set; }
    public int Employees { get; set; }
    public Guid RecipeId { get; set; }
    public Guid EquipmentId { get; set; }
    public Guid? DepositId { get; set; }
    public Guid? WarehouseId { get; set; }
}