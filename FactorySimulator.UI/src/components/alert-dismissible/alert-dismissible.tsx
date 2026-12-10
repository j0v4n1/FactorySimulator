import Modal from "react-bootstrap/Modal";
import type { Dispatch, SetStateAction } from "react";

type AlertDismissibleProps = {
  show: boolean;
  setShow: Dispatch<SetStateAction<boolean>>;
};

export default function AlertDismissible({
  show,
  setShow,
}: AlertDismissibleProps) {
  return (
    <Modal
      show={show}
      onHide={() => setShow(false)}
      aria-label="Недостаточно мощности"
    >
      <Modal.Header closeButton>
        <Modal.Title className="text-danger">Недостаточно мощности</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        У этой электростанции недостаточно свободной мощности для подключения
        предприятия.
      </Modal.Body>
    </Modal>
  );
}
