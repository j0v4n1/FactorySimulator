using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Construction(
  Guid id,
  string name,
  string description,
  ConstructionCategory category,
  decimal cost,
  string imageKey,
  int minEmployees,
  int maxEmployees,
  List<Recipe> allowedRecipes,
  AllowedEquipment allowedEquipment)
{
    public Guid Id { get; private set; } = id;
    public string Name { get; private set; } = name;
    public string Description { get; private set; } = description;
    public ConstructionCategory Category { get; private set; } = category;
    public decimal Cost { get; private set; } = cost;
    public string ImageKey { get; private set; } = imageKey;
    public int MinEmployees { get; private set; } = minEmployees;
    public int MaxEmployees { get; private set; } = maxEmployees;
    public List<Recipe> AllowedRecipes { get; private set; } = allowedRecipes;
    public AllowedEquipment AllowedEquipment { get; private set; } = allowedEquipment;
}