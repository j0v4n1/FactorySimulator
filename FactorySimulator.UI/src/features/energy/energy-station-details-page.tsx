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
import FacilityEmployeesSlider from "../facilities/facility-employees-slider.tsx";
import FacilityEquipmentSlider from "../facilities/facility-equipment-slider.tsx";
import { setFacilityConnection } from "../../store/slices/corporation-slice.ts";
import { type Facility, FacilityStatus } from "../../types/types.ts";
import api from "../../utils/api.ts";
import { useState } from "react";

export default function EnergyStationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const equipmentDraftState = useState<number | null>(null);
  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );

  const facilities = useAppSelector(
    (state) => state.corporationSlice.facilities,
  );

  const constructions = useAppSelector(
    (state) => state.gameSlice.constructions,
  );

  const currentEnergyStation = energyStations.find((e) => e.id === id);

  const currentConstruction = constructions.find(
    (c) => c.id === currentEnergyStation?.construction.id,
  );

  if (currentEnergyStation === undefined || currentConstruction === undefined) {
    return <p>No power plants available</p>;
  }

  const equipmentCount =
    equipmentDraftState[0] ?? currentEnergyStation.equipmentCount;

  const stationPower =
    equipmentCount * currentEnergyStation.equipment.productionPerSecond * 1000;

  function getAvailableStationPower(
    station: Facility,
    facilities: Facility[],
    stationPower: number,
  ): number {
    const totalConsumption = facilities
      .filter((e) => e.isConnect && e.powerSupplyStationId === station.id)
      .reduce(
        (sum, e) => sum + e.equipmentCount * e.equipment.powerConsumption,
        0,
      );

    return stationPower - totalConsumption;
  }

  const connectedFacilities = facilities.map((e, i) => {
    const disconnectFacility = async (facilityId: string) => {
      try {
        await api.delete(
          `/api/corporation/facilities/${facilityId}/power-connection`,
        );

        dispatch(
          setFacilityConnection({
            facilityId,
            isConnect: false,
            status: FacilityStatus.AwaitingPowerConnection,
            powerSupplyStationId: null,
          }),
        );
      } catch (error) {
        console.error("Could not disconnect the facility", error);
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
            kW
          </th>
          <th>
            <Badge bg="success">Connected</Badge>
          </th>
          <td>
            {" "}
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => disconnectFacility(e.id)}
            >
              Disconnect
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
        <Card.Title className="text-muted fs-6">Power grid</Card.Title>
        <Container className="mt-3">
          <Row className="text-muted">
            <Col>Output</Col>
            <Col>Spare capacity</Col>
          </Row>
          <Row className="mb-3 fs-3">
            <Col className="text-success">{formatNumber(stationPower)} kW</Col>
            <Col>
              {formatNumber(
                getAvailableStationPower(
                  currentEnergyStation,
                  facilities,
                  stationPower,
                ),
              )}{" "}
              kW
            </Col>
          </Row>
        </Container>
        <FacilityEmployeesSlider facility={currentEnergyStation} />
        <div className={"mt-5"}>
          <FacilityEquipmentSlider
            facility={currentEnergyStation}
            draftState={equipmentDraftState}
          />
        </div>
        <Card.Title className="text-muted fs-6 mt-5 mb-3">
          Connected facilities
        </Card.Title>
        <Table striped bordered hover>
          <thead>
            <tr className="align-middle">
              <th>#</th>
              <th>Facility</th>
              <th>Consumption</th>
              <th>Status</th>
              <th>Disconnect</th>
            </tr>
          </thead>
          <tbody>{connectedFacilities}</tbody>
        </Table>
        <Button
          onClick={() => {
            navigate(`/energy/connect/${currentEnergyStation.id}`);
          }}
        >
          + Connect facility
        </Button>
      </Card.Body>
    </Card>
  );
}
