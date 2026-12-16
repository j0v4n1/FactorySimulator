namespace FactorySimulator.Core.Entities;

public class GameData(
  List<Construction> constructions,
  List<Deposit> deposits,
  List<Equipment> equipments,
  List<Recipe> recipes,
  List<Resource> resources,
  List<WarehouseType> warehouseTypes)
{
    private readonly List<Construction> _constructions = constructions;
    private readonly List<Deposit> _deposits = deposits;
    private readonly List<Equipment> _equipments = equipments;
    private readonly List<Recipe> _recipes = recipes;
    private readonly List<Resource> _resources = resources;
    private readonly List<WarehouseType> _warehouseTypes = warehouseTypes;
    public IReadOnlyCollection<Recipe> Recipes => _recipes.AsReadOnly();
    public IReadOnlyCollection<Resource> Resources => _resources.AsReadOnly();
    public IReadOnlyCollection<Equipment> Equipments => _equipments.AsReadOnly();
    public IReadOnlyCollection<Construction> Constructions => _constructions.AsReadOnly();
    public IReadOnlyCollection<Deposit> Deposits => _deposits.AsReadOnly();
    public IReadOnlyCollection<WarehouseType> WarehouseTypes => _warehouseTypes.AsReadOnly();
}