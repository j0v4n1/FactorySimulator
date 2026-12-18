import Modal from "react-bootstrap/Modal";
type AlertDismissibleProps = {
  show: boolean;
  onClose: () => void;
  title: string;
  text: string;
};

export default function AlertDismissible({
  show,
  onClose,
  title,
  text,
}: AlertDismissibleProps) {
  return (
    <Modal show={show} onHide={onClose} aria-label="Insufficient power">
      <Modal.Header closeButton>
        <Modal.Title className="text-danger">{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>{text}</Modal.Body>
    </Modal>
  );
}
