using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Systems;

public class ConstructionSystem(Corporation corporation)
{
    public bool TryBuildFacility(int equipmentCount, int employees,
      decimal constructionCost)
    {
        if (equipmentCount <= 0 || employees <= 0) return false;

        return corporation.TrySpend(constructionCost);
    }

    public Facility BuildFacility(string name, int equipmentCount, int employees,
      decimal constructionCost, ConstructionCategory category, Construction construction, Facility? energyStation,
      bool isConnect,
      Recipe recipe, Equipment equipment,
      Deposit? deposit, Warehouse? warehouse)
    {
        var facilityCount = corporation.Facilities.Count;

        var fullName = $"{name} #{facilityCount + 1}";

        var facility = new Facility(fullName,
          equipmentCount,
          employees,
          constructionCost, construction, energyStation, isConnect, category, recipe, equipment, deposit, warehouse);

        corporation.AddFacility(facility);

        return facility;
    }
}