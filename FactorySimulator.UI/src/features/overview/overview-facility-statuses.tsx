import { Link } from "react-router";
import { useAppSelector } from "../../store/hook";
import { FacilityStatus, statusBadge, statusLabel } from "../../types/types";

export default function OverviewFacilityStatuses() {
  const { facilities } = useAppSelector((state) => state.corporationSlice);

  const countsByStatus = new Map<FacilityStatus, number>();

  for (const { status } of facilities) {
    const count = countsByStatus.get(status) ?? 0;
    countsByStatus.set(status, count + 1);
  }

  const facilityStatuses = Array.from(countsByStatus, ([status, count]) => ({
    label: statusLabel[status],
    count,
    color: `var(--bs-${statusBadge[status]})`,
  }));

  const facilityCount = facilities.length;

  let segmentStart = 0;
  const segments = facilityStatuses.map(({ color, count }) => {
    const start = segmentStart;
    segmentStart += facilityCount > 0 ? (count / facilityCount) * 100 : 0;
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
                  facilityCount > 0
                    ? `conic-gradient(${segments.join(", ")})`
                    : "var(--bs-secondary-bg)",
              }}
              aria-hidden="true"
            >
              <div className="overview-status-chart-center">
                <span className="fs-2 fw-semibold lh-1">{facilityCount}</span>
                <span className="small text-body-secondary">{facilityCount === 1 ? "facility" : "facilities"}</span>
              </div>
            </div>
            <ul className="list-unstyled d-grid gap-2 mb-0 flex-grow-1">
              {facilityStatuses.map(({ label, count, color }) => (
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
            to="/facilities"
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
