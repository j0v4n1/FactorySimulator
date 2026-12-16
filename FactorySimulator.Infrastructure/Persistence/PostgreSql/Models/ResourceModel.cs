namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class ResourceModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string ImageKey { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal BasePrice { get; set; }
}