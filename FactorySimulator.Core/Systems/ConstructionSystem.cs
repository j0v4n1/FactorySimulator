using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class ConstructionSystem(Corporation corporation)
{
    public bool TryBuildEnterprise(int equipmentCount, int employees,
      decimal constructionCost)
    {
        if (equipmentCount <= 0 || employees <= 0) return false;

        return corporation.TrySpend(constructionCost);
    }

    public Enterprise BuildEnterprise(string name, int equipmentCount, int employees,
      decimal constructionCost, ConstructionCategory category, Construction construction, Enterprise? energyStation,
      bool isConnect,
      Recipe recipe, Equipment equipment,
      Deposit? deposit, Warehouse? warehouse)
    {
        var enterpriseCount = corporation.Enterprises.Count;

        var fullName = $"{name} №{enterpriseCount + 1}";

        var enterprise = new Enterprise(fullName,
          equipmentCount,
          employees,
          constructionCost, construction, energyStation, isConnect, category, recipe, equipment, deposit, warehouse);

        corporation.AddEnterprise(enterprise);

        return enterprise;
    }
}