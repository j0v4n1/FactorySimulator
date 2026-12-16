using FactorySimulator.Core.Enum;

namespace FactorySimulator.Server.Contracts;

public class LogisticsRoutesRequest
{
    public Guid SourceId { get; set; }
    public NodeType SourceType { get; set; }
    public Guid TargetId { get; set; }
    public NodeType TargetType { get; set; }
    public List<Guid> ResourceIds { get; set; } = [];
}