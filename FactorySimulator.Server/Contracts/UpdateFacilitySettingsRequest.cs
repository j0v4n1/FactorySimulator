namespace FactorySimulator.Server.Contracts;

public sealed class UpdateFacilitySettingsRequest
{
    public int? EquipmentCount { get; set; }
    public int? Employees { get; set; }
}