import { useState } from "react";
import { useAppSelector } from "../../store/hook.ts";
import MarketOfferRow from "./market-offer.tsx";

export default function MarketPage() {
  const { resources } = useAppSelector((state) => state.gameSlice);

  const { warehouses } = useAppSelector((state) => state.corporationSlice);

  const [savedAmounts, setSavedAmounts] = useState<Record<string, number>>({});
  const [draftAmounts, setDraftAmounts] = useState<Record<string, number>>({});

  const offers = resources.map(({ id, imageKey, name, basePrice }) => {
    let stock = 0;
    warehouses.forEach((w) => {
      w.items.forEach((i) => {
        if (i.resource.id === id) {
          stock += i.amount;
        }
      });
    });
    return {
      id,
      imageKey,
      name,
      stock,
      price: basePrice,
    };
  });

  const selections = offers.map((offer) => {
    const savedAmount = Math.min(savedAmounts[offer.id] ?? 0, offer.stock);
    const amount = Math.min(draftAmounts[offer.id] ?? savedAmount, offer.stock);
    return { offer, amount, savedAmount };
  });
  const hasChanges = selections.some(
    ({ amount, savedAmount }) => amount !== savedAmount,
  );

  function saveAmounts() {
    setSavedAmounts(
      Object.fromEntries(
        selections.map(({ offer, amount }) => [offer.id, amount]),
      ),
    );
    setDraftAmounts({});
  }

  return (
    <main className="page-scroll-common flex-grow-1" style={{ minWidth: 0 }}>
      <div className="container-fluid px-0 pb-4">
        <header className="mb-4">
          <h1 className="h3 mb-2">Market</h1>
          <p className="text-body-secondary mb-0">
            Sell resources from your warehouses.
          </p>
        </header>

        <div className="card">
          <ul className="list-group list-group-flush">
            {selections.map(({ offer, amount }) => (
              <MarketOfferRow
                key={offer.id}
                offer={offer}
                amount={amount}
                onAmountChange={(value) =>
                  setDraftAmounts((current) => ({
                    ...current,
                    [offer.id]: value,
                  }))
                }
              />
            ))}
          </ul>
          <div className="card-footer d-flex flex-wrap justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={!hasChanges}
              onClick={() => setDraftAmounts({})}
            >
              Reset
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!hasChanges}
              onClick={saveAmounts}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
