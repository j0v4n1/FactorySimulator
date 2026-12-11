import { Link } from "react-router";
import OverviewWarehouseCapacity from "./overview-warehouse-capacity.tsx";
import OverviewEnterpriseStatuses from "./overview-enterprise-statuses.tsx";
import OverviewAttention from "./overview-attention.tsx";
import OverviewFinanceChart from "./overview-finance-chart.tsx";
import OverviewResources from "./overview-resources.tsx";
import "./overview-page.css";

const summary = [
  {
    title: "Предприятия",
    value: "4 из 6 работают",
    icon: "bi-buildings",
    to: "/enterprises",
  },
  {
    title: "Склады",
    value: "62% занято",
    icon: "bi-box-seam",
    to: "/warehouses",
  },
  {
    title: "Энергетика",
    value: "18 000 кВт свободно",
    icon: "bi-lightning-charge",
    to: "/energy",
  },
];

export default function OverviewPage() {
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
        <OverviewResources />

        <OverviewAttention />
      </div>
    </main>
  );
}
