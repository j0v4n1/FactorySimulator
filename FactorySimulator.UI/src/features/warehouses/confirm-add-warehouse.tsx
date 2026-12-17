import { capitalizeFirst, formatNumber, formatUnits } from "../../utils/common-fn.ts";
import { WarehouseSize, WarehouseTypeEnum } from "../../types/types.ts";

type confirmAddWarehouseProps = {
  type: WarehouseTypeEnum;
  size: WarehouseSize;
  capacity: number;
  rentPrice: number | null;
  buildPrice: number | null;
};

export default function ConfirmAddWarehouse({
  type,
  size,
  capacity,
  rentPrice,
  buildPrice,
}: confirmAddWarehouseProps) {
  const warehouseTypeLabels: Record<string, string> = {
    rent: "Rented",
    owned: "Owned",
  };
  const warehouseSizeLabels: Record<string, string> = {
    small: "small warehouse",
    medium: "medium warehouse",
    large: "large warehouse",
  };
  return (
    <div>
      <div>Warehouse type: {warehouseTypeLabels[type]}</div>
      <div>Size: {capitalizeFirst(warehouseSizeLabels[size])}</div>
      <div>Capacity: {formatUnits(capacity)}</div>
      {type === WarehouseTypeEnum.Rent ? (
        <div>Rent: ${formatNumber(rentPrice!)}/month</div>
      ) : type === WarehouseTypeEnum.Owned ? (
        <div>Cost: ${formatNumber(buildPrice!)}</div>
      ) : null}
    </div>
  );
}
