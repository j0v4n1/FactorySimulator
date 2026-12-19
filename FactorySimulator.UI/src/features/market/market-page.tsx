import { useState } from "react";
import { useAppSelector } from "../../store/hook.ts";
import MarketOfferRow from "./market-offer.tsx";

export default function MarketPage() {
  const { resources } = useAppSelector((state) => state.gameSlice);
  const { warehouses } = useAppSelector((state) => state.corporationSlice);
  const [draftAmounts, setDraftAmounts] = useState<Record<string, number>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");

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

  const filteredOffers = offers.filter((offer) => {
    if (offer.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return offer;
    }
  });

  return (
    <main className="page-scroll-common flex-grow-1" style={{ minWidth: 0 }}>
      <div className="container-fluid px-0 pb-4">
        <header>
          <h1 className="h3 mb-2">Market</h1>
          <p className="text-body-secondary mb-0">
            Sell resources from your warehouses.
          </p>
        </header>

        <div className="form-floating w-100 my-4">
          <input
            value={searchQuery}
            type="text"
            className="form-control"
            id="floatingInput"
            placeholder=" "
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
          />
          <label htmlFor="floatingInput">Search resource…</label>
        </div>

        <div className="card">
          <ul className="list-group list-group-flush">
            {filteredOffers.map((offer) => (
              <MarketOfferRow
                key={offer.id}
                offer={offer}
                amount={Math.min(draftAmounts[offer.id] ?? 0, offer.stock)}
                onAmountChange={(value) =>
                  setDraftAmounts((current) => ({
                    ...current,
                    [offer.id]: value,
                  }))
                }
              />
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
