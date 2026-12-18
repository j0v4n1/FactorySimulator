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
import { setFacilityConnection } from "../../store/slices/corporation-slice.ts";
import { FacilityStatus } from "../../types/types.ts";
import AlertDismissible from "../../shared/ui/alert-dismissible.tsx";
import { useState } from "react";
import axios, { AxiosError } from "axios";

export default function ConnectFacilityPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();

  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );

  const facilities = useAppSelector(
    (state) => state.corporationSlice.facilities,
  );

  const currentEnergyStation = energyStations.find((e) => e.id === id);

  const constructions = useAppSelector(
    (state) => state.gameSlice.constructions,
  );

  const currentConstruction = constructions.find(
    (c) => c.id === currentEnergyStation?.construction.id,
  );

  const [showPowerAlert, setShowPowerAlert] = useState<boolean>(false);
  const [textAndTitlePowerAlert, setTextAndTitlePowerAlert] = useState<{
    text: string;
    title: string;
  }>({ text: "", title: "" });

  if (currentEnergyStation === undefined || currentConstruction === undefined) {
    return <p>No power plants available</p>;
  }

  const connectFacilityToStation = async (
    facilityId: string,
    energyStationId: string,
  ) => {
    const res = await api.post("/api/corporation/connect", {
      facilityId,
      energyStationId,
    });
    return res.data;
  };

  const errorConnectionHandler = (err: AxiosError) => {
    if (axios.isAxiosError(err) && err.response?.data === "already_connected") {
      setShowPowerAlert(true);
      setTextAndTitlePowerAlert({
        title: "Facility is already connected",
        text: "This facility is already connected to the power grid. Disconnect it before connecting it to another power plant.",
      });
    }
    if (
      axios.isAxiosError(err) &&
      err.response?.data === "insufficient_power"
    ) {
      setShowPowerAlert(true);
      setTextAndTitlePowerAlert({
        title: "Insufficient power",
        text: "This power plant does not have enough spare capacity to connect this facility.",
      });
    }
    if (
      axios.isAxiosError(err) &&
      err.response?.data === "facility_is_under_construction"
    ) {
      setShowPowerAlert(true);
      setTextAndTitlePowerAlert({
        title: "Facility is under construction",
        text: "This facility cannot be connected to the power plant until construction is complete.",
      });
    }
  };

  const totalFacilityPowerConsumption = facilities
    .filter((e) => e.isConnect)
    .filter((e) => e.powerSupplyStationId === currentEnergyStation.id)
    .reduce((acc, el) => {
      return acc + el.equipment.powerConsumption * el.equipmentCount;
    }, 0);

  const availableStationPower =
    currentConstruction.allowedEquipment.equipment.productionPerSecond *
      currentEnergyStation.equipmentCount *
      1000 -
    totalFacilityPowerConsumption;

  const facilityList = facilities.map((e, i) => {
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
        <th>{formatNumber(e.equipmentCount * powerConsumption)} kW</th>
        <th>
          <Button
            disabled={e.isConnect}
            onClick={() => {
              if (availableStationPower < e.equipmentCount * powerConsumption) {
                setShowPowerAlert(true);
                return;
              } else {
                connectFacilityToStation(e.id, currentEnergyStation.id)
                  .then(() => {
                    dispatch(
                      setFacilityConnection({
                        facilityId: e.id,
                        isConnect: true,
                        status: FacilityStatus.Operational,
                        powerSupplyStationId: currentEnergyStation.id,
                      }),
                    );
                  })
                  .catch((err) => {
                    errorConnectionHandler(err);
                  });
              }
            }}
          >
            {e.isConnect ? "Connected" : "Connect"}
          </Button>
        </th>
      </tr>
    );
  });

  return (
    <>
      {showPowerAlert && (
        <AlertDismissible
          title={textAndTitlePowerAlert.title}
          text={textAndTitlePowerAlert.text}
          show={showPowerAlert}
          onClose={() => setShowPowerAlert(false)}
        />
      )}
      <Card className="w-100 me-3 mb-5">
        <Card.Header className="fs-3">Connect a facility</Card.Header>
        <Card.Body>
          <Container className="mt-3">
            <Row className="text-muted">
              <Col>Power plant</Col>
              <Col>Available capacity</Col>
            </Row>
            <Row className="mb-3 fs-3">
              <Col>{currentEnergyStation.name}</Col>
              <Col>{formatNumber(availableStationPower)} kW</Col>
            </Row>
          </Container>
          <Card.Title className="text-muted fs-6 mt-5 mb-3">
            Available facilities
          </Card.Title>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Facility name</th>
                <th>Consumption</th>
                <th>Connection</th>
              </tr>
            </thead>
            <tbody>{facilityList}</tbody>
          </Table>
        </Card.Body>
      </Card>
    </>
  );
}
