using FactorySimulator.Core.Enum;

namespace FactorySimulator.Server.Contracts;

public class BuildWarehouseRequest
{
    public Guid Id { get; set; }
    public Guid? FacilityId { get; set; }

    public Distance Distance { get; set; }
}