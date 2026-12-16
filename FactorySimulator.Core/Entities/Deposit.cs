using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class Deposit
{
    public Deposit(Guid id, string name, string description, Resource resource, long totalReserves,
      decimal remainingReserves, Distance distance, decimal rentPrice, decimal purchasePrice, bool isOwned,
      bool isLeased, Enterprise? enterprise)
    {
        Id = id;
        Name = name;
        Description = description;
        Resource = resource;
        TotalReserves = totalReserves;
        RemainingReserves = remainingReserves;
        Distance = distance;
        RentPrice = rentPrice;
        PurchasePrice = purchasePrice;
        IsOwned = isOwned;
        IsLeased = isLeased;
        Enterprise = enterprise;
    }

    public Guid Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public Resource Resource { get; set; }
    public long TotalReserves { get; set; }
    public decimal RemainingReserves { get; set; }
    public Distance Distance { get; set; }
    public decimal RentPrice { get; set; }
    public decimal PurchasePrice { get; set; }
    public bool IsOwned { get; set; }
    public bool IsLeased { get; set; }
    public Enterprise? Enterprise { get; set; }
    public bool IsAvailableExtraction => RemainingReserves > 0;

    public void Extract(decimal amount)
    {
        if (RemainingReserves >= amount && RemainingReserves != 0)
        {
            RemainingReserves -= amount;

            return;
        }

        RemainingReserves = 0;
    }

    public decimal GetExtractableAmount(decimal requestedAmount)
    {
        return Math.Min(requestedAmount, RemainingReserves);
    }

}