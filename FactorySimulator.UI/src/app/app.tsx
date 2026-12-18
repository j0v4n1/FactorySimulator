import { useEffect, useState } from "react";
import { createConnection } from "../services/signalR.ts";
import { useAppDispatch, useAppSelector } from "../store/hook.ts";
import Header from "./layout/header.tsx";
import Main from "./layout/main.tsx";
import {
  fetchCorporationData,
  updateAllWarehouseStocks,
  updateBalance,
  updateFacilityStatus,
} from "../store/slices/corporation-slice.ts";
import {
  fetchGameData,
  updateDepositRemainingReserves,
} from "../store/slices/game-slice.ts";
import type { FacilityStatus, Item } from "../types/types.ts";
import {
  fetchLogisticsPositions,
  fetchLogisticsRoutes,
} from "../store/slices/logistics-slice.ts";
import AlertDismissible from "../shared/ui/alert-dismissible.tsx";
import { closeAlert } from "../store/slices/ui-slice.ts";
import AppModal from "../shared/ui/app-modal.tsx";

function App() {
  const dispatch = useAppDispatch();

  const [startupStatus, setStartupStatus] = useState<
    "loading" | "ready" | "failed"
  >("loading");

  const { textAndTitleAlert: textAndTitlePowerAlert, showAlert } =
    useAppSelector((state) => state.uiSlice.alert);

  const { showModal } = useAppSelector((state) => state.uiSlice.modal);

  useEffect(() => {
    let active = true;

    Promise.all([
      dispatch(fetchCorporationData()).unwrap(),
      dispatch(fetchGameData()).unwrap(),
      dispatch(fetchLogisticsRoutes()).unwrap(),
      dispatch(fetchLogisticsPositions()).unwrap(),
    ])
      .then(() => {
        if (active) setStartupStatus("ready");
      })
      .catch((error) => {
        console.error("Could not load game data", error);
        if (active) setStartupStatus("failed");
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    const handleModalHide = () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    };

    document.addEventListener("hide.bs.modal", handleModalHide);
    return () => {
      document.removeEventListener("hide.bs.modal", handleModalHide);
    };
  }, []);

  useEffect(() => {
    const connection = createConnection();

    connection.on("BalanceUpdated", (balance: number) => {
      dispatch(updateBalance(balance));
    });

    connection.on(
      "FacilityStatusUpdated",
      (payload: { id: string; status: FacilityStatus }[]) => {
        dispatch(updateFacilityStatus(payload));
      },
    );

    connection.on(
      "depositRemainingReservesUpdated",
      (payload: { id: string; remainingReserves: number }[]) => {
        dispatch(updateDepositRemainingReserves(payload));
      },
    );

    connection.on(
      "WarehouseStocksUpdated",
      (payload: { id: string; items: Item[] }[]) => {
        dispatch(updateAllWarehouseStocks(payload));
      },
    );

    connection
      .start()
      .then(() => console.log("SignalR connected"))
      .catch((error) => console.error("SignalR error:", error));

    return () => {
      connection.off("BalanceUpdated");
      connection.off("FacilityStatusUpdated");
      connection.off("WarehouseStocksUpdated");
      void connection.stop();
    };
  }, [dispatch]);

  if (startupStatus === "loading") {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading game data</span>
        </div>
      </div>
    );
  }
  if (startupStatus === "failed") {
    return (
      <div className="alert alert-danger m-3" role="alert">
        Could not load game data. Refresh the page to try again.
      </div>
    );
  }

  return (
    <div>
      {showAlert && (
        <AlertDismissible
          title={textAndTitlePowerAlert.title}
          text={textAndTitlePowerAlert.text}
          show={showAlert}
          onClose={() => dispatch(closeAlert())}
        />
      )}
      {showModal && <AppModal />}
      <Header />
      <Main />
    </div>
  );
}

export default App;
