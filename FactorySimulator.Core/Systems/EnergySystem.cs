using FactorySimulator.Core.Entities;

namespace FactorySimulator.Core.Systems;

public class EnergySystem(Facility facility)
{
    public bool CanConnectToEnergyStation(Facility energyStation)
    {
        return false;
    }
}