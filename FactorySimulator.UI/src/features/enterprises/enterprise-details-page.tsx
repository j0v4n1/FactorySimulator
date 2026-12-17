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
import EnterpriseViewTab from "./enterprise-view-tab.tsx";
import WarehouseCard from "../warehouses/warehouse-card.tsx";
import EnterpriseEmployeesSlider from "./enterprise-employees-slider.tsx";
import EnterpriseEquipmentSlider from "./enterprise-equipment-slider.tsx";

export default function EnterpriseDetailsPage() {
  const { id } = useParams();

  const { enterprises, warehouses } = useAppSelector((state) => {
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

  const enterprise = enterprises.find((item) => {
    return item.id === id;
  });

  if (!enterprise) {
    return <p>Facility or equipment not found</p>;
  }

  return (
    <Card className="text-center" style={{ width: "100%" }}>
      <Card.Header className="d-flex justify-content-between">
        {enterprise.name}
        <Badge bg={statusBadge[enterprise.status]}>
          {statusLabel[enterprise.status]}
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
              {enterprise.equipment.productionPerSecond *
                enterprise.equipmentCount}{" "}
              units/s
            </Col>
            <Col className="fs-2 ">
              {(
                enterprise.equipment.powerConsumption *
                enterprise.equipmentCount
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
              {enterprise.employees} / {enterprise.construction.maxEmployees}{" "}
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
            <EnterpriseViewTab enterprise={enterprise} />
          </Tab>
          <Tab eventKey="production" title="Production">
            Tab content for Profile
          </Tab>
          <Tab eventKey="equipment" title="Equipment">
            <EnterpriseEquipmentSlider enterprise={enterprise} />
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
            <EnterpriseEmployeesSlider enterprise={enterprise} />
          </Tab>
          <Tab eventKey="finance" title="Finances">
            Tab content for Contact
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
}
