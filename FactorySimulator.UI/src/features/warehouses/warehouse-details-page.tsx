import Card from "react-bootstrap/Card";
import { useParams } from "react-router";
import { useAppSelector } from "../../store/hook.ts";
import { Badge, Button, Table } from "react-bootstrap";
import { type Distance, WarehouseTypeEnum } from "../../types/types.ts";
import { formatNumber, formatUnits } from "../../utils/common-fn.ts";
import { resourceImages } from "../../data/resourcesImages.ts";

export default function WarehouseDetailsPage() {
  const { id } = useParams();
  const { warehouses } = useAppSelector((state) => state.corporationSlice);
  const warehouse = warehouses.find((w) => w.id === id);

  if (warehouse === undefined) {
    return <h1>Warehouse not found</h1>;
  }
  const totalOccupied = warehouse?.items.reduce((acc, el) => {
    return acc + el.amount;
  }, 0);

  const DISTANCE_LABELS: Record<Distance, string> = {
    0: "Near",
    1: "Medium",
    2: "Far",
  };

  function getWarehouseDistanceText(distance: Distance): string {
    return `Distance from facility: ${DISTANCE_LABELS[distance]}`;
  }

  const resources = warehouse.items.map((item, index) => {
    const { incoming, outgoing } = item;
    const change =
      incoming === undefined || outgoing === undefined
        ? null
        : Number((incoming - outgoing).toFixed(6));
    return (
      <tr key={item.resource.id}>
        <td>{index + 1}</td>
        <td>
          {" "}
          <div className="d-flex align-items-center gap-2">
            <img
              src={resourceImages[item.resource.imageKey]}
              alt={item.resource.name}
              width={24}
              height={24}
              className="flex-shrink-0 object-fit-contain"
            />
            <span>{item.resource.name}</span>
          </div>
        </td>
        <td>{item.amount}</td>
        <td>{incoming === undefined ? "—" : formatNumber(incoming)}</td>
        <td>{outgoing === undefined ? "—" : formatNumber(outgoing)}</td>
        <td>
          {change === null ? (
            "—"
          ) : (
            <>
              <i
                aria-hidden="true"
                className={`bi bi-circle-fill me-2 ${
                  change > 0
                    ? "text-success"
                    : change < 0
                      ? "text-danger"
                      : "text-secondary"
                }`}
              />
              {change === 0
                ? "No change"
                : (change > 0 ? "+" : "") + formatNumber(change)}
            </>
          )}
        </td>
      </tr>
    );
  });
  return (
    warehouse && (
      <Card className="w-100">
        <Card.Header className="d-flex justify-content-between">
          <div>Warehouse {warehouse.name.match(/#\d+$/)?.[0]}</div>
          <Badge bg="success">Running</Badge>
        </Card.Header>
        <Card.Body>
          <Card.Title>{warehouse.name.replace(/\s*#\d+$/, "")}</Card.Title>
          <div>{getWarehouseDistanceText(warehouse.distance)}</div>
          <Card.Text as="div">
            <div className="w-100 d-flex justify-content-between mb-1 mt-3">
              <span>Capacity</span> <span>Used</span>
            </div>
            <div className="w-100 d-flex justify-content-between mb-3 fs-4">
              <span>{formatUnits(warehouse.capacity)}</span>{" "}
              <span>{totalOccupied}</span>
            </div>
            <div className="w-100 d-flex justify-content-between mb-1 mt-3">
              <span>Free</span> <span>Upkeep</span>
            </div>
            {warehouse.type === WarehouseTypeEnum.Rent ? (
              <div className="w-100 d-flex justify-content-between mb-3 fs-4">
                <span>{formatUnits(warehouse.capacity - totalOccupied)}</span>{" "}
                <span>${formatNumber(warehouse.rentPrice)}/month</span>
              </div>
            ) : null}
            <div></div>
          </Card.Text>
          <Card.Text as="div" className="mt-5">
            <Card.Title>Resource reserves</Card.Title>
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Resource</th>
                  <th>Quantity</th>
                  <th>Incoming/s</th>
                  <th>Outgoing/s</th>
                  <th>Net change/s</th>
                </tr>
              </thead>
              <tbody>{resources}</tbody>
            </Table>
          </Card.Text>
          <Button
            type="button"
            variant="outline-danger"
            className="d-block ms-auto"
          >
            Delete
          </Button>
        </Card.Body>
      </Card>
    )
  );
}
