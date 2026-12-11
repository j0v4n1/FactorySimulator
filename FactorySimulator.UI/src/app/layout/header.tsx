import { useAppSelector } from "../../store/hook";

export default function Header() {
  const balance = useAppSelector((state) => state.corporationSlice.balance);

  return (
    <div
      className="d-flex justify-content-between"
      style={{
        padding: "20px 10px",
        backgroundColor: "#30343b",
        marginBottom: 5,
      }}
    >
      <div className="logo">Factory Simulator</div>
      <div className="balance">
        Баланс: {new Intl.NumberFormat("ru-RU").format(balance)} ₽
      </div>
    </div>
  );
}