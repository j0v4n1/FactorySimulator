import { useState } from "react";
import { NavLink, useParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import { resourceImages } from "../../data/resourcesImages.ts";
import { formatNumber, formatUnits } from "../../utils/common-fn.ts";
import api from "../../utils/api.ts";
import { updateCurrentWarehouseStocks } from "../../store/slices/corporation-slice.ts";
import axios from "axios";
import AlertDismissible from "../../shared/ui/alert-dismissible.tsx";

type WarehouseResponse = {
    amount: number;
    resourceId: string;
    warehouseId: string;
};

export default function MarketPurchase() {
    const { id } = useParams();
    const [amount, setAmount] = useState(0);
    const [warehouse, setWarehouse] = useState<string>("");
    const dispatch = useAppDispatch();
    const [showPowerAlert, setShowPowerAlert] = useState<boolean>(false);
    const [textAndTitlePowerAlert, setTextAndTitlePowerAlert] = useState<{
        text: string;
        title: string;
    }>({ text: "", title: "" });

    const resource = useAppSelector((state) =>
        state.gameSlice.resources.find((r) => r.id === id),
    );

    const { warehouses, balance } = useAppSelector(
        (state) => state.corporationSlice,
    );

    if (!resource) return null;

    const purchaseResource = async () => {
        const res = await api.post<WarehouseResponse>("api/market/purchase", {
            resourceId: id,
            amount,
            warehouseId: warehouse,
        });
        return res.data;
    };

    return (
        <main
            className="page-scroll-common flex-grow-1"
            style={{ minWidth: 0 }}
        >
            <div className="container-fluid px-0 pb-4">
                <h1 className="h3 mb-4">Buy a resource</h1>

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
                            <span className="text-body-secondary">
                                Unit price
                            </span>
                            <span className="fw-semibold fs-5">
                                ${formatNumber(resource.basePrice)}
                            </span>
                        </div>

                        <div className="mb-4">
                            <label htmlFor="warehouse" className="form-label">
                                Destination warehouse
                            </label>

                            <select
                                id="warehouse"
                                className="form-select"
                                value={warehouse}
                                onChange={(e) => setWarehouse(e.target.value)}
                            >
                                <option value="" disabled>
                                    Select a warehouse
                                </option>

                                {warehouses.map((warehouse) => (
                                    <option
                                        key={warehouse.id}
                                        value={warehouse.id}
                                    >
                                        {warehouse.name}
                                    </option>
                                ))}
                            </select>
                            {warehouse && (
                                <div className="bg-body-secondary rounded p-3 mt-3">
                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <div className="text-body-secondary small mb-1">
                                                Total capacity
                                            </div>
                                            <div className="fw-semibold">
                                                {warehouse}
                                            </div>
                                        </div>

                                        <div className="col-md-4">
                                            <div className="text-body-secondary small mb-1">
                                                Used
                                            </div>
                                            <div className="fw-semibold">
                                                6,500 units
                                            </div>
                                        </div>

                                        <div className="col-md-4">
                                            <div className="text-body-secondary small mb-1">
                                                Free
                                            </div>
                                            <div className="fw-semibold text-success-emphasis">
                                                3,500 units
                                            </div>
                                        </div>
                                    </div>

                                    <div className="d-flex justify-content-between small mt-3 mb-2">
                                        <span className="text-body-secondary">
                                            Warehouse usage
                                        </span>
                                        <span>65%</span>
                                    </div>

                                    <div
                                        className="progress"
                                        style={{ height: 6 }}
                                    >
                                        <div
                                            className="progress-bar bg-warning"
                                            style={{ width: "65%" }}
                                        />
                                    </div>

                                    <hr />

                                    <div className="d-flex justify-content-between align-items-center">
                                        <span className="text-body-secondary">
                                            Selected resource in stock
                                        </span>
                                        <span className="fw-semibold">
                                            1,250 units
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mb-4">
                            <label htmlFor="amount" className="form-label">
                                Quantity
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
                                        setAmount(
                                            Math.max(1, Number(e.target.value)),
                                        )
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
                                        onClick={() =>
                                            setAmount(amount + value)
                                        }
                                    >
                                        +{value}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-body-secondary rounded p-3">
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-body-secondary">
                                    Quantity
                                </span>
                                <span>{formatUnits(amount)}</span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-body-secondary">
                                    Unit price
                                </span>
                                <span>
                                    ${formatNumber(resource.basePrice)}
                                </span>
                            </div>

                            <hr />

                            <div className="d-flex justify-content-between align-items-center">
                                <span className="fw-semibold fs-5">Total</span>
                                <span className="fw-bold fs-4 text-success-emphasis">
                                    ${formatNumber(resource.basePrice * amount)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="card-footer d-flex justify-content-end gap-2 p-3">
                        <NavLink
                            to="/market"
                            className="btn btn-outline-secondary"
                        >
                            Cancel
                        </NavLink>

                        <button
                            disabled={warehouse === "" || amount === 0}
                            onClick={() => {
                                purchaseResource()
                                    .then(({ warehouseId, amount }) => {
                                        dispatch(
                                            updateCurrentWarehouseStocks({
                                                warehouseId,
                                                resource,
                                                amount,
                                            }),
                                        );
                                    })
                                    .catch((err) => {
                                        if (
                                            axios.isAxiosError(err) &&
                                            err.response?.data ===
                                                "not_enough_money"
                                        ) {
                                            setShowPowerAlert(true);

                                            setTextAndTitlePowerAlert({
                                                title: "Insufficient funds",
                                                text: `This purchase costs $${formatNumber(amount * resource.basePrice)}. Your balance is $${formatNumber(balance)}.`,
                                            });
                                        }
                                    });
                            }}
                            type="button"
                            className="btn btn-success px-4"
                        >
                            <i className="bi bi-cart-plus me-2" />
                            Buy
                        </button>
                    </div>
                </div>
            </div>
            {showPowerAlert && (
                <AlertDismissible
                    title={textAndTitlePowerAlert.title}
                    text={textAndTitlePowerAlert.text}
                    show={showPowerAlert}
                    setShow={setShowPowerAlert}
                />
            )}
        </main>
    );
}
