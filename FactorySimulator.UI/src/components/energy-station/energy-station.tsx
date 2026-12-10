import { useNavigate, useParams } from "react-router";
import { useAppSelector, useAppDispatch } from "../../store/hook.ts";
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
import { setEnterpriseConnection } from "../../store/slices/corporation-slice.ts";
import { type Enterprise, EnterpriseStatus } from "../../store/types.ts";
import api from "../../utils/api.ts";
import { useState } from "react";

export default function EnergyStation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const equipmentDraftState = useState<number | null>(null);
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

  const equipmentCount =
    equipmentDraftState[0] ?? currentEnergyStation.equipmentCount;

  const stationPower =
    equipmentCount * currentEnergyStation.equipment.productionPerSecond * 1000;

  function getAvailableStationPower(
    station: Enterprise,
    enterprises: Enterprise[],
    stationPower: number,
  ): number {
    const totalConsumption = enterprises
      .filter((e) => e.isConnect && e.powerSupplyStationId === station.id)
      .reduce(
        (sum, e) => sum + e.equipmentCount * e.equipment.powerConsumption,
        0,
      );

    return stationPower - totalConsumption;
  }

  const connectedEnterprises = enterprises.map((e, i) => {
    const disconnectEnterprise = async (enterpriseId: string) => {
      try {
        await api.delete(
          `/api/corporation/enterprises/${enterpriseId}/power-connection`,
        );

        dispatch(
          setEnterpriseConnection({
            enterpriseId,
            isConnect: false,
            status: EnterpriseStatus.AwaitingPowerConnection,
            powerSupplyStationId: null,
          }),
        );
      } catch (error) {
        console.error("Не удалось отключить предприятие", error);
      }
    };

    return (
      e.isConnect &&
      e.powerSupplyStationId === currentEnergyStation.id && (
        <tr className="align-middle" key={e.id}>
          <td>{i + 1}</td>
          <td>{e.name}</td>
          <th>
            {formatNumber(e.equipmentCount * e.equipment.powerConsumption)}{" "}
            кВт/ч.
          </th>
          <th>
            <Badge bg="success">Подключено</Badge>
          </th>
          <td>
            {" "}
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => disconnectEnterprise(e.id)}
            >
              Отключить
            </Button>
          </td>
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
            <Col className="text-success">{formatNumber(stationPower)} кВт</Col>
            <Col>
              {formatNumber(
                getAvailableStationPower(
                  currentEnergyStation,
                  enterprises,
                  stationPower,
                ),
              )}{" "}
              кВт
            </Col>
          </Row>
        </Container>
        <EnterpriseEmployeesSlider enterprise={currentEnergyStation} />
        <div className={"mt-5"}>
          <EnterpriseEquipmentSlider
            enterprise={currentEnergyStation}
            draftState={equipmentDraftState}
          />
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
              <th>Отключение</th>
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
