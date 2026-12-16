using FactorySimulator.Core.Entities;

namespace FactorySimulator.Core.Systems;

public class DepositSystem(Corporation corporation)
{
    public bool TryRentDeposit(decimal rentPrice, Deposit deposit)
    {
        if (deposit.IsLeased || deposit.IsOwned) return false;
        return corporation.TrySpend(rentPrice);
    }

    public void RentDeposit(Deposit deposit)
    {
        deposit.IsLeased = true;

        corporation.AddDeposit(deposit);
    }

    public bool TryPurchaseDeposit(decimal purchasePrice, Deposit deposit)
    {
        if (deposit.IsOwned) return false;
        return corporation.TrySpend(purchasePrice);
    }

    public void PurchaseDeposit(Deposit deposit)
    {
        deposit.IsOwned = true;

        if (!corporation.Deposits.Contains(deposit))
        {
            corporation.AddDeposit(deposit);
        }
    }

    public void Extract(decimal amount, Guid id)
    {
        var deposit = corporation.Deposits.FirstOrDefault(d => d.Id == id);
        if (deposit?.RemainingReserves >= amount) deposit.RemainingReserves -= amount;
    }
}