import { NavLink } from "react-router";

const navigationItems = [
    { to: "/", icon: "bi-columns-gap", label: "Overview" },
    { to: "/facilities", icon: "bi-buildings", label: "Facilities" },
    { to: "/construction", icon: "bi-hammer", label: "Constructions" },
    { to: "/recipes", icon: "bi-book", label: "Recipes" },
    { to: "/deposits", icon: "bi-image-alt", label: "Deposits" },
    { to: "/logistics", icon: "bi-truck", label: "Logistics" },
    { to: "/warehouses", icon: "bi-box-seam", label: "Warehouses" },
    { to: "/market", icon: "bi-shop", label: "Market" },
    { to: "/energy", icon: "bi-lightning-charge-fill", label: "Power" },
    { to: "/finance", icon: "bi-currency-exchange", label: "Finances" },
    { to: "/research", icon: "bi-flask", label: "Research" },
    { to: "/mail", icon: "bi-envelope", label: "Mail" },
];

export default function Navigation() {
    return (
        <nav aria-label="Main navigation">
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
                            <i className={`bi ${icon}`} aria-hidden="true" />{" "}
                            {label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
