import Card from "react-bootstrap/esm/Card";
import { Badge, Button } from "react-bootstrap";
import {
  warehouseSizeLabels,
  warehouseTypeLabels,
} from "../../variables/variables.ts";
import ProgressBar from "react-bootstrap/esm/ProgressBar";
import { type Warehouse, WarehouseTypeEnum } from "../../types/types.ts";
import { NavLink } from "react-router";

type WarehouseCardProps = {
  warehouse: Warehouse;
};

export default function WarehouseCard({ warehouse }: WarehouseCardProps) {
  return (
    <Card key={warehouse.id} className="mt-3 mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <Card.Title>{warehouse.name}</Card.Title>
          <Badge bg="success">Running</Badge>
        </div>
        <Card.Subtitle as="div" className="mb-3 text-muted">
          {warehouseTypeLabels[warehouse.type]}{" "}
          {warehouseSizeLabels[warehouse.size]}
        </Card.Subtitle>
        <Card.Text as="div" className="w-100">
          <div className="d-flex justify-content-between align-items-center mb-3 mt-3">
            <Card.Subtitle as="div">Storage used</Card.Subtitle>
            <Card.Subtitle as="div">
              {" "}
              {warehouse.items.reduce((acc, el) => {
                return acc + el.amount;
              }, 0)}{" "}
              / {warehouse.capacity.toLocaleString("en-US")} units
            </Card.Subtitle>
          </div>
          <ProgressBar
            now={Math.round(
              (warehouse.items.reduce((acc, el) => {
                return acc + el.amount;
              }, 0) /
                warehouse.capacity) *
                100,
            )}
          />
          <div className="d-flex justify-content-between align-items-center mb-3 mt-3">
            {warehouse.type === WarehouseTypeEnum.Rent ? (
              <>
                <Card.Subtitle as="div">Rent</Card.Subtitle>
                <Card.Subtitle as="div">
                  ${warehouse.rentPrice?.toLocaleString("en-US")}/month
                </Card.Subtitle>
              </>
            ) : null}
          </div>
        </Card.Text>
        <NavLink to={warehouse.id}>
          <Button className="w-100 mb-3" size="lg" variant="primary">
            Details
          </Button>
        </NavLink>
      </Card.Body>
    </Card>
  );
}
