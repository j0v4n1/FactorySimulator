import { Button } from "react-bootstrap";
import { resourceImages } from "../../data/resourcesImages.ts";
import {
  axiosErrorHandler,
  formatNumber,
  formatUnits,
} from "../../utils/common-fn.ts";
import { NavLink } from "react-router";
import api from "../../utils/api.ts";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import {
  addAutoSellOrder,
  type AutoSellOrder,
} from "../../store/slices/auto-sell-orders-slice.ts";
import { useState } from "react";
import {
  changeStatusIsLoading,
  openModal,
} from "../../store/slices/ui-slice.ts";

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

type AutoSellOrderRequest = {
  warehouseId: string | null;
  resourceId: string;
  amountPerSecond: number;
};

export default function MarketOfferRow({
  offer,
  amount,
  onAmountChange,
}: MarketOfferRowProps) {
  const sliderId = `market-amount-${offer.id}`;
  const revenue = amount * offer.price;
  const dispatch = useAppDispatch();

  const { warehouses } = useAppSelector((state) => state.corporationSlice);

  const [warehouseId, setWarehouseId] = useState<string>("");
  const warehouse = warehouses.find((w) => w.id === warehouseId);

  const orderRequest: AutoSellOrderRequest = {
    warehouseId: warehouseId || null,
    resourceId: offer.id,
    amountPerSecond: amount,
  };

  const createOrder = async () => {
    try {
      const res = await api.post<AutoSellOrder>(
        "api/market/order",
        orderRequest,
      );
      dispatch(addAutoSellOrder(res.data));
    } catch (error) {
      axiosErrorHandler(
        error,
        "incorrect_id",
        dispatch,
        "The selected warehouse or resource could not be found. Please check your selection and try again.",
        "Invalid warehouse or resource ",
      );
      axiosErrorHandler(
        error,
        "invalid_amount",
        dispatch,
        "The amount must be greater than zero. Please enter a valid quantity and try again.",
        "Invalid amount",
      );
    }
  };

  const resourceInStock = warehouse?.items.find(
    (i) => i.resource.id === offer.id,
  )?.amount;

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
        <span className="fw-semibold text-nowrap">{formatUnits(amount)}</span>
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

      <div className="my-4">
        <label htmlFor="warehouse" className="form-label">
          Source warehouse
        </label>

        <select
          id="warehouse"
          className="form-select"
          value={warehouseId}
          onChange={(e) => setWarehouseId(e.target.value)}
        >
          <option value="" disabled>
            Select a warehouse
          </option>

          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.name}
            </option>
          ))}
        </select>
        {warehouse && (
          <div className="bg-body-secondary rounded p-3 mt-3">
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-body-secondary">Resource in stock</span>
              <span className="fw-semibold">{resourceInStock} units</span>
            </div>
          </div>
        )}
      </div>

      <div className="d-flex justify-content-between align-items-center gap-2 mt-2">
        <span className="text-body-secondary">Revenue</span>
        <output
          htmlFor={sliderId}
          className="fw-semibold text-success-emphasis text-nowrap"
        >
          {revenue > 0 ? "+" : ""}${formatNumber(revenue)}
        </output>
      </div>
      <div className="d-flex justify-content-between mt-3">
        <NavLink to={offer.id}>
          <Button>Buy</Button>
        </NavLink>
        <Button
          disabled={warehouseId === "" || amount === 0 || resourceInStock === 0}
          onClick={() => {
            dispatch(changeStatusIsLoading(true));
            dispatch(
              openModal({
                title: "Create auto-sell order",
                text: `Are you sure you want to sell ${amount} units of ${offer.name} every second from ${warehouse?.name}?`,
                confirmAction: createOrder,
              }),
            );
          }}
        >
          Create an order
        </Button>
      </div>
    </li>
  );
}
