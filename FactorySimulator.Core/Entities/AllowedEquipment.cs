namespace FactorySimulator.Core.Entities;

public class AllowedEquipment(int maxCount, int minCount, Equipment equipment)
{
    public int MaxCount { get; set; } = maxCount;
    public int MinCount { get; set; } = minCount;
    public Equipment Equipment { get; set; } = equipment;
}