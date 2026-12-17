import { useParams } from "react-router";
import Card from "react-bootstrap/Card";
import Badge from "react-bootstrap/Badge";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { convertDistance, formatNumber, formatUnits } from "../../utils/common-fn.ts";
import Button from "react-bootstrap/Button";
import api from "../../utils/api.ts";
import type { AxiosResponse } from "axios";
import { updateDepositStatus } from "../../store/slices/game-slice.ts";
import AppModal from "../../shared/ui/app-modal.tsx";
import ConfirmAddDeposit from "./confirm-add-deposit.tsx";
import {
  changeStatusIsLoading,
  closeModal,
  openModal,
} from "../../store/slices/ui-slice.ts";
import { useState } from "react";

export default function DepositDetailsPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const deposits = useAppSelector((state) => state.gameSlice.deposits);
  const deposit = deposits.find((d) => d.id === id);
  const [transactionType, setTransactionType] = useState<"rent" | "purchase">(
    "rent",
  );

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
      <>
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
                    setTransactionType("rent");
                    dispatch(
                      openModal({
                        size: "sm",
                        title: "Confirm details",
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
                    setTransactionType("purchase");
                    dispatch(
                      openModal({
                        size: "sm",
                        title: "Confirm details",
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
        {transactionType === "rent" ? (
          <AppModal
            children={
              <ConfirmAddDeposit
                resourceType={deposit.resource.name}
                totalReserves={deposit.totalReserves}
                rentPrice={deposit.rentPrice}
                purchasePrice={deposit.purchasePrice}
                type={"rent"}
              />
            }
            confirmAction={rentDeposit}
          />
        ) : transactionType === "purchase" ? (
          <AppModal
            children={
              <ConfirmAddDeposit
                resourceType={deposit.resource.name}
                totalReserves={deposit.totalReserves}
                rentPrice={deposit.rentPrice}
                purchasePrice={deposit.purchasePrice}
                type={"purchase"}
              />
            }
            confirmAction={purchaseDeposit}
          />
        ) : null}
      </>
    )
  );
}
