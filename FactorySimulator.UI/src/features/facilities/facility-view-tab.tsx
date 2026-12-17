import "./facility-view-tab.css";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import type { Facility } from "../../types/types.ts";
import ProgressBar from "react-bootstrap/ProgressBar";

type ModalProps = {
  facility: Facility;
};

export default function FacilityViewTab({ facility }: ModalProps) {
  return (
    <>
      <div className="fs-5 mb-4">Production statistics</div>
      <Container>
        <Row className="mb-3">
          <Col className="fs-5 fw-bold">Metric</Col>
          <Col className="fs-5 fw-bold">Value</Col>
        </Row>
        <Row className="mb-2">
          <Col className="fs-5">Output per game hour</Col>
          <Col className="fs-5">
            {facility.equipment.productionPerSecond *
              facility.equipmentCount}{" "}
            units
          </Col>
        </Row>
        <Row className="mb-2">
          <Col className="fs-5">Output per game day</Col>
          <Col className="fs-5">
            {facility.equipment.productionPerSecond *
              facility.equipmentCount *
              24}{" "}
            units
          </Col>
        </Row>
        <Row className="mb-2">
          <Col className="fs-5">Efficiency</Col>
          <Col className="fs-5">100%</Col>
        </Row>
      </Container>
      <div className="facility-view-tab__border-wrapper mt-5">
        <div className="fs-5 mb-4 mt-4">Main equipment</div>
        <Row className="mb-4">
          <Col className="fs-5">{facility.equipment.name}</Col>
          <Col className="fs-5">{facility.equipmentCount} / 100</Col>
        </Row>
        <div className="w-75 m-auto">
          <ProgressBar now={60} />
        </div>
      </div>
    </>
  );
}
