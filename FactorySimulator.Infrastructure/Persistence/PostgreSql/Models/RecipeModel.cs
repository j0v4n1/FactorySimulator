namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class RecipeModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public List<RecipeResourceModel> Inputs { get; set; } = [];
    public Guid OutputResourceId { get; set; }
}