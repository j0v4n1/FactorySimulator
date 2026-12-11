import "./tab-energy-stations-list.css";
import Card from "react-bootstrap/esm/Card";
import Button from "react-bootstrap/esm/Button";
import type { Enterprise, Resource } from "../../store/types.ts";
import { useNavigate } from "react-router";
import {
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
import AlertDismissible from "../alert-dismissible/alert-dismissible.tsx";
import axios from "axios";
type TabEnergyStationsListProps = {
  energyStations: Enterprise[];
};

export default function TabEnergyStationsList({
  energyStations,
}: TabEnergyStationsListProps) {
  const navigate = useNavigate();

  const resources = useAppSelector((state) => state.gameSlice.resources);
  const constructions = useAppSelector(
    (state) => state.constructionsSlice.constructions,
  );

  const dispatch = useAppDispatch();
  const [pendingDelete, setPendingDelete] = useState<Enterprise | null>(null);
  const [showPowerAlert, setShowPowerAlert] = useState(false);

  const coalResource = resources.find((r) => r.name === "Уголь");
  const waterResource = resources.find((r) => r.name === "Вода");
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
                <Col className="text-center">Статус</Col>
                <Col className="text-center">
                  <Badge bg={statusBadge[e.status]}>
                    {statusLabel[e.status]}
                  </Badge>
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Мощность</Col>
                <Col className="text-center">
                  {formatNumber(
                    e.equipmentCount * e.equipment.productionPerSecond * 1000,
                  )}{" "}
                  кВт
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Уголь</Col>
                <Col className="text-center">
                  {e.equipmentCount * totalResourceRequired(e, coalResource!)}{" "}
                  ед./сек
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Вода</Col>
                <Col className="text-center">
                  {e.equipmentCount * totalResourceRequired(e, waterResource!)}{" "}
                  ед./сек
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Сотрудники</Col>
                <Col className="text-center">
                  {e.employees} / {currentConstruction?.maxEmployees}
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="text-center">Оборудование</Col>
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
              Подробнее
            </Button>
            <Button
              type="button"
              variant="outline-danger"
              className="w-100 mt-2"
              onClick={() => {
                setPendingDelete(e);
              }}
            >
              Удалить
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
          title="Найден маршрут"
          text="У этой ТЭС есть логистический маршрут. Удали его перед удалением станции."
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
          <Modal.Title>Удалить ТЭС?</Modal.Title>
        </Modal.Header>

        <Modal.Body>Удалить станцию «{pendingDelete?.name}»?</Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Отмена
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
            Подтвердить удаление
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
          + Построить
        </Button>
        <div className="energy-stations-list">{energyStationsList}</div>
      </div>
    </>
  );
}
