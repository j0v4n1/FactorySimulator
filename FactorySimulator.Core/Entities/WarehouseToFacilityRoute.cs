namespace FactorySimulator.Core.Entities;

public class WarehouseToFacilityRoute(
  Guid routeId,
  Warehouse warehouse,
  Facility facility,
  List<Resource> resources)
{
    public Guid RouteId { get; set; } = routeId;
    public Warehouse Source { get; set; } = warehouse;
    public Facility Target { get; set; } = facility;
    public List<Resource> Resources { get; set; } = resources;
}