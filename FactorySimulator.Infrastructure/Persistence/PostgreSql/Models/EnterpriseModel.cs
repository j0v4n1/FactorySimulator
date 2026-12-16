using FactorySimulator.Core.Enum;

namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class EnterpriseModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal TotalConstructionCost { get; set; }
    public ConstructionCategory Category { get; set; }
    public Guid ConstructionId { get; set; }
    public Guid? PowerSupplyStationId { get; set; }
    public bool IsConnect { get; set; }
    public int EquipmentCount { get; set; }
    public int Employees { get; set; }
    public EnterpriseStatus Status { get; set; } = EnterpriseStatus.UnderConstruction;
    public Guid RecipeId { get; set; }
    public Guid EquipmentId { get; set; }
    public Guid? DepositId { get; set; }
    public Guid? WarehouseId { get; set; }
    public List<Guid>? ConnectedEnterpriseIds { get; set; }
}