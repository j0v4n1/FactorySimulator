import { Link } from "react-router";
import OverviewWarehouseCapacity from "./overview-warehouse-capacity.tsx";
import OverviewEnterpriseStatuses from "./overview-enterprise-statuses.tsx";
import OverviewAttention from "./overview-attention.tsx";
import OverviewFinanceChart from "./overview-finance-chart.tsx";
import OverviewDeposits from "./overview-deposits.tsx";
import OverviewResources from "./overview-resources.tsx";
import "./overview-page.css";
import { useAppSelector } from "../../store/hook.ts";
import { EnterpriseStatus } from "../../types/types.ts";
import { formatNumber } from "../../utils/common-fn.ts";

export default function OverviewPage() {
  const { enterprises, warehouses, energyStations } = useAppSelector(
    (state) => state.corporationSlice,
  );

  const totalCapacity = warehouses.reduce((acc, el) => {
    return acc + el.capacity;
  }, 0);

  let totalOccupancy = 0;

  warehouses.forEach((warehouse) => {
    const occupied = warehouse.items.reduce((acc, el) => {
      return acc + el.amount;
    }, 0);

    totalOccupancy += occupied;
  });

  const percent =
    totalCapacity === 0
      ? 0
      : Math.round((totalOccupancy / totalCapacity) * 100);

  const totalPower = energyStations
    .filter((el) => el.status === EnterpriseStatus.Operational)
    .reduce((acc, el) => {
      return acc + el.equipmentCount * el.equipment.productionPerSecond * 1000;
    }, 0);

  const totalPowerConsumption = enterprises
    .filter((el) => el.isConnect)
    .reduce((acc, i) => {
      return acc + i.equipmentCount * i.equipment.powerConsumption;
    }, 0);

  const summary = [
    {
      title: "Предприятия",
      value: `${enterprises.reduce((acc, el) => {
        if (el.status === EnterpriseStatus.Operational) {
          return acc + 1;
        }
        return acc;
      }, 0)} из ${enterprises.length} работают`,
      icon: "bi-buildings",
      to: "/enterprises",
    },
    {
      title: "Склады",
      value: `${percent}% занято`,
      icon: "bi-box-seam",
      to: "/warehouses",
    },
    {
      title: "Энергетика",
      value: `${formatNumber(totalPower - totalPowerConsumption)} кВт свободно`,
      icon: "bi-lightning-charge",
      to: "/energy",
    },
  ];

  return (
    <main className="overview-page page-scroll-common">
      <div className="container-fluid px-0 py-4">
        <h1 className="h3 mb-4">Обзор корпорации</h1>

        <div className="row g-3 mb-3">
          {summary.map(({ title, value, icon, to }) => (
            <div className="col-12 col-md-4" key={to}>
              <div className="card h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <span className="overview-icon" aria-hidden="true">
                    <i className={`bi ${icon}`} />
                  </span>
                  <div>
                    <Link
                      to={to}
                      className="stretched-link text-body-secondary text-decoration-none small"
                    >
                      {title}
                    </Link>
                    <div className="fs-5 fw-semibold mt-1">{value}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-3 mb-3">
          <OverviewWarehouseCapacity />
          <OverviewEnterpriseStatuses />
        </div>
        <OverviewFinanceChart />
        <OverviewDeposits />
        <OverviewResources />
        <OverviewAttention />
      </div>
    </main>
  );
}
