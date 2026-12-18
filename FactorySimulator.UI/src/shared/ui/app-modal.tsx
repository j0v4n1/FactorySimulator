import { Modal } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import {
  changeStatusIsLoading,
  closeModal,
} from "../../store/slices/ui-slice.ts";

export default function AppModal() {
  const { title, showModal, size, isLoading, text, confirmAction } =
    useAppSelector((state) => state.uiSlice.modal);
  const dispatch = useAppDispatch();
  const handleClose = () => {
    dispatch(closeModal());
  };

  return (
    <Modal
      onExited={() => dispatch(changeStatusIsLoading(false))}
      show={showModal}
      onHide={handleClose}
      size={size}
      centered
    >
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ whiteSpace: "pre-line" }}>{text}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
        {confirmAction && (
          <Button
            disabled={isLoading}
            variant="secondary"
            onClick={() => {
              dispatch(confirmAction);
            }}
          >
            Confirm
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
