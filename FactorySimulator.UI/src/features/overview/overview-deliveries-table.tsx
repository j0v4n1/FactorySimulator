import Table from "react-bootstrap/Table";
import OverviewResourceLabel from "./overview-resource-label.tsx";
import { formatUnits } from "../../utils/common-fn.ts";

export type ResourceDeliveries = {
  resource: { name: string; imageKey: string };
  routes: { source: string; target: string; amount: number }[];
};

export default function OverviewDeliveriesTable({
  resources,
}: {
  resources: ResourceDeliveries[];
}) {
  return (
    <Table responsive className="align-middle mb-0">
      <thead>
        <tr>
          <th scope="col">Resource</th>
          <th scope="col">From</th>
          <th scope="col">To</th>
          <th scope="col" className="text-end">
            Delivered
          </th>
        </tr>
      </thead>
      {resources.map(({ resource, routes }) => (
        <tbody key={resource.imageKey}>
          {routes.map(({ source, target, amount }, index) => (
            <tr key={`${source}:${target}`}>
              {index === 0 && (
                <th
                  scope="rowgroup"
                  rowSpan={routes.length}
                  className="fw-normal"
                >
                  <OverviewResourceLabel {...resource} />
                </th>
              )}
              <td>{source}</td>
              <td>{target}</td>
              <td className="text-end text-nowrap">
                {formatUnits(amount)}
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </Table>
  );
}
