using FactorySimulator.Core.Enum;

namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class LogisticsNodePositionModel
{
    public Guid NodeId { get; set; }
    public NodeType NodeType { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
}