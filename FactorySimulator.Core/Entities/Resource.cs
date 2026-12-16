namespace FactorySimulator.Core.Entities;

public class Resource
{
    public Resource(Guid id, string name, string imageKey, string description, decimal basePrice)
    {
        Id = id;
        Name = name;
        ImageKey = imageKey;
        Description = description;
        BasePrice = basePrice;
    }

    public Guid Id { get; set; }
    public string Name { get; set; }
    public string ImageKey { get; private set; }
    public string Description { get; set; }
    public decimal BasePrice { get; set; }
}