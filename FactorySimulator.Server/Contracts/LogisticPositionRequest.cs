using FactorySimulator.Core.Enum;

namespace FactorySimulator.Server.Contracts;

public class LogisticsPositionsRequest
{
    public Guid NodeId { get; set; }
    public double PositionX { get; set; }
    public double PositionY { get; set; }
    public NodeType NodeType { get; set; }
}