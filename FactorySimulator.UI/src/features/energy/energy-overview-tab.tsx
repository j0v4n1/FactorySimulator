import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import { useAppSelector } from "../../store/hook.ts";

export default function EnergyOverviewTab() {
  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );

  const totalPowerProduction = energyStations.reduce((acc, el) => {
    return el.equipment.productionPerSecond * el.equipmentCount * 1000 + acc;
  }, 0);

  return (
    <Card>
      <Container>
        <Row>
          <Col className="text-center">Всего электростанций</Col>
          <Col className="text-center">Общая мощность</Col>
          <Col className="text-center">Фактическая вырабокта</Col>
        </Row>
        <Row className="mt-3">
          <Col className="text-center fs-3">{energyStations.length}</Col>
          <Col className="text-center fs-3">{totalPowerProduction} кВт</Col>
          <Col className="text-center fs-3">120 000 кВт</Col>
        </Row>
      </Container>
    </Card>
  );
}
