import "./add-warehouse-form.css";
import Card from "react-bootstrap/Card";
import { Button, Form } from "react-bootstrap";
import Accordion from "react-bootstrap/Accordion";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import {
  Distance,
  type WarehouseType,
  WarehouseTypeEnum,
} from "../../types/types.ts";
import api from "../../utils/api.ts";
import { addWarehouse } from "../../store/slices/corporation-slice.ts";
import {
  changeStatusIsLoading,
  closeModal,
  openModal,
} from "../../store/slices/ui-slice.ts";
import AppModal from "../../shared/ui/app-modal.tsx";
import ConfirmAddWarehouse from "./confirm-add-warehouse.tsx";
import { useSearchParams } from "react-router";

export default function AddWarehouseForm() {
  const [activeKey, setActiveKey] = useState<string | null>("0");
  const [currentWarehouse, setCurrentWarehouse] = useState<string | null>(null);
  const [distanceFromEnterprise, setDistanceFromEnterprise] =
    useState<Distance>(Distance.Near);
  const [currentWarehouseType, setCurrentWarehouseType] = useState<
    "rent" | "owned"
  >("rent");
  const dispatch = useAppDispatch();
  const warehouses = useAppSelector((state) => state.gameSlice.warehouses);
  const enterprises = useAppSelector(
    (state) => state.corporationSlice.enterprises,
  );
  const selectedWarehouse = warehouses.find(
    (warehouse) => warehouse.id === currentWarehouse,
  );
  const [searchParams] = useSearchParams();
  const enterpriseId = searchParams.get("enterpriseId");
  const validEnterpriseId = enterprises.some((e) => e.id === enterpriseId)
    ? enterpriseId
    : null;

  const distanceLabels: Record<number, string> = {
    0: "Near",
    1: "Medium",
    2: "Far",
  };

  const distancePrice: Record<number, number> = {
    0: 1.0,
    1: 0.7,
    2: 0.5,
  };

  const rentWarehouses = warehouses
    .filter((warehouse) => {
      return warehouse.type === WarehouseTypeEnum.Rent;
    })
    .sort((a, b) => a.capacity - b.capacity);

  const ownedWarehouses = warehouses
    .filter((warehouse) => {
      return warehouse.type === WarehouseTypeEnum.Owned;
    })
    .sort((a, b) => a.capacity - b.capacity);

  let calculatedRent = 0;

  if (selectedWarehouse !== undefined && selectedWarehouse.rentPrice !== null) {
    calculatedRent =
      selectedWarehouse.rentPrice * distancePrice[distanceFromEnterprise];
  }

  const warehouseApiData = {
    id: selectedWarehouse?.id,
    enterpriseId: validEnterpriseId,
    distance: distanceFromEnterprise,
  };

  const buildOrRentWarehouse = async () => {
    dispatch(changeStatusIsLoading(true));
    try {
      const res = await api.post("api/warehouses/build", warehouseApiData);
      dispatch(addWarehouse(res.data));
      dispatch(closeModal());
    } catch {
      // The global interceptor already logged the error.
    }
  };

  const warehousesCards = (warehouses: WarehouseType[]) =>
    warehouses.map((warehouse) => (
      <Card
        onClick={() => {
          const defaultDistance = 1;
          setDistanceFromEnterprise(defaultDistance);
          setCurrentWarehouse(warehouse.id);
        }}
        key={warehouse.id}
        style={{ cursor: "pointer" }}
        className={`mb-3 add-warehouse-form ${currentWarehouse === warehouse.id ? "add-warehouse-form--active" : ""}`}
      >
        <Card.Body>
          <Card.Title>{warehouse.name}</Card.Title>
          <Card.Subtitle className={"mt-3 mb-3"}>
            {warehouse.benefit}
          </Card.Subtitle>
          <Container>
            <Row className="d-flex justify-content-between mb-3">
              <Col className="p-0" xs="auto">
                Capacity
              </Col>
              <Col className="p-0" xs="auto">
                {warehouse.capacity.toLocaleString("en-US")} units
              </Col>
            </Row>
            <Row className="d-flex justify-content-between">
              <Col className="p-0" xs="auto">
                {warehouse.type === WarehouseTypeEnum.Rent
                  ? "Rent"
                  : "Purchase price"}
              </Col>
              {warehouse.type === WarehouseTypeEnum.Rent ? (
                <Col className="p-0" xs="auto">
                  ${warehouse.rentPrice!.toLocaleString("en-US")}/month
                </Col>
              ) : (
                <Col className="p-0" xs="auto">
                  ${warehouse.buildPrice!.toLocaleString("en-US")}
                </Col>
              )}
            </Row>
          </Container>
        </Card.Body>
      </Card>
    ));

  return (
    <div>
      <h2 className="mt-3 mb-3">New warehouse</h2>
      <Accordion
        activeKey={activeKey}
        onSelect={(eventKey) => {
          const nextKey = typeof eventKey === "string" ? eventKey : null;
          setActiveKey(nextKey);
          if (nextKey === null || nextKey !== activeKey) {
            setCurrentWarehouse(null);
            setDistanceFromEnterprise(0);
          }
          if (nextKey === "0") setCurrentWarehouseType("rent");
          if (nextKey === "1") setCurrentWarehouseType("owned");
        }}
        defaultActiveKey="0"
      >
        <Accordion.Item eventKey="0">
          <Accordion.Header>Rent a warehouse</Accordion.Header>
          <Accordion.Body>{warehousesCards(rentWarehouses)}</Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="1">
          <Accordion.Header>Build a warehouse</Accordion.Header>
          <Accordion.Body>{warehousesCards(ownedWarehouses)}</Accordion.Body>
        </Accordion.Item>
      </Accordion>
      {currentWarehouseType === "rent" ? (
        <>
          <Form.Label className="mt-5 w-100">
            <div className="d-flex justify-content-between">
              Distance from the facility:{" "}
              {distanceLabels[distanceFromEnterprise]}
              <div>
                Total:{" "}
                {selectedWarehouse?.type === WarehouseTypeEnum.Rent
                  ? "$" + calculatedRent.toLocaleString("en-US") + "/month"
                  : selectedWarehouse?.type === WarehouseTypeEnum.Owned
                    ? "$" + selectedWarehouse?.buildPrice!.toLocaleString("en-US")
                    : ""}
              </div>
            </div>
          </Form.Label>
          <Form.Range
            style={{ marginLeft: 1 }}
            disabled={currentWarehouse === null}
            value={distanceFromEnterprise}
            id="distance_from_enterprise"
            onChange={(e) => {
              setDistanceFromEnterprise(Number(e.target.value) as Distance);
            }}
            min={0}
            max={2}
          />
        </>
      ) : null}
      <Button
        onClick={() => {
          dispatch(
            openModal({
              size: "sm",
              title: "Confirm details",
            }),
          );
        }}
        className="w-100 mt-3"
        disabled={currentWarehouse === null}
        size="sm"
      >
        {currentWarehouseType === "rent" ? "Rent" : "Build"}
      </Button>
      {selectedWarehouse && (
        <AppModal confirmAction={buildOrRentWarehouse}>
          <ConfirmAddWarehouse
            type={selectedWarehouse.type}
            size={selectedWarehouse.size}
            capacity={selectedWarehouse.capacity}
            rentPrice={
              selectedWarehouse.type === WarehouseTypeEnum.Rent
                ? selectedWarehouse.rentPrice *
                  distancePrice[distanceFromEnterprise]
                : null
            }
            buildPrice={selectedWarehouse.buildPrice}
          />
        </AppModal>
      )}
    </div>
  );
}
