namespace FactorySimulator.Core.Entities;

public class EnterpriseToWarehouseRoute(
  Guid routeId,
  Enterprise enterprise,
  Warehouse warehouse,
  List<Resource> resources)
{
  public Guid RouteId { get; set; } = routeId;
  public Enterprise Source { get; set; } = enterprise;
  public Warehouse Target { get; set; } = warehouse;
  public List<Resource> Resources { get; set; } = resources;
  public double FractionalRemainder { get; set; } = 0;
}