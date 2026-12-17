import "./warehouses-layout.css";
import { Badge, Button } from "react-bootstrap";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { NavLink, Outlet, useLocation } from "react-router";
import { useAppSelector } from "../../store/hook.ts";
import { convertNumToLocale } from "../../utils/common-fn.ts";
import { WarehouseTypeEnum } from "../../types/types.ts";

export default function WarehousesLayout() {
  const location = useLocation();
  const isAddPage = location.pathname.endsWith("/add");
  const warehousesCount = useAppSelector(
    (state) => state.corporationSlice.warehouses.length,
  );
  const convertWord = (count: number) =>
    count === 1 ? "active warehouse" : "active warehouses";
  const warehouses = useAppSelector(
    (state) => state.corporationSlice.warehouses,
  );
  const totalCapacity = warehouses.reduce((acc, el) => el.capacity + acc, 0);

  const totalRent = warehouses
    .filter((el) => el.type === WarehouseTypeEnum.Rent)
    .reduce((acc, el) => el.rentPrice + acc, 0);

  let totalOccupied = 0;

  warehouses.forEach((w) => {
    totalOccupied += w.items.reduce((acc, el) => {
      return acc + el.amount;
    }, 0);
  });
  return (
    <div className="warehouse">
      <div className="warehouse__header d-flex justify-content-between align-items-center">
        <h2>Warehouse overview</h2>
        <Badge bg="success">
          {warehousesCount} {convertWord(warehousesCount)}
        </Badge>
      </div>
      <Container className="mt-3 warehouse__grid">
        <Row>
          <Col>Total capacity</Col>
          <Col>Used</Col>
        </Row>
        <Row>
          <Col>{convertNumToLocale(totalCapacity)} units</Col>
          <Col>{convertNumToLocale(totalOccupied)} units</Col>
        </Row>
        <Row className="mt-3">
          <Col>Free</Col>
          <Col>Total rent</Col>
        </Row>
        <Row>
          <Col>{convertNumToLocale(totalCapacity - totalOccupied)}</Col>
          <Col>${convertNumToLocale(totalRent)} per game month</Col>
        </Row>
      </Container>
      <Outlet />
      {isAddPage ? null : (
        <NavLink to="add">
          <Button className="w-100 mb-3" size="lg" variant="dark">
            Add warehouse
          </Button>
        </NavLink>
      )}
    </div>
  );
}
