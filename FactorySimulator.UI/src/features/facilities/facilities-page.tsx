import "./facilities-page.css";
import { constructionImages } from "../../data/constructionImages.ts";
import { NavLink } from "react-router";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import Badge from "react-bootstrap/Badge";
import { useState } from "react";
import {
  type Facility,
  FacilityStatus,
  statusBadge,
  statusLabel,
} from "../../types/types.ts";
import api from "../../utils/api.ts";
import { removeFacility } from "../../store/slices/corporation-slice.ts";
import type { AxiosResponse } from "axios";
import axios from "axios";
import AlertDismissible from "../../shared/ui/alert-dismissible.tsx";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";

export default function FacilitiesPage() {
  const facilities = useAppSelector(
    (state) => state.corporationSlice.facilities,
  );

  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = useState("all");
  const [showPowerAlert, setShowPowerAlert] = useState<boolean>(false);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const deleteFacility = async (id: string) => {
    try {
      const res: AxiosResponse<{ id: string }> = await api.delete(
        `/api/corporation/facilities/${id}`,
      );
      dispatch(removeFacility(res.data.id));
    } catch (err) {
      if (
        axios.isAxiosError(err) &&
        err.response?.data === "facility_has_routes"
      ) {
        setShowPowerAlert(true);
      }
    }
  };

  const facilitiesList = (facilities: Facility[]) =>
    facilities
      .toSorted((a, b) => {
        return a.name.localeCompare(b.name, "en", { numeric: true });
      })
      .map((facility) => {
        const image = constructionImages[facility.construction.imageKey];
        return (
          <div key={facility.id} className="card" style={{ width: "18 rem" }}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div className="d-flex flex-column align-items-start gap-2 text-break">
                  <h5 className="card-title mb-0">{facility.name}</h5>
                  <Badge
                    bg={statusBadge[facility.status]}
                    className="mw-100 text-wrap text-start"
                  >
                    {statusLabel[facility.status]}
                  </Badge>
                  <h6 className="card-subtitle mt-1 mb-0 text-body-secondary">
                    {facility.recipe.name}
                  </h6>
                </div>
                {image && (
                  <img
                    src={image}
                    alt=""
                    width={76}
                    height={76}
                    className="object-fit-contain rounded flex-shrink-0"
                  />
                )}
              </div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between">
                  <span>Equipment</span>{" "}
                  <span className="fw-bold">
                    {facility.equipmentCount}
                  </span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Employees</span>{" "}
                  <span className="fw-bold">{facility.employees}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Production</span>{" "}
                  <span className="fw-bold">
                    {facility.equipmentCount * 2} units/s
                  </span>
                </li>
              </ul>
              <div className="d-flex justify-content-between flex-wrap gap-2 mt-5">
                <NavLink
                  to={`/facilities/${facility.id}`}
                  className="btn btn-primary"
                >
                  Details
                </NavLink>
                <Button
                  type="button"
                  variant="outline-danger"
                  onClick={() =>
                    setPendingDelete({
                      id: facility.id,
                      name: facility.name,
                    })
                  }
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        );
      });

  const operationalFacilities = facilities.filter((facility) => {
    return facility.status === FacilityStatus.Operational;
  });

  const underConstructionFacilities = facilities.filter((facility) => {
    return facility.status === FacilityStatus.UnderConstruction;
  });

  const pausedFacilities = facilities.filter((facility) => {
    return facility.status === FacilityStatus.Paused;
  });

  const noResourcesFacilities = facilities.filter((facility) => {
    return facility.status === FacilityStatus.NoResources;
  });

  const awaitingPowerConnectionFacilities = facilities.filter(
    (facility) => {
      return facility.status === FacilityStatus.AwaitingPowerConnection;
    },
  );

  const tabs = [
    { id: "all", label: "All facilities", facilities },
    {
      id: "operational",
      label: "Running",
      facilities: operationalFacilities,
    },
    {
      id: "under_construction",
      label: "Under construction",
      facilities: underConstructionFacilities,
    },

    { id: "paused", label: "Paused", facilities: pausedFacilities },
    {
      id: "no_resources",
      label: "Out of resources",
      facilities: noResourcesFacilities,
    },
    {
      id: "awaitingPowerConnection",
      label: "Awaiting connection",
      facilities: awaitingPowerConnectionFacilities,
    },
  ];

  const currentTab = tabs.find((tab) => tab.id === activeTab);
  const displayedFacilities = currentTab
    ? currentTab.facilities
    : facilities;

  const buttons = tabs.map((tab) => {
    return (
      <button
        key={tab.id}
        onClick={() => {
          setActiveTab(tab.id);
        }}
        type="button"
        className={`btn btn-dark mt-1 mb-1 me-1 ${activeTab === tab.id ? "active" : ""}`}
      >
        {tab.label} <Badge bg="secondary">{tab.facilities.length}</Badge>
      </button>
    );
  });

  return (
    <>
      <Modal
        show={pendingDelete !== null}
        onHide={() => setPendingDelete(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete facility?</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          “{pendingDelete?.name}” will be permanently deleted.
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={() => {
              if (pendingDelete === null) return;

              const { id } = pendingDelete;
              setPendingDelete(null);
              void deleteFacility(id);
            }}
          >
            Confirm deletion
          </Button>
        </Modal.Footer>
      </Modal>
      {showPowerAlert && (
        <AlertDismissible
          title="Route still connected"
          text="Remove all routes connected to this facility before deleting it."
          show={showPowerAlert}
          setShow={setShowPowerAlert}
        />
      )}
      <div className="wrapper">
        <div className="form-floating w-100">
          <input
            type="text"
            className="form-control"
            id="floatingInput"
            placeholder=" "
          />
          <label htmlFor="floatingInput">Search facilities…</label>
        </div>
        <div className="buttons">{buttons}</div>
        <div className="cards construction-cards">
          {facilitiesList(displayedFacilities)}
        </div>
      </div>
    </>
  );
}
