import { Link } from "react-router";
import ProgressBar from "react-bootstrap/ProgressBar";
import OverviewFinanceChart from "./overview-finance-chart.tsx";
import "./overview-page.css";

const summary = [
  { title: "Предприятия", value: "4 из 6 работают", icon: "bi-buildings", to: "/enterprises" },
  { title: "Склады", value: "62% занято", icon: "bi-box-seam", to: "/warehouses" },
  { title: "Энергетика", value: "18 000 кВт свободно", icon: "bi-lightning-charge", to: "/energy" },
];

const warehouses = [
  { name: "Центральный", used: 92, variant: "warning" },
  { name: "Производственный", used: 63, variant: "info" },
  { name: "Северный", used: 31, variant: "info" },
];

const enterpriseStatuses = [
  { label: "Работают", count: 4, color: "var(--bs-success)" },
  { label: "Ожидают подключения", count: 1, color: "var(--bs-warning)" },
  { label: "Нет ресурсов", count: 1, color: "var(--bs-danger)" },
];

const attention = [
  { name: "Рудодобывающее предприятие №4", status: "Нет ресурсов", badge: "text-bg-danger" },
  { name: "Водозаборная станция №3", status: "Ожидает подключения", badge: "text-bg-warning" },
];

export default function OverviewPage() {
  const enterpriseCount = enterpriseStatuses.reduce(
    (total, status) => total + status.count,
    0,
  );

  let segmentStart = 0;
  const segments = enterpriseStatuses.map(({ color, count }) => {
    const start = segmentStart;
    segmentStart += enterpriseCount > 0 ? (count / enterpriseCount) * 100 : 0;
    return `${color} ${start}% ${segmentStart}%`;
  });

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
          <section className="col-12 col-lg-7" aria-labelledby="overview-warehouses">
            <div className="card h-100">
              <div className="card-body d-flex flex-column gap-4">
                <h2 className="h5 mb-0" id="overview-warehouses">
                  Заполненность складов
                </h2>
                {warehouses.map(({ name, used, variant }) => (
                  <div key={name}>
                    <div className="d-flex justify-content-between gap-2 mb-2">
                      <span>{name}</span>
                      <span className="fw-semibold">{used}%</span>
                    </div>
                    <ProgressBar now={used} variant={variant} aria-label={name} />
                  </div>
                ))}
                <Link to="/warehouses" className="mt-auto align-self-start text-decoration-none">
                  Все склады <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section className="col-12 col-lg-5" aria-labelledby="overview-statuses">
            <div className="card h-100">
              <div className="card-body d-flex flex-column gap-4">
                <h2 className="h5 mb-0" id="overview-statuses">Статусы предприятий</h2>
                <div className="d-flex flex-wrap justify-content-center align-items-center gap-4 my-auto">
                  <div
                    className="overview-status-chart"
                    style={{
                      background: enterpriseCount > 0
                        ? `conic-gradient(${segments.join(", ")})`
                        : "var(--bs-secondary-bg)",
                    }}
                    aria-hidden="true"
                  >
                    <div className="overview-status-chart-center">
                      <span className="fs-2 fw-semibold lh-1">{enterpriseCount}</span>
                      <span className="small text-body-secondary">предприятий</span>
                    </div>
                  </div>
                  <ul className="list-unstyled d-grid gap-2 mb-0 flex-grow-1">
                    {enterpriseStatuses.map(({ label, count, color }) => (
                      <li className="d-flex align-items-center gap-2" key={label}>
                        <span
                          className="overview-status-dot"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span className="flex-grow-1">{label}</span>
                        <span className="fw-semibold">{count}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to="/enterprises" className="align-self-start text-decoration-none">
                  Все предприятия <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>

        <OverviewFinanceChart />

        <section className="card" aria-labelledby="overview-attention">
          <div className="card-body">
            <h2 className="h5 mb-3" id="overview-attention">Требуют внимания</h2>
            <ul className="list-group list-group-flush">
              {attention.map(({ name, status, badge }) => (
                <li
                  className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-0"
                  key={name}
                >
                  <span>{name}</span>
                  <span className={`badge ${badge}`}>{status}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
