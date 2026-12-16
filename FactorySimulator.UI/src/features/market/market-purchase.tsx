import { useState } from "react";
import { NavLink, useParams } from "react-router";
import { useAppSelector } from "../../store/hook.ts";
import { resourceImages } from "../../data/resourcesImages.ts";
import { formatNumber } from "../../utils/common-fn.ts";

export default function MarketPurchase() {
  const { id } = useParams();
  const [amount, setAmount] = useState(1);

  const resource = useAppSelector((state) =>
    state.gameSlice.resources.find((r) => r.id === id),
  );

  const warehouses = useAppSelector(
    (state) => state.corporationSlice.warehouses,
  );

  if (!resource) return null;

  return (
    <main className="page-scroll-common flex-grow-1" style={{ minWidth: 0 }}>
      <div className="container-fluid px-0 pb-4">
        <h1 className="h3 mb-4">Покупка ресурса</h1>

        <div className="card w-100">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="rounded bg-body-secondary p-3">
                <img
                  src={resourceImages[resource.imageKey]}
                  alt={resource.name}
                  width={64}
                  height={64}
                  className="object-fit-contain"
                />
              </div>

              <div>
                <h2 className="h4 mb-2">{resource.name}</h2>
                <div className="text-body-secondary">
                  {resource.description}
                </div>
              </div>
            </div>

            <hr />

            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="text-body-secondary">Цена за единицу</span>
              <span className="fw-semibold fs-5">
                {formatNumber(resource.basePrice)} ₽
              </span>
            </div>

            <div className="mb-4">
              <label htmlFor="warehouse" className="form-label">
                Склад назначения
              </label>

              <select id="warehouse" className="form-select" defaultValue="">
                <option value="" disabled>
                  Выберите склад
                </option>

                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label htmlFor="amount" className="form-label">
                Количество
              </label>

              <div className="input-group">
                <button
                  type="button"
                  className="btn btn-outline-secondary px-4"
                  disabled={amount <= 1}
                  onClick={() => setAmount(amount - 1)}
                >
                  <i className="bi bi-dash-lg" />
                </button>

                <input
                  id="amount"
                  type="number"
                  className="form-control text-center fw-semibold"
                  min={1}
                  value={amount}
                  onChange={(e) =>
                    setAmount(Math.max(1, Number(e.target.value)))
                  }
                />

                <button
                  type="button"
                  className="btn btn-outline-secondary px-4"
                  onClick={() => setAmount(amount + 1)}
                >
                  <i className="bi bi-plus-lg" />
                </button>
              </div>

              <div className="d-flex gap-2 mt-2">
                {[10, 50, 100, 500, 1000].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="btn btn-sm btn-outline-secondary flex-fill"
                    onClick={() => setAmount(amount + value)}
                  >
                    +{value}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-body-secondary rounded p-3">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-body-secondary">Количество</span>
                <span>{formatNumber(amount)} ед.</span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span className="text-body-secondary">Цена за единицу</span>
                <span>{formatNumber(resource.basePrice)} ₽</span>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-semibold fs-5">Итого</span>
                <span className="fw-bold fs-4 text-success-emphasis">
                  {formatNumber(resource.basePrice * amount)} ₽
                </span>
              </div>
            </div>
          </div>

          <div className="card-footer d-flex justify-content-end gap-2 p-3">
            <NavLink to="/market" className="btn btn-outline-secondary">
              Отмена
            </NavLink>

            <button type="button" className="btn btn-success px-4">
              <i className="bi bi-cart-plus me-2" />
              Купить
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
