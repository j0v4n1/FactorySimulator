import { Button } from "react-bootstrap";
import { resourceImages } from "../../data/resourcesImages.ts";
import { formatNumber, formatUnits } from "../../utils/common-fn.ts";
import { NavLink } from "react-router";

export type MarketOffer = {
  id: string;
  imageKey: string;
  name: string;
  stock: number;
  price: number;
};

type MarketOfferRowProps = {
  offer: MarketOffer;
  amount: number;
  onAmountChange: (value: number) => void;
};

export default function MarketOfferRow({
  offer,
  amount,
  onAmountChange,
}: MarketOfferRowProps) {
  const sliderId = `market-amount-${offer.id}`;
  const revenue = amount * offer.price;

  return (
    <li className="list-group-item px-3 px-md-4 py-4">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div className="rounded bg-body-secondary p-2">
            <img
              className="object-fit-contain"
              src={resourceImages[offer.imageKey]}
              width={32}
              height={32}
              alt=""
            />
          </div>
          <div>
            <h2 className="h5 mb-1">{offer.name}</h2>
            <div className="small text-body-secondary">
              In stock: {formatUnits(offer.stock)}
            </div>
          </div>
        </div>
        <span className="text-body-secondary text-nowrap">
          <span className="fw-semibold text-body">
            ${formatNumber(offer.price)}
          </span>{" "}
          per unit
        </span>
      </div>

      <div className="d-flex justify-content-between gap-2 mb-2">
        <label
          htmlFor={sliderId}
          className="form-label text-body-secondary mb-0"
        >
          Quantity to sell
          <span className="visually-hidden"> — {offer.name}</span>
        </label>
        <span className="fw-semibold text-nowrap">
          {formatUnits(amount)}
        </span>
      </div>
      <input
        id={sliderId}
        className="form-range"
        type="range"
        min={0}
        max={offer.stock}
        value={amount}
        onChange={(event) => onAmountChange(event.currentTarget.valueAsNumber)}
      />

      <div className="d-flex justify-content-between align-items-center gap-2 mt-2">
        <span className="text-body-secondary">Revenue</span>
        <output
          htmlFor={sliderId}
          className="fw-semibold text-success-emphasis text-nowrap"
        >
          {revenue > 0 ? "+" : ""}
          ${formatNumber(revenue)}
        </output>
      </div>
      <NavLink to={offer.id}>
        <Button className="mt-3">Buy</Button>
      </NavLink>
    </li>
  );
}
