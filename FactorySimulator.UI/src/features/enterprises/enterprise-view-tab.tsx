import "./enterprise-view-tab.css";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import type { Enterprise } from "../../types/types.ts";
import ProgressBar from "react-bootstrap/ProgressBar";

type ModalProps = {
  enterprise: Enterprise;
};

export default function EnterpriseViewTab({ enterprise }: ModalProps) {
  return (
    <>
      <div className="fs-5 mb-4">Производственная статистика</div>
      <Container>
        <Row className="mb-3">
          <Col className="fs-5 fw-bold">Показатель</Col>
          <Col className="fs-5 fw-bold">Значение</Col>
        </Row>
        <Row className="mb-2">
          <Col className="fs-5">Добыча за час игры</Col>
          <Col className="fs-5">
            {enterprise.equipment.productionPerSecond *
              enterprise.equipmentCount}{" "}
            ед.
          </Col>
        </Row>
        <Row className="mb-2">
          <Col className="fs-5">Добыча за сутки игры</Col>
          <Col className="fs-5">
            {enterprise.equipment.productionPerSecond *
              enterprise.equipmentCount *
              24}{" "}
            ед.
          </Col>
        </Row>
        <Row className="mb-2">
          <Col className="fs-5">Эффективность</Col>
          <Col className="fs-5">100%</Col>
        </Row>
      </Container>
      <div className="enterprise-view-tab__border-wrapper mt-5">
        <div className="fs-5 mb-4 mt-4">Основное оборудование</div>
        <Row className="mb-4">
          <Col className="fs-5">{enterprise.equipment.name}</Col>
          <Col className="fs-5">{enterprise.equipmentCount} / 100</Col>
        </Row>
        <div className="w-75 m-auto">
          <ProgressBar now={60} />
        </div>
      </div>
    </>
  );
}
