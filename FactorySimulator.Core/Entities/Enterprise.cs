using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Enterprise
{
  public Enterprise(string name, int equipmentCount, int employees,
    decimal totalConstructionCost, Construction construction, Enterprise? energyStation, bool isConnect,
    ConstructionCategory category, Recipe recipe, Equipment equipment,
    Deposit? deposit, Warehouse? warehouse, List<Enterprise>? connectedEnterprises)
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
    ConnectedEnterprises = connectedEnterprises;
  }

  public Enterprise(Guid id, string name, int equipmentCount, int employees,
    decimal totalConstructionCost, Construction construction, Enterprise? energyStation, bool isConnect,
    ConstructionCategory category, EnterpriseStatus status, Recipe recipe, Equipment equipment,
    Deposit? deposit, Warehouse? warehouse, List<Enterprise>? connectedEnterprises)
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
    ConnectedEnterprises = connectedEnterprises;
  }

  public Guid Id { get; private set; }
  public string Name { get; private set; }
  public int EquipmentCount { get; }
  public int Employees { get; private set; }
  public decimal TotalConstructionCost { get; private set; }
  public ConstructionCategory Category { get; private set; }
  public Construction Construction { get; private set; }
  public Enterprise? PowerSupplyStation { get; set; }
  public bool IsConnect { get; set; }
  public EnterpriseStatus Status { get; set; }
  public Recipe Recipe { get; private set; }
  public Equipment Equipment { get; }
  public Deposit? Deposit { get; private set; }
  public Warehouse? Warehouse { get; set; }
  public List<Enterprise>? ConnectedEnterprises { get; set; }

  public void ChangeStatus(EnterpriseStatus status)
  {
    Status = status;
  }

  public int Extract(Deposit deposit, int requestedAmount)
  {
    if (Status != EnterpriseStatus.Operational || requestedAmount <= 0)
      return 0;

    var amount = (int)Math.Min(requestedAmount, deposit.RemainingReserves);
    deposit.Extract(amount);

    return amount;
  }
}