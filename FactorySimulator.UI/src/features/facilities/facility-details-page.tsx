import { useParams } from "react-router";
import { useAppSelector } from "../../store/hook";
import Card from "react-bootstrap/Card";
import { Badge } from "react-bootstrap";
import { statusBadge, statusLabel } from "../../types/types.ts";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import FacilityViewTab from "./facility-view-tab.tsx";
import WarehouseCard from "../warehouses/warehouse-card.tsx";
import FacilityEmployeesSlider from "./facility-employees-slider.tsx";
import FacilityEquipmentSlider from "./facility-equipment-slider.tsx";

export default function FacilityDetailsPage() {
  const { id } = useParams();

  const { facilities, warehouses } = useAppSelector((state) => {
    return state.corporationSlice;
  });

  const logisticsRoutes = useAppSelector(
    (state) => state.logisticsSlice.routes,
  );

  const logisticRoute = logisticsRoutes.find(
    (logistic) => logistic.sourceId === id,
  );

  const warehouseRoute = warehouses.filter(
    (warehouse) => warehouse.id === logisticRoute?.targetId,
  );

  const facility = facilities.find((item) => {
    return item.id === id;
  });

  if (!facility) {
    return <p>Facility or equipment not found</p>;
  }

  return (
    <Card className="text-center" style={{ width: "100%" }}>
      <Card.Header className="d-flex justify-content-between">
        {facility.name}
        <Badge bg={statusBadge[facility.status]}>
          {statusLabel[facility.status]}
        </Badge>
      </Card.Header>
      <Card.Body>
        <Container>
          <Row>
            <Col className="fs-5 text-muted">Production</Col>
            <Col className="fs-5 text-muted">Power consumption</Col>
          </Row>
          <Row>
            <Col className="fs-2 text-success">
              {facility.equipment.productionPerSecond *
                facility.equipmentCount}{" "}
              units/s
            </Col>
            <Col className="fs-2 ">
              {(
                facility.equipment.powerConsumption *
                facility.equipmentCount
              ).toLocaleString("en-US")}{" "}
              kW
            </Col>
          </Row>
          <Row className="mt-5">
            <Col className="fs-5 text-muted">Employees</Col>
            <Col className="fs-5 text-muted">Condition</Col>
          </Row>
          <Row>
            <Col className="fs-2">
              {facility.employees} / {facility.construction.maxEmployees}{" "}
              people
            </Col>
            <Col className="fs-2 ">100%</Col>
          </Row>
        </Container>
        <Tabs
          defaultActiveKey="view"
          id="justify-tab-example"
          className="mt-5 mb-3 "
          justify
        >
          <Tab eventKey="view" title="Overview">
            <FacilityViewTab facility={facility} />
          </Tab>
          <Tab eventKey="production" title="Production">
            Tab content for Profile
          </Tab>
          <Tab eventKey="equipment" title="Equipment">
            <FacilityEquipmentSlider facility={facility} />
          </Tab>
          <Tab eventKey="warehouse" title="Warehouse">
            {warehouseRoute.length === 0
              ? "No connected warehouses"
              : warehouseRoute.map((warehouse) => {
                  return (
                    <WarehouseCard key={warehouse.id} warehouse={warehouse} />
                  );
                })}
          </Tab>
          <Tab eventKey="employees" title="Staff">
            <FacilityEmployeesSlider facility={facility} />
          </Tab>
          <Tab eventKey="finance" title="Finances">
            Tab content for Contact
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
}
