import { useAppSelector } from "../../store/hook.ts";
import { useState } from "react";
import TabEnergyView from "../tab-energy-view/tab-energy-view.tsx";
import TabEnergyStationsList from "../tab-energy-stations-list/tab-energy-stations-list.tsx";

export default function EnergyStations() {
  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );

  const [activeTab, setActiveTab] = useState("energy_stations");

  const tabsLabels = [
    { id: "view", label: "Обзор", element: <TabEnergyView /> },
    {
      id: "energy_stations",
      label: "Электростанции",
      element: <TabEnergyStationsList energyStations={energyStations} />,
    },
    {
      id: "consumers",
      label: "Потребители",
    },
    { id: "power_grid", label: "Энергосеть" },
  ];

  const currentTab = tabsLabels.find((tab) => tab.id === activeTab);
  const displayedElement = currentTab ? currentTab.element : null;

  const tabs = tabsLabels.map((tab) => {
    return (
      <button
        key={tab.id}
        onClick={() => {
          setActiveTab(tab.id);
        }}
        type="button"
        className={`btn btn-dark ${activeTab === "all" ? "mt-1 mb-1 me-1" : "m-1"} ${activeTab === tab.id ? "active" : ""}`}
      >
        {tab.label}
      </button>
    );
  });

  return (
    <div className="wrapper w-100">
      <div className="form-floating w-100">
        <input
          type="text"
          className="form-control"
          id="floatingInput"
          placeholder=" "
        />
        <label htmlFor="floatingInput">Поиск ...</label>
      </div>
      <div className="buttons">{tabs}</div>
      <div className="w-100">{displayedElement}</div>
    </div>
  );
}
