using FactorySimulator.Core.Entities;

namespace FactorySimulator.Core.Systems;

public class EnergySystem(Enterprise enterprise)
{
    public bool CanConnectToEnergyStation(Enterprise energyStation)
    {
        return false;
    }
}