import { NavLink } from "react-router";

const navigationItems = [
  { to: "/", icon: "bi-columns-gap", label: "Обзор" },
  { to: "/enterprises", icon: "bi-buildings", label: "Предприятия" },
  { to: "/construction", icon: "bi-hammer", label: "Строительство" },
  { to: "/recipes", icon: "bi-book", label: "Рецепты" },
  { to: "/deposits", icon: "bi-image-alt", label: "Месторождения" },
  { to: "/logistics", icon: "bi-truck", label: "Логистика" },
  { to: "/warehouses", icon: "bi-box-seam", label: "Склады" },
  { to: "/market", icon: "bi-shop", label: "Рынок" },
  { to: "/energy", icon: "bi-lightning-charge-fill", label: "Энергетика" },
  { to: "/finance", icon: "bi-currency-exchange", label: "Финансы" },
  { to: "/research", icon: "bi-flask", label: "Исследования" },
  { to: "/mail", icon: "bi-envelope", label: "Почта" },
];

export default function Navigation() {
  return (
    <nav aria-label="Основная навигация">
      <ul
        className="list-group list-unstyled mb-0"
        style={{ width: 200, marginRight: 20, gap: 5 }}
      >
        {navigationItems.map(({ to, icon, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `btn btn-dark w-100${isActive ? " active" : ""}`
              }
            >
              <i className={`bi ${icon}`} aria-hidden="true" /> {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
