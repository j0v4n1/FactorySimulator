import { Link } from "react-router";
import { useAppSelector } from "../../store/hook";
import { EnterpriseStatus, statusBadge, statusLabel } from "../../types/types";

export default function OverviewEnterpriseStatuses() {
  const { enterprises } = useAppSelector((state) => state.corporationSlice);

  const countsByStatus = new Map<EnterpriseStatus, number>();

  for (const { status } of enterprises) {
    const count = countsByStatus.get(status) ?? 0;
    countsByStatus.set(status, count + 1);
  }

  const enterpriseStatuses = Array.from(countsByStatus, ([status, count]) => ({
    label: statusLabel[status],
    count,
    color: `var(--bs-${statusBadge[status]})`,
  }));

  const enterpriseCount = enterprises.length;

  let segmentStart = 0;
  const segments = enterpriseStatuses.map(({ color, count }) => {
    const start = segmentStart;
    segmentStart += enterpriseCount > 0 ? (count / enterpriseCount) * 100 : 0;
    return `${color} ${start}% ${segmentStart}%`;
  });

  return (
    <section className="col-12 col-lg-5" aria-labelledby="overview-statuses">
      <div className="card h-100">
        <div className="card-body d-flex flex-column gap-4">
          <h2 className="h5 mb-0" id="overview-statuses">
            Facility status
          </h2>
          <div className="d-flex flex-wrap justify-content-center align-items-center gap-4 my-auto">
            <div
              className="overview-status-chart"
              style={{
                background:
                  enterpriseCount > 0
                    ? `conic-gradient(${segments.join(", ")})`
                    : "var(--bs-secondary-bg)",
              }}
              aria-hidden="true"
            >
              <div className="overview-status-chart-center">
                <span className="fs-2 fw-semibold lh-1">{enterpriseCount}</span>
                <span className="small text-body-secondary">{enterpriseCount === 1 ? "facility" : "facilities"}</span>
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
          <Link
            to="/enterprises"
            className="align-self-start text-decoration-none"
          >
            All facilities{" "}
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
