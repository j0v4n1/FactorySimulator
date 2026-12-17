namespace FactorySimulator.Core.Entities;

public class FacilityToWarehouseRoute(
  Guid routeId,
  Facility facility,
  Warehouse warehouse,
  List<Resource> resources)
{
    public Guid RouteId { get; set; } = routeId;
    public Facility Source { get; set; } = facility;
    public Warehouse Target { get; set; } = warehouse;
    public List<Resource> Resources { get; set; } = resources;
}