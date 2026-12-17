import "./enterprises-page.css";
import { NavLink } from "react-router";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import Badge from "react-bootstrap/Badge";
import { useState } from "react";
import {
  type Enterprise,
  EnterpriseStatus,
  statusBadge,
  statusLabel,
} from "../../types/types.ts";
import api from "../../utils/api.ts";
import { removeEnterprise } from "../../store/slices/corporation-slice.ts";
import type { AxiosResponse } from "axios";
import axios from "axios";
import AlertDismissible from "../../shared/ui/alert-dismissible.tsx";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";

export default function EnterprisesPage() {
  const enterprises = useAppSelector(
    (state) => state.corporationSlice.enterprises,
  );

  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = useState("all");
  const [showPowerAlert, setShowPowerAlert] = useState<boolean>(false);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const deleteEnterprise = async (id: string) => {
    try {
      const res: AxiosResponse<{ id: string }> = await api.delete(
        `/api/corporation/enterprises/${id}`,
      );
      dispatch(removeEnterprise(res.data.id));
    } catch (err) {
      if (
        axios.isAxiosError(err) &&
        err.response?.data === "enterprise_has_routes"
      ) {
        setShowPowerAlert(true);
      }
    }
  };

  const enterprisesList = (enterprises: Enterprise[]) =>
    enterprises
      .toSorted((a, b) => {
        return a.name.localeCompare(b.name, "en", { numeric: true });
      })
      .map((enterprise) => {
        return (
          <div key={enterprise.id} className="card" style={{ width: "18 rem" }}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex flex-column align-items-start gap-2 mb-3">
                  <h5 className="card-title mb-0">{enterprise.name}</h5>
                  <Badge
                    bg={statusBadge[enterprise.status]}
                    className="mw-100 text-wrap text-start"
                  >
                    {statusLabel[enterprise.status]}
                  </Badge>
                </div>
              </div>
              <h6 className="card-subtitle mb-2 text-body-secondary">
                {enterprise.recipe.name}
              </h6>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between">
                  <span>Equipment</span>{" "}
                  <span className="fw-bold">
                    {enterprise.equipmentCount}
                  </span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Employees</span>{" "}
                  <span className="fw-bold">{enterprise.employees}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Production</span>{" "}
                  <span className="fw-bold">
                    {enterprise.equipmentCount * 2} units/s
                  </span>
                </li>
              </ul>
              <div className="d-flex justify-content-between flex-wrap gap-2 mt-5">
                <NavLink
                  to={`/enterprises/${enterprise.id}`}
                  className="btn btn-primary"
                >
                  Details
                </NavLink>
                <Button
                  type="button"
                  variant="outline-danger"
                  onClick={() =>
                    setPendingDelete({
                      id: enterprise.id,
                      name: enterprise.name,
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

  const operationalEnterprises = enterprises.filter((enterprise) => {
    return enterprise.status === EnterpriseStatus.Operational;
  });

  const underConstructionEnterprises = enterprises.filter((enterprise) => {
    return enterprise.status === EnterpriseStatus.UnderConstruction;
  });

  const pausedEnterprises = enterprises.filter((enterprise) => {
    return enterprise.status === EnterpriseStatus.Paused;
  });

  const noResourcesEnterprises = enterprises.filter((enterprise) => {
    return enterprise.status === EnterpriseStatus.NoResources;
  });

  const awaitingPowerConnectionEnterprises = enterprises.filter(
    (enterprise) => {
      return enterprise.status === EnterpriseStatus.AwaitingPowerConnection;
    },
  );

  const tabs = [
    { id: "all", label: "All facilities", enterprises },
    {
      id: "operational",
      label: "Running",
      enterprises: operationalEnterprises,
    },
    {
      id: "under_construction",
      label: "Under construction",
      enterprises: underConstructionEnterprises,
    },

    { id: "paused", label: "Paused", enterprises: pausedEnterprises },
    {
      id: "no_resources",
      label: "Out of resources",
      enterprises: noResourcesEnterprises,
    },
    {
      id: "awaitingPowerConnection",
      label: "Awaiting connection",
      enterprises: awaitingPowerConnectionEnterprises,
    },
  ];

  const currentTab = tabs.find((tab) => tab.id === activeTab);
  const displayedEnterprises = currentTab
    ? currentTab.enterprises
    : enterprises;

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
        {tab.label} <Badge bg="secondary">{tab.enterprises.length}</Badge>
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
              void deleteEnterprise(id);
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
          {enterprisesList(displayedEnterprises)}
        </div>
      </div>
    </>
  );
}
