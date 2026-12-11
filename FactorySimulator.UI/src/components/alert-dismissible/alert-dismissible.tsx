import Modal from "react-bootstrap/Modal";
import type { Dispatch, SetStateAction } from "react";

type AlertDismissibleProps = {
  show: boolean;
  setShow: Dispatch<SetStateAction<boolean>>;
  title: string;
  text: string;
};

export default function AlertDismissible({
  show,
  setShow,
  title,
  text,
}: AlertDismissibleProps) {
  return (
    <Modal
      show={show}
      onHide={() => setShow(false)}
      aria-label="Недостаточно мощности"
    >
      <Modal.Header closeButton>
        <Modal.Title className="text-danger">{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>{text}</Modal.Body>
    </Modal>
  );
}
