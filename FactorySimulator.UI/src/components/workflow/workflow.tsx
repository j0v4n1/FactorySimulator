import { Route, Routes } from "react-router";
import Constructions from "../constructions/constructions.tsx";
import View from "../view/view.tsx";
import Construction from "../construction/construction.tsx";
import Enterprises from "../enterprises/enterprises.tsx";
import Enterprise from "../enterprise/enterprise.tsx";
import Warehouses from "../warehouses/warehouses.tsx";
import Warehouse from "../warehouse/warehouse.tsx";
import Deposits from "../deposits/deposits.tsx";
import Deposit from "../deposit/deposit.tsx";
import EnergyStations from "../energy-stations/energy-stations.tsx";
import WarehousesList from "../warehouses-list/warehouses-list.tsx";
import AddWarehouseForm from "../add-warehouse-form/add-warehouse-form.tsx";
import EnergyStation from "../energy-station/energy-station.tsx";
import ConnectEnterprise from "../connect-enterprise/connect-enterprise.tsx";
import Logistics from "../logistics/logistics.tsx";

export default function Workflow() {
  return (
    <Routes>
      <Route path="/" element={<View />} />
      <Route path="/enterprises" element={<Enterprises />} />
      <Route path="/enterprises/:id" element={<Enterprise />} />
      <Route path="/construction" element={<Constructions />} />
      <Route path="/construction/:id" element={<Construction />} />
      <Route path="/deposits/*" element={<Deposits />} />
      <Route path="/deposits/:id" element={<Deposit />} />
      <Route path="/logistics/" element={<Logistics />} />
      <Route path="/warehouses" element={<Warehouses />}>
        <Route index element={<WarehousesList />} />
        <Route path="add" element={<AddWarehouseForm />} />
      </Route>
      <Route path="/warehouses/:id" element={<Warehouse />} />
      <Route path="/energy" element={<EnergyStations />} />
      <Route path="/energy/:id" element={<EnergyStation />} />
      <Route path="/energy/connect/:id" element={<ConnectEnterprise />} />
    </Routes>
  );
}
