import { Link } from "react-router";
import ProgressBar from "react-bootstrap/ProgressBar";
import { useAppSelector } from "../../store/hook.ts";

export default function OverviewWarehouseCapacity() {
  const warehouses = useAppSelector((state) => state.corporationSlice.warehouses);

  return (
    <section
      className="col-12 col-lg-7"
      aria-labelledby="overview-warehouses"
    >
      <div className="card h-100">
        <div className="card-body d-flex flex-column gap-4">
          <h2 className="h5 mb-0" id="overview-warehouses">
            Заполненность складов
          </h2>
          {warehouses.map((warehouse) => {
            const used = warehouse.items.reduce((acc, el) => {
              return acc + el.amount;
            }, 0);

            const percent = (used / warehouse.capacity) * 100;

            return (
              <div key={warehouse.id}>
                <div className="d-flex justify-content-between gap-2 mb-2">
                  <span>{warehouse.name}</span>
                  <span className="fw-semibold">{Math.trunc(percent) }%</span>
                </div>
                <ProgressBar
                  now={used}
                  max={warehouse.capacity}
                  variant={
                    Math.trunc(percent) <= 50
                      ? "success"
                      : Math.trunc(percent)  <= 80
                        ? "warning"
                        : "danger"
                  }
                  aria-label={warehouse.name}
                />
              </div>
            );
          })}
          <Link
            to="/warehouses"
            className="mt-auto align-self-start text-decoration-none"
          >
            Все склады{" "}
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
