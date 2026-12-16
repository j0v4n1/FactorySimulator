namespace FactorySimulator.Server.Contracts;

public sealed class UpdateEnterpriseSettingsRequest
{
    public int? EquipmentCount { get; set; }
    public int? Employees { get; set; }
}