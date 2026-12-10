import { useEffect, useState } from "react";
import { createConnection } from "../../services/signalR";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import Header from "../header/header.tsx";
import Main from "../main/main.tsx";
import { fetchConstructions } from "../../store/slices/constructions-slice.ts";
import {
  fetchCorporationData,
  updateBalance,
  updateEnterpriseStatus,
  updateWarehouseStocks,
} from "../../store/slices/corporation-slice.ts";
import {
  fetchGameData,
  startGameAction,
  updateDepositRemainingReserves,
} from "../../store/slices/game-slice.ts";
import type { EnterpriseStatus, Item } from "../../store/types.ts";
import {
  fetchLogisticsPositions,
  fetchLogisticsRoutes,
} from "../../store/slices/logistics-slice.ts";
import api from "../../utils/api.ts";

function App() {
  const dispatch = useAppDispatch();

  const [startupStatus, setStartupStatus] = useState<
    "loading" | "ready" | "failed"
  >("loading");

  const { isGameStarted } = useAppSelector((state) => state.gameSlice);

  useEffect(() => {
    let active = true;

    Promise.all([
      dispatch(fetchConstructions()).unwrap(),
      dispatch(fetchCorporationData()).unwrap(),
      dispatch(fetchGameData()).unwrap(),
      dispatch(fetchLogisticsRoutes()).unwrap(),
      dispatch(fetchLogisticsPositions()).unwrap(),
    ])
      .then(() => {
        if (active) setStartupStatus("ready");
      })
      .catch((error) => {
        console.error("Не удалось загрузить данные игры", error);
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
      "EnterpriseStatusUpdated",
      (payload: { id: string; status: EnterpriseStatus }[]) => {
        dispatch(updateEnterpriseStatus(payload));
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
        dispatch(updateWarehouseStocks(payload));
      },
    );

    connection
      .start()
      .then(() => console.log("SignalR connected"))
      .catch((error) => console.error("SignalR error:", error));

    return () => {
      connection.off("BalanceUpdated");
      connection.off("EnterpriseStatusUpdated");
      connection.off("WarehouseStocksUpdated");
      void connection.stop();
    };
  }, [dispatch]);

  const startGame = () => {
    api.post<{ isStarted: boolean }>("/api/game/start").then((res) => {
      dispatch(startGameAction(res.data));
    });
  };

  if (startupStatus === "loading") {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Загрузка данных игры</span>
        </div>
      </div>
    );
  }
  if (startupStatus === "failed") {
    return (
      <div className="alert alert-danger m-3" role="alert">
        Не удалось загрузить данные игры. Обнови страницу, чтобы повторить.
      </div>
    );
  }

  if (!isGameStarted) {
    return (
      <main className="min-vh-100 d-flex align-items-center justify-content-center p-3">
        <button
          type="button"
          className="btn btn-primary btn-lg rounded-pill px-5 py-3 shadow d-inline-flex align-items-center gap-2"
          onClick={startGame}
        >
          <i className="bi bi-play-fill fs-4" aria-hidden="true" />
          Начать игру
        </button>
      </main>
    );
  }

  return (
    <>
      <Header />
      <Main />
    </>
  );
}

export default App;
