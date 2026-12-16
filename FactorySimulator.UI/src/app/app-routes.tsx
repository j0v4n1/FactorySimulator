import { Route, Routes } from "react-router";
import ConstructionCatalogPage from "../features/construction/construction-catalog-page.tsx";
import OverviewPage from "../features/overview/overview-page.tsx";
import ConstructionDetailsPage from "../features/construction/construction-details-page.tsx";
import EnterprisesPage from "../features/enterprises/enterprises-page.tsx";
import EnterpriseDetailsPage from "../features/enterprises/enterprise-details-page.tsx";
import WarehousesLayout from "../features/warehouses/warehouses-layout.tsx";
import WarehouseDetailsPage from "../features/warehouses/warehouse-details-page.tsx";
import DepositsPage from "../features/deposits/deposits-page.tsx";
import DepositDetailsPage from "../features/deposits/deposit-details-page.tsx";
import EnergyStationsPage from "../features/energy/energy-stations-page.tsx";
import WarehousesListPage from "../features/warehouses/warehouses-list-page.tsx";
import AddWarehouseForm from "../features/warehouses/add-warehouse-form.tsx";
import EnergyStationDetailsPage from "../features/energy/energy-station-details-page.tsx";
import ConnectEnterprisePage from "../features/energy/connect-enterprise-page.tsx";
import LogisticsPage from "../features/logistics/logistics-page.tsx";
import MarketPage from "../features/market/market-page.tsx";
import RecipesPage from "../features/recipes/recipes-page.tsx";
import MarketPurchase from "../features/market/market-purchase.tsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<OverviewPage />} />
      <Route path="/enterprises" element={<EnterprisesPage />} />
      <Route path="/enterprises/:id" element={<EnterpriseDetailsPage />} />
      <Route path="/construction" element={<ConstructionCatalogPage />} />
      <Route path="/recipes" element={<RecipesPage />} />
      <Route path="/construction/:id" element={<ConstructionDetailsPage />} />
      <Route path="/deposits/*" element={<DepositsPage />} />
      <Route path="/deposits/:id" element={<DepositDetailsPage />} />
      <Route path="/logistics/" element={<LogisticsPage />} />
      <Route path="/warehouses" element={<WarehousesLayout />}>
        <Route index element={<WarehousesListPage />} />
        <Route path="add" element={<AddWarehouseForm />} />
      </Route>
      <Route path="/warehouses/:id" element={<WarehouseDetailsPage />} />
      <Route path="/market" element={<MarketPage />} />
      <Route path="/market/:id" element={<MarketPurchase />} />
      <Route path="/energy" element={<EnergyStationsPage />} />
      <Route path="/energy/:id" element={<EnergyStationDetailsPage />} />
      <Route path="/energy/connect/:id" element={<ConnectEnterprisePage />} />
    </Routes>
  );
}
