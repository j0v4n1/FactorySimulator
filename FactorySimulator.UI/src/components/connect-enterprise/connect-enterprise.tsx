import Card from "react-bootstrap/esm/Card";
import Container from "react-bootstrap/esm/Container";
import Row from "react-bootstrap/esm/Row";
import Col from "react-bootstrap/esm/Col";
import { formatNumber } from "../../utils/common-fn.ts";
import { useParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import { Table } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import api from "../../utils/api.ts";
import { setEnterpriseConnection } from "../../store/slices/corporation-slice.ts";
import { EnterpriseStatus } from "../../store/types.ts";

export default function ConnectEnterprise() {
  const { id } = useParams();
  const dispatch = useAppDispatch();

  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );

  const enterprises = useAppSelector(
    (state) => state.corporationSlice.enterprises,
  );

  const currentEnergyStation = energyStations.find((e) => e.id === id);

  const constructions = useAppSelector(
    (state) => state.constructionsSlice.constructions,
  );

  const currentConstruction = constructions.find(
    (c) => c.id === currentEnergyStation?.construction.id,
  );

  if (currentEnergyStation === undefined || currentConstruction === undefined) {
    return <p>НЕТ ЭЛЕКТРОСТАНЦИЙ</p>;
  }

  const connectEnterpriseToStation = async (
    enterpriseId: string,
    energyStationId: string,
  ) => {
    const res = await api.post("/api/corporation/connect", {
      enterpriseId,
      energyStationId,
    });
    return res.data;
  };

  const enterpriseList = enterprises.map((e, i) => {
    const currentConstruction = constructions.find(
      (c) => c.id === e.construction.id,
    );

    let powerConsumption = 0;

    if (currentConstruction !== undefined) {
      powerConsumption =
        currentConstruction.allowedEquipment.equipment.powerConsumption;
    }

    return (
      <tr className="align-middle" key={e.id}>
        <td>{i + 1}</td>
        <td>{e.name}</td>
        <th>{formatNumber(e.equipmentCount * powerConsumption)} кВт/час.</th>
        <th>
          <Button
            disabled={e.isConnect}
            onClick={() => {
              connectEnterpriseToStation(e.id, currentEnergyStation.id).then(
                () => {
                  dispatch(
                    setEnterpriseConnection({
                      enterpriseId: e.id,
                      isConnect: true,
                      status: EnterpriseStatus.Operational,
                    }),
                  );
                },
              );
            }}
          >
            {e.isConnect ? "Подключено" : "Подключить"}
          </Button>
        </th>
      </tr>
    );
  });

  return (
    <Card className="w-100 me-3 mb-5">
      <Card.Header className="fs-3">Подключение предприятия</Card.Header>
      <Card.Body>
        <Container className="mt-3">
          <Row className="text-muted">
            <Col>Электростанция</Col>
            <Col>Доступная мощность</Col>
          </Row>
          <Row className="mb-3 fs-3">
            <Col>{currentEnergyStation.name}</Col>
            <Col>
              {formatNumber(
                currentConstruction?.allowedEquipment.equipment
                  .productionPerSecond *
                  currentEnergyStation.equipmentCount *
                  1000,
              )}{" "}
              кВт/ч.
            </Col>
          </Row>
        </Container>
        <Card.Title className="text-muted fs-6 mt-5 mb-3">
          Доступные предприятия
        </Card.Title>
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th>
              <th>Название предприятия</th>
              <th>Потребление</th>
              <th>Подключение</th>
            </tr>
          </thead>
          <tbody>{enterpriseList}</tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}
