import Navigation from "./navigation.tsx";
import AppRoutes from "../app-routes.tsx";
export default function Main() {
  return (
    <div className="d-flex">
      <Navigation />
      <AppRoutes />
    </div>
  );
}
