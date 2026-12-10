import { useNavigate, useParams } from "react-router";
import { useAppSelector } from "../../store/hook.ts";
import Card from "react-bootstrap/esm/Card";
import { Table } from "react-bootstrap";
import Row from "react-bootstrap/esm/Row";
import Col from "react-bootstrap/esm/Col";
import Container from "react-bootstrap/Container";
import { formatNumber } from "../../utils/common-fn.ts";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/esm/Badge";
import EnterpriseEmployeesSlider from "../enterprise-employees-slider/enterprise-employees-slider.tsx";
import EnterpriseEquipmentSlider from "../enterprise-equipment-slider/enterprise-equipment-slider.tsx";

export default function EnergyStation() {
  const { id } = useParams();
  const navigate = useNavigate();

  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );

  const enterprises = useAppSelector(
    (state) => state.corporationSlice.enterprises,
  );

  const constructions = useAppSelector(
    (state) => state.constructionsSlice.constructions,
  );

  const currentEnergyStation = energyStations.find((e) => e.id === id);

  const currentConstruction = constructions.find(
    (c) => c.id === currentEnergyStation?.construction.id,
  );

  if (currentEnergyStation === undefined || currentConstruction === undefined) {
    return <p>НЕТ ЭЛЕКТРОСТАНЦИЙ</p>;
  }

  const connectedEnterprises = enterprises.map((e, i) => {
    const powerConsumption =
      currentConstruction.allowedEquipment?.equipment?.powerConsumption ?? 0;

    return (
      e.isConnect && (
        <tr className="align-middle" key={e.id}>
          <td>{i + 1}</td>
          <td>{e.name}</td>
          <th>{formatNumber(e.equipmentCount * powerConsumption)} кВт/час.</th>
          <th>
            <Badge bg="success">Подключено</Badge>
          </th>
        </tr>
      )
    );
  });

  return (
    <Card className="w-100 me-3 mb-5">
      <Card.Header className="fs-3">{currentEnergyStation.name}</Card.Header>
      <Card.Body>
        <Card.Title className="text-muted fs-6">Энерогосеть</Card.Title>
        <Container className="mt-3">
          <Row className="text-muted">
            <Col>Выработка</Col>
            <Col>Свободная мощность</Col>
          </Row>
          <Row className="mb-3 fs-3">
            <Col className="text-success">
              {formatNumber(
                currentConstruction?.allowedEquipment.equipment
                  .productionPerSecond *
                  currentEnergyStation.equipmentCount *
                  1000,
              )}{" "}
              кВт/ч.
            </Col>
            <Col>ЭТО ПРОСТО ЗАТЫЧКА</Col>
          </Row>
        </Container>
        <EnterpriseEmployeesSlider enterprise={currentEnergyStation} />
        <div className={"mt-5"}>
          <EnterpriseEquipmentSlider enterprise={currentEnergyStation} />
        </div>
        <Card.Title className="text-muted fs-6 mt-5 mb-3">
          Подключенные предприятия
        </Card.Title>
        <Table striped bordered hover>
          <thead>
            <tr className="align-middle">
              <th>#</th>
              <th>Предприятие</th>
              <th>Потребление</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>{connectedEnterprises}</tbody>
        </Table>
        <Button
          onClick={() => {
            navigate(`/energy/connect/${currentEnergyStation.id}`);
          }}
        >
          + Подключить предприятие
        </Button>
      </Card.Body>
    </Card>
  );
}
