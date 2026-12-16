namespace FactorySimulator.Core.Entities;

public class ResourceAmount
{
    public ResourceAmount(Resource resource, decimal amount)
    {
        Resource = resource;
        Amount = amount;
    }

    public Resource Resource { get; set; }
    public decimal Amount { get; set; }
}