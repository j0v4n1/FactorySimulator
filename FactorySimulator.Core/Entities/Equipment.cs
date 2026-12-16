namespace FactorySimulator.Core.Entities;

public class Equipment(
  Guid id,
  string name,
  string description,
  int powerConsumption,
  decimal unitCost,
  int productionPerSecond,
  int reducedProductionPerSecond)
{
    public Guid Id { get; set; } = id;
    public string Name { get; set; } = name;
    public string Description { get; set; } = description;
    public int PowerConsumption { get; set; } = powerConsumption;
    public decimal UnitCost { get; set; } = unitCost;
    public int ProductionPerSecond { get; set; } = productionPerSecond;
    public int ReducedProductionPerSecond { get; set; } = reducedProductionPerSecond;
}