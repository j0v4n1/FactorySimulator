import "./energy-stations-list-tab.css";
import Card from "react-bootstrap/esm/Card";
import Button from "react-bootstrap/esm/Button";
import { useNavigate } from "react-router";
import {
  type Enterprise,
  type Resource,
  type ConstructionLocationState,
  statusBadge,
  statusLabel,
} from "../../types/types.ts";
import Row from "react-bootstrap/esm/Row";
import Col from "react-bootstrap/esm/Col";
import Container from "react-bootstrap/esm/Container";
import Badge from "react-bootstrap/Badge";
import { formatNumber } from "../../utils/common-fn.ts";
import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import { removeEnterprise } from "../../store/slices/corporation-slice.ts";
import api from "../../utils/api.ts";
import AlertDismissible from "../../shared/ui/alert-dismissible.tsx";
import axios from "axios";
type TabEnergyStationsListProps = {
  energyStations: Enterprise[];
};

export default function EnergyStationsListTab({
  energyStations,
}: TabEnergyStationsListProps) {
  const navigate = useNavigate();

  const resources = useAppSelector((state) => state.gameSlice.resources);
  const constructions = useAppSelector(
    (state) => state.gameSlice.constructions,
  );

  const dispatch = useAppDispatch();
  const [pendingDelete, setPendingDelete] = useState<Enterprise | null>(null);
  const [showPowerAlert, setShowPowerAlert] = useState(false);

  const coalResource = resources.find((r) => r.imageKey === "coal");
  const waterResource = resources.find((r) => r.imageKey === "water");
  const totalResourceRequired = (e: Enterprise, resource: Resource) => {
    const recipeResource = e.recipe.inputs.filter(
      (r) => r.resource.id === resource?.id,
    );
    const total = recipeResource.reduce((acc, el) => {
      return el.amount + acc;
    }, 0);
    return total;
  };

  const deleteStation = async (id: string) => {
    try {
      const { data } = await api.delete<{ id: string }>(
        `/api/corporation/enterprises/${id}`,
      );

      dispatch(removeEnterprise(data.id));
    } catch (err) {
      if (
        axios.isAxiosError(err) &&
        err.response?.data === "enterprise_has_routes"
      ) {
        setShowPowerAlert(true);
      }
    }
  };

  const energyStationsList = energyStations.map((e) => {
    const currentConstruction = constructions.find(
      (c) => c.id === e.construction.id,
    );

    return (
      <div key={e.id}>
        <Card style={{ width: "30rem" }}>
          <Card.Header>{e.name}</Card.Header>
          <Card.Body>
            <Container>
              <Row>
                <Col className="text-center">Status</Col>
                <Col className="text-center">
                  <Badge bg={statusBadge[e.status]}>
                    {statusLabel[e.status]}
                  </Badge>
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Capacity</Col>
                <Col className="text-center">
                  {formatNumber(
                    e.equipmentCount * e.equipment.productionPerSecond * 1000,
                  )}{" "}
                  kW
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Coal</Col>
                <Col className="text-center">
                  {e.equipmentCount * totalResourceRequired(e, coalResource!)}{" "}
                  units/s
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Water</Col>
                <Col className="text-center">
                  {e.equipmentCount * totalResourceRequired(e, waterResource!)}{" "}
                  units/s
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Employees</Col>
                <Col className="text-center">
                  {e.employees} / {currentConstruction?.maxEmployees}
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Equipment</Col>
                <Col className="text-center">
                  {e.equipmentCount} /{" "}
                  {currentConstruction?.allowedEquipment.maxCount}
                </Col>
              </Row>
            </Container>
            <Button
              onClick={() => {
                navigate(e.id);
              }}
              className="w-100 mt-3"
              variant="primary"
            >
              Details
            </Button>
            <Button
              type="button"
              variant="outline-danger"
              className="w-100 mt-2"
              onClick={() => {
                setPendingDelete(e);
              }}
            >
              Delete
            </Button>
          </Card.Body>
        </Card>
      </div>
    );
  });

  return (
    <>
      {showPowerAlert && (
        <AlertDismissible
          title="Route still connected"
          text="Remove all routes connected to this power plant before deleting it."
          show={showPowerAlert}
          setShow={setShowPowerAlert}
        />
      )}
      <Modal
        show={pendingDelete !== null}
        onHide={() => setPendingDelete(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete power plant?</Modal.Title>
        </Modal.Header>

        <Modal.Body>Delete power plant “{pendingDelete?.name}”?</Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (!pendingDelete) return;

              const { id } = pendingDelete;
              setPendingDelete(null);
              void deleteStation(id);
            }}
          >
            Confirm deletion
          </Button>
        </Modal.Footer>
      </Modal>
      <div>
        <Button
          onClick={() => {
            const navState: ConstructionLocationState = {
              tabId: "energy",
            };
            navigate("/construction/", { state: navState });
          }}
          className="mb-3 w-25"
        >
          + Build
        </Button>
        <div className="energy-stations-list">{energyStationsList}</div>
      </div>
    </>
  );
}
