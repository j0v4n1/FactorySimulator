using FactorySimulator.Core.Enum;

namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class LogisticsRouteModel
{
    public Guid Id { get; set; }
    public Guid SourceId { get; set; }
    public NodeType SourceType { get; set; }
    public Guid TargetId { get; set; }
    public NodeType TargetType { get; set; }
    public List<Guid> ResourceIds { get; set; } = [];
}