import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import { setGameRunning } from "../../store/slices/game-slice.ts";
import api from "../../utils/api.ts";

export default function Header() {
  const balance = useAppSelector((state) => state.corporationSlice.balance);
  const isRunning = useAppSelector((state) => state.gameSlice.isGameStarted);
  const dispatch = useAppDispatch();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function changeSimulationState() {
    setIsPending(true);
    setError(null);
    try {
      const endpoint = isRunning ? "/api/game/pause" : "/api/game/start";
      const { data } = await api.post<{ isStarted: boolean }>(endpoint);
      dispatch(setGameRunning(data));
    } catch {
      setError(
        isRunning
          ? "Не удалось остановить симуляцию"
          : "Не удалось запустить симуляцию",
      );
    } finally {
      setIsPending(false);
    }
  }

  const buttonColors = isRunning
    ? "btn-outline-danger bg-danger-subtle text-danger-emphasis"
    : "btn-outline-success bg-success-subtle text-success-emphasis";

  return (
    <div
      className="d-flex justify-content-between align-items-center gap-3"
      style={{
        padding: "16px 10px",
        backgroundColor: "#30343b",
        marginBottom: 5,
      }}
    >
      <div className="logo">Factory Simulator</div>
      <div className="d-flex flex-wrap justify-content-end align-items-center gap-2 gap-sm-3">
        <div className="balance text-nowrap">
          Баланс: {new Intl.NumberFormat("ru-RU").format(balance)} ₽
        </div>
        <button
          type="button"
          className={`btn btn-sm d-inline-flex align-items-center gap-2 ${buttonColors}`}
          disabled={isPending}
          aria-busy={isPending}
          onClick={changeSimulationState}
        >
          <i
            className={isRunning ? "bi bi-stop-fill" : "bi bi-play-fill"}
            aria-hidden="true"
          />
          {isRunning ? "Остановка" : "Запуск"}
        </button>
        {error && (
          <span className="small text-danger-emphasis" role="alert">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
