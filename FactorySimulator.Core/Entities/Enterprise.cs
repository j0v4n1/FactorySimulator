using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Enterprise
{
    public Enterprise(string name, int equipmentCount, int employees,
      decimal totalConstructionCost, Construction construction, Enterprise? energyStation, bool isConnect,
      ConstructionCategory category, Recipe recipe, Equipment equipment,
      Deposit? deposit, Warehouse? warehouse)
    {
        Id = Guid.NewGuid();
        Name = name;
        EquipmentCount = equipmentCount;
        Employees = employees;
        TotalConstructionCost = totalConstructionCost;
        Construction = construction;
        PowerSupplyStation = energyStation;
        IsConnect = isConnect;
        Category = category;
        Status = EnterpriseStatus.UnderConstruction;
        Recipe = recipe;
        Equipment = equipment;
        Deposit = deposit;
        Warehouse = warehouse;
    }

    public Enterprise(Guid id, string name, int equipmentCount, int employees,
      decimal totalConstructionCost, Construction construction, Enterprise? energyStation, bool isConnect,
      ConstructionCategory category, EnterpriseStatus status, Recipe recipe, Equipment equipment,
      Deposit? deposit, Warehouse? warehouse)
    {
        Id = id;
        Name = name;
        EquipmentCount = equipmentCount;
        Employees = employees;
        TotalConstructionCost = totalConstructionCost;
        Construction = construction;
        PowerSupplyStation = energyStation;
        IsConnect = isConnect;
        Category = category;
        Status = status;
        Recipe = recipe;
        Equipment = equipment;
        Deposit = deposit;
        Warehouse = warehouse;
    }

    public Guid Id { get; private set; }
    public string Name { get; private set; }
    public int EquipmentCount { get; private set; }
    public int Employees { get; private set; }
    public decimal TotalConstructionCost { get; private set; }
    public ConstructionCategory Category { get; private set; }
    public Construction Construction { get; private set; }
    public Enterprise? PowerSupplyStation { get; set; }
    public bool IsConnect { get; set; }
    public EnterpriseStatus Status { get; set; }
    public Recipe Recipe { get; }
    public Equipment Equipment { get; }
    public Deposit? Deposit { get; private set; }
    public Warehouse? Warehouse { get; set; }
    public List<Enterprise> ConnectedEnterprises { get; set; } = [];
    public bool HasAllResourcesForRecipe { get; set; }
    public List<ResourceAmount> RequiredResourcesForRecipe { get; set; } = [];
    public List<Warehouse> WarehouseSource { get; set; } = [];

    public void ChangeStatus(EnterpriseStatus status)
    {
        Status = status;
    }

    public decimal Extract(Deposit deposit, decimal requestedAmount)
    {
        if (Status != EnterpriseStatus.Operational || requestedAmount <= 0)
            return 0;

        deposit.Extract(requestedAmount);

        if (!deposit.IsAvailableExtraction)
        {
            Status = EnterpriseStatus.NoResources;
        }

        return requestedAmount;
    }

    public void CheckRecipeResource()
    {
        var recipeResources = Recipe.Inputs
          .Select(input => (ResourceId: input.Resource.Id, Amount: input.Amount * EquipmentCount))
          .OrderBy(input => input.ResourceId)
          .ThenBy(input => input.Amount);

        var requiredResources = RequiredResourcesForRecipe
          .Select(input => (ResourceId: input.Resource.Id, input.Amount))
          .OrderBy(input => input.ResourceId)
          .ThenBy(input => input.Amount);

        HasAllResourcesForRecipe = recipeResources.SequenceEqual(requiredResources);
    }

    public void AddRequiredResourcesForRecipe(ResourceAmount item)
    {
        RequiredResourcesForRecipe.Add(item);
    }

    public void UpdateSettings(int? equipmentCount, int? employees)
    {
        if (equipmentCount is int newEquipmentCount)
            EquipmentCount = newEquipmentCount;

        if (employees is int newEmployees)
            Employees = newEmployees;
    }
}