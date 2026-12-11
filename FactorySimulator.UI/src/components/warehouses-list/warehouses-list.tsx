import { useAppSelector } from "../../store/hook.ts";

import WarehouseCard from "../warehouse-card/warehouse-card.tsx";

export default function WarehousesList() {
  const warehouses = useAppSelector(
    (state) => state.corporationSlice.warehouses,
  );
  const warehousesList = warehouses
    .toSorted((a, b) => {
      return a.name.localeCompare(b.name, "ru", { numeric: true });
    })
    .map((warehouse) => {
      return <WarehouseCard key={warehouse.id} warehouse={warehouse} />;
    });

  return (
    <div className="warehouse__warehouse-list mt-3 mb-3">
      <h2>Мои склады</h2>
      {warehousesList}
    </div>
  );
}
