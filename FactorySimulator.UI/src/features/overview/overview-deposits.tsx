import { Link } from "react-router";
import Table from "react-bootstrap/Table";
import { formatNumber } from "../../utils/common-fn.ts";
import OverviewResourceLabel from "./overview-resource-label.tsx";
import { useAppSelector } from "../../store/hook.ts";

export default function OverviewDeposits() {
  const { deposits } = useAppSelector((state) => state.gameSlice);
  const { enterprises } = useAppSelector((state) => state.corporationSlice);

  return (
    <section className="card mb-3" aria-labelledby="overview-deposits">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0" id="overview-deposits">
            Месторождения
          </h2>
          <Link to="/deposits" className="text-decoration-none">
            Все месторождения
          </Link>
        </div>
        <Table responsive className="align-middle mb-0">
          <thead>
            <tr>
              <th scope="col">Месторождение</th>
              <th scope="col">Ресурс</th>
              <th scope="col" className="text-end">
                Добыча в сек.
              </th>
              <th scope="col" className="text-end">
                Остаток / всего
              </th>
            </tr>
          </thead>
          <tbody>
            {deposits.map((deposit) => {
              const totalExtractionPerSec = enterprises
                .filter((e) => e.depositId === deposit.id)
                .reduce((acc, el) => {
                  return (
                    acc + el.equipmentCount * el.equipment.productionPerSecond
                  );
                }, 0);
              return (
                <tr key={deposit.id}>
                  <th scope="row" className="fw-normal">
                    {deposit.name}
                  </th>
                  <td>
                    <OverviewResourceLabel {...deposit.resource} />
                  </td>
                  <td className="text-end text-nowrap">
                    {formatNumber(totalExtractionPerSec)} ед.
                  </td>
                  <td className="text-end text-nowrap">
                    {formatNumber(deposit.remainingReserves)} /{" "}
                    {formatNumber(deposit.totalReserves)} ед.
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>
    </section>
  );
}
