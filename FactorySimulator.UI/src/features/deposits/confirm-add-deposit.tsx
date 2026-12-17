import { formatNumber, formatUnits } from "../../utils/common-fn.ts";

type ConfirmAddDepositProps = {
  resourceType: string;
  totalReserves: number;
  rentPrice: number;
  purchasePrice: number;
  type: "rent" | "purchase";
};
export default function ConfirmAddDeposit({
  resourceType,
  totalReserves,
  rentPrice,
  purchasePrice,
  type,
}: ConfirmAddDepositProps) {
  return (
    <div>
      <div>Resource type: {resourceType}</div>
      <div>Total reserves: {formatUnits(totalReserves)}</div>
      {type === "rent" ? (
        <div>Rent: ${formatNumber(rentPrice!)}/month</div>
      ) : type === "purchase" ? (
        <div>Purchase price: ${formatNumber(purchasePrice)}</div>
      ) : null}
    </div>
  );
}
