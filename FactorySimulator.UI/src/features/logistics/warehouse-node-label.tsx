import { resourceImages } from "../../data/resourcesImages.ts";
import { useAppSelector } from "../../store/hook.ts";
import { formatNumber } from "../../utils/common-fn.ts";

export default function WarehouseNodeLabel({
  warehouseId,
}: {
  warehouseId: string;
}) {
  const warehouse = useAppSelector((state) =>
    state.corporationSlice.warehouses.find((item) => item.id === warehouseId),
  );

  if (!warehouse) return null;

  return (
    <div>
      <div className="fw-semibold">{warehouse.name}</div>
      {warehouse.items.length > 0 && (
        <ul
          className="list-unstyled d-flex flex-column mt-1 mb-0 text-start"
          style={{ fontSize: 7, lineHeight: 1.25, gap: 2 }}
        >
          {warehouse.items.map(({ resource, amount }) => {
            const image = resourceImages[resource.imageKey];
            return (
              <li key={resource.id} className="d-flex align-items-center gap-1">
                {image ? (
                  <img
                    src={image}
                    alt=""
                    width={14}
                    height={14}
                    draggable={false}
                    className="flex-shrink-0 object-fit-contain"
                  />
                ) : (
                  <span className="flex-shrink-0" style={{ width: 14 }} />
                )}
                <span className="text-truncate" title={resource.name}>
                  {resource.name}
                </span>
                <span
                  className="ms-auto text-nowrap"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {formatNumber(amount)} ед.
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
