import { useParams } from "react-router";
import Card from "react-bootstrap/Card";
import Badge from "react-bootstrap/Badge";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import {
  convertDistance,
  formatNumber,
  formatUnits,
} from "../../utils/common-fn.ts";
import Button from "react-bootstrap/Button";
import api from "../../utils/api.ts";
import type { AxiosResponse } from "axios";
import { updateDepositStatus } from "../../store/slices/game-slice.ts";
import {
  changeStatusIsLoading,
  closeModal,
  openModal,
} from "../../store/slices/ui-slice.ts";

export default function DepositDetailsPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const deposits = useAppSelector((state) => state.gameSlice.deposits);
  const deposit = deposits.find((d) => d.id === id);

  const rentDeposit = async () => {
    if (!id) return;
    dispatch(changeStatusIsLoading(true));
    try {
      const res: AxiosResponse<{ isLeased: boolean }> = await api.post(
        "/api/deposits/rent",
        { id },
      );
      dispatch(
        updateDepositStatus({
          id,
          field: "isLeased",
          value: res.data.isLeased,
        }),
      );
    } catch (error) {
      console.error("Could not lease the deposit:", error);
    } finally {
      dispatch(closeModal());
    }
  };

  const purchaseDeposit = async () => {
    if (!id) return;
    dispatch(changeStatusIsLoading(true));
    try {
      const res: AxiosResponse<{ isOwned: boolean }> = await api.post(
        "/api/deposits/purchase",
        { id },
      );
      dispatch(
        updateDepositStatus({
          id,
          field: "isOwned",
          value: res.data.isOwned,
        }),
      );
    } catch (error) {
      console.error("Could not buy the deposit:", error);
    } finally {
      dispatch(closeModal());
    }
  };

  return (
    deposit && (
      <Card className="w-100 ">
        <Card.Header
          className={"d-flex justify-content-between align-items-center"}
        >
          {deposit.name}
          <Badge
            bg={deposit.isOwned || deposit.isLeased ? "success" : "warning"}
          >
            {deposit.isOwned
              ? "Owned"
              : deposit.isLeased
                ? "Leased"
                : "Available"}
          </Badge>
        </Card.Header>
        <Card.Body>
          <Container className="mt-5">
            <Row className="text-muted">
              <Col>Resource</Col>
              <Col>Distance</Col>
            </Row>
            <Row className="mb-5 fs-4">
              <Col>{deposit.resource.name}</Col>
              <Col>{convertDistance(deposit.distance)}</Col>
            </Row>
            <Row className="text-muted">
              <Col>Total reserves</Col>
              <Col>Remaining</Col>
            </Row>
            <Row className="mb-5 fs-4">
              <Col>{formatUnits(deposit.totalReserves)}</Col>
              <Col>{formatUnits(deposit.remainingReserves)}</Col>
            </Row>
            <Row className="text-muted">
              <Col>Monthly rent</Col>
              <Col>Purchase price</Col>
            </Row>
            <Row className="mb-5 fs-4">
              <Col>${formatNumber(deposit.rentPrice)}</Col>
              <Col>${formatNumber(deposit.purchasePrice)}</Col>
            </Row>
          </Container>
          <div className="d-flex w-100 ">
            {deposit.isLeased || deposit.isOwned ? null : (
              <Button
                onClick={() => {
                  dispatch(
                    openModal({
                      text: `Resource type: ${deposit.resource.name}
                        Total reserves: ${formatUnits(deposit.totalReserves)}
                        Rent: $${formatNumber(deposit.rentPrice)}/month`,
                      size: "sm",
                      title: "Confirm details",
                      confirmAction: rentDeposit,
                    }),
                  );
                }}
                className="w-100 me-3"
              >
                Rent
              </Button>
            )}
            {deposit.isOwned ? null : (
              <Button
                onClick={() => {
                  dispatch(
                    openModal({
                      text: `Resource type: ${deposit.resource.name}
                        Total reserves: ${formatUnits(deposit.totalReserves)}
                        Purchase price: $${formatNumber(deposit.purchasePrice)}`,
                      size: "sm",
                      title: "Confirm details",
                      confirmAction: purchaseDeposit,
                    }),
                  );
                }}
                className="w-100 "
              >
                Buy
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>
    )
  );
}
