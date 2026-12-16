namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class AllowedEquipmentModel
{
    public Guid EquipmentId { get; set; }
    public int MinCount { get; set; }
    public int MaxCount { get; set; }
}