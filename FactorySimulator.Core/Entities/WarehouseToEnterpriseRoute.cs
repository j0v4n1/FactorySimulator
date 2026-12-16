namespace FactorySimulator.Core.Entities;

public class WarehouseToEnterpriseRoute(
  Guid routeId,
  Warehouse warehouse,
  Enterprise enterprise,
  List<Resource> resources)
{
    public Guid RouteId { get; set; } = routeId;
    public Warehouse Source { get; set; } = warehouse;
    public Enterprise Target { get; set; } = enterprise;
    public List<Resource> Resources { get; set; } = resources;
}