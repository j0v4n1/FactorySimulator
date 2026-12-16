using FactorySimulator.Core.Enum;

namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class ConstructionModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ConstructionCategory Category { get; set; }
    public decimal Cost { get; set; }
    public string ImageKey { get; set; } = string.Empty;
    public AllowedEquipmentModel AllowedEquipment { get; set; } = new();
    public int MinEmployees { get; set; }
    public int MaxEmployees { get; set; }
    public List<Guid> AllowedRecipeIds { get; set; } = [];
}