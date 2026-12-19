import {
  addEdge,
  Background,
  type Connection,
  Controls,
  type Edge,
  EdgeChangeset,
  type Node,
  NodeChangeset,
  Panel,
  ReactFlow,
} from "@xyflow/react";
import { type ReactNode, useCallback, useRef, useState } from "react";
import "@xyflow/react/style.css";
import { useAppDispatch, useAppSelector } from "../../store/hook.ts";
import { Form, Modal } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import api from "../../utils/api.ts";
import {
  ConstructionCategory,
  type Facility,
  type LogisticsRoute,
  NodeType,
  type Warehouse,
} from "../../types/types.ts";
import {
  addRoute,
  removeRoute,
  updatePosition,
} from "../../store/slices/logistics-slice.ts";
import { resourceImages } from "../../data/resourcesImages.ts";
import axios, { type AxiosResponse } from "axios";
import AlertDismissible from "../../shared/ui/alert-dismissible.tsx";
import WarehouseNodeLabel from "./warehouse-node-label.tsx";

export default function LogisticsPage() {
  const facilities = useAppSelector(
    (state) => state.corporationSlice.facilities,
  );
  const energyStations = useAppSelector(
    (state) => state.corporationSlice.energyStations,
  );
  const warehouses = useAppSelector(
    (state) => state.corporationSlice.warehouses,
  );
  const logisticsRoutes = useAppSelector(
    (state) => state.logisticsSlice.routes,
  );
  const logisticsPositions = useAppSelector(
    (state) => state.logisticsSlice.positions,
  );

  const dispatch = useAppDispatch();

  const logisticRoutesEdge: Edge[] = logisticsRoutes.map((lr) => {
    return {
      id: lr.id,
      source: lr.sourceId,
      target: lr.targetId,
      label: lr.isActive === false ? "Inactive" : undefined,
    };
  });

  type LogisticsRow =
    | { nodeType: NodeType.Facility; items: Facility[] }
    | { nodeType: NodeType.Warehouse; items: Warehouse[] };

  type LogisticsNode = Node<
    | {
        nodeType: NodeType.Facility;
        label: ReactNode;
        equipmentCount: number;
      }
    | {
        nodeType: NodeType.Warehouse;
        name: string;
        label: ReactNode;
        capacity: number;
      }
  >;

  const makeRow = (row: LogisticsRow, y: number): LogisticsNode[] => {
    if (row.nodeType === NodeType.Warehouse) {
      return row.items.map((warehouse, index) => ({
        id: warehouse.id,
        position: { x: index * 240, y },
        style: { width: 220, padding: "6px 8px" },
        data: {
          nodeType: NodeType.Warehouse,
          name: warehouse.name,
          label: <WarehouseNodeLabel warehouseId={warehouse.id} />,
          capacity: warehouse.capacity,
        },
      }));
    }

    return row.items.map((facility, index) => {
      const resource = facility.recipe.outputResource;
      const image = resourceImages[resource.imageKey];

      return {
        id: facility.id,
        position: { x: index * 240, y },
        data: {
          nodeType: NodeType.Facility,
          name: facility.name,
          equipmentCount: facility.equipmentCount,
          label: (
            <div>
              <div className="fw-semibold">{facility.name}</div>
              <div className="d-flex align-items-center justify-content-center gap-1 mt-1">
                {image && (
                  <img
                    src={image}
                    alt=""
                    width={20}
                    height={20}
                    className="flex-shrink-0 object-fit-contain"
                  />
                )}
                <span>{resource.name}</span>
              </div>
            </div>
          ),
        },
      };
    });
  };

  const initialNodes = [
    ...makeRow(
      {
        nodeType: NodeType.Facility,
        items: [...facilities, ...energyStations],
      },
      0,
    ),
    ...makeRow({ nodeType: NodeType.Warehouse, items: warehouses }, 220),
  ];

  const applySavedPositions = (nodes: LogisticsNode[]): LogisticsNode[] => {
    return nodes.map((node) => {
      const savedPosition = logisticsPositions.find(
        (position) =>
          position.nodeId === node.id &&
          position.nodeType === node.data.nodeType,
      );

      if (!savedPosition) return node;

      return {
        ...node,
        position: { x: savedPosition.x, y: savedPosition.y },
      };
    });
  };

  const dragStartPosition = useRef<{
    nodeId: string;
    position: { x: number; y: number };
  } | null>(null);

  const [nodes, setNodes] = useState<LogisticsNode[]>(
    applySavedPositions(initialNodes),
  );
  const [edges, setEdges] = useState<Edge[]>(logisticRoutesEdge);
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(
    null,
  );
  const [connecting, setConnecting] = useState(false);
  const [selectedResourceIds, setSelectedResourceIds] = useState<string[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [showPowerAlert, setShowPowerAlert] = useState<boolean>(false);
  const [textAndTitlePowerAlert, setTextAndTitlePowerAlert] = useState<{
    text: string;
    title: string;
  }>({ text: "", title: "" });

  const onNodesChange = useCallback(
    (changes: NodeChangeset<LogisticsNode>) =>
      setNodes((nodesSnapshot) => changes.applyTo(nodesSnapshot)),
    [],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChangeset<Edge>) =>
      setEdges((edgesSnapshot) => changes.applyTo(edgesSnapshot)),
    [],
  );

  const onConnect = useCallback((connection: Connection) => {
    setPendingConnection(connection);
    setSelectedResourceIds([]);
  }, []);

  const onSelectionChange = useCallback(({ edges }: { edges: Edge[] }) => {
    setSelectedRouteId(edges[0]?.id ?? null);
  }, []);

  const sourceId = pendingConnection?.source;

  const sourceWarehouse = warehouses.find(
    (warehouse) => warehouse.id === sourceId,
  );

  const sourceFacility = facilities.find(
    (facility) => facility.id === sourceId,
  );

  const targetFacility = [...facilities, ...energyStations].find(
    (facility) => facility.id === pendingConnection?.target,
  );
  const availableResources =
    sourceWarehouse &&
    targetFacility &&
    targetFacility.category !== ConstructionCategory.Extraction
      ? sourceWarehouse.items
          .filter(
            (item) =>
              item.amount > 0 &&
              targetFacility.recipe.inputs.some(
                (input) => input.resource.id === item.resource.id,
              ),
          )
          .map((item) => item.resource)
      : sourceFacility && !targetFacility
        ? [sourceFacility.recipe.outputResource]
        : [];

  const targetNode = nodes.find(
    (node) => node.id === pendingConnection?.target,
  );

  const deleteRoute = async (id: string) => {
    try {
      const res: AxiosResponse<string> = await api.delete(
        `/api/logistics/routes/${id}`,
      );

      setEdges((currentEdges) => currentEdges.filter((edge) => edge.id !== id));

      dispatch(removeRoute(res.data));

      setSelectedRouteId((currentId) => (currentId === id ? null : currentId));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data === "not_found_route") {
        setShowPowerAlert(true);

        setTextAndTitlePowerAlert({
          title: "Route not found",
          text: "Route not found. Refresh the page and try again. If the problem persists, contact support.",
        });
      }

      if (
        axios.isAxiosError(err) &&
        err.response?.data === "error_find_route"
      ) {
        setShowPowerAlert(true);

        setTextAndTitlePowerAlert({
          title: "Route lookup failed",
          text: "Route not found. Refresh the page and try again. If the problem persists, contact support.",
        });
      }

      if (axios.isAxiosError(err) && err.response?.data === "error_request") {
        setShowPowerAlert(true);

        setTextAndTitlePowerAlert({
          title: "Invalid request",
          text: "Could not delete the route. Try again.",
        });
      }
    }
  };

  return (
    <>
      {showPowerAlert && (
        <AlertDismissible
          title={textAndTitlePowerAlert.title}
          text={textAndTitlePowerAlert.text}
          show={showPowerAlert}
          onClose={() => setShowPowerAlert(false)}
        />
      )}
      <div style={{ height: "calc(100dvh - 70px)", width: "100%" }}>
        <ReactFlow
          onNodeDragStart={(_event, node) => {
            dragStartPosition.current = {
              nodeId: node.id,
              position: { ...node.position },
            };
          }}
          onNodeDragStop={async (_event, node) => {
            const prevNode = dragStartPosition.current;
            await api
              .post("/api/logistics/positions", {
                nodeId: node.id,
                positionX: node.position.x,
                positionY: node.position.y,
                nodeType: node.data.nodeType,
              })
              .then(() => {
                dispatch(
                  updatePosition({
                    nodeId: node.id,
                    x: node.position.x,
                    y: node.position.y,
                    nodeType: node.data.nodeType,
                  }),
                );
              })
              .catch(() => {
                if (!prevNode) return;
                setNodes((currentNodes) =>
                  currentNodes.map((node) => {
                    if (node.id === prevNode.nodeId) {
                      return { ...node, position: prevNode.position };
                    }
                    return node;
                  }),
                );
              });
          }}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onEdgeClick={(_event, edge) => setSelectedRouteId(edge.id)}
          onSelectionChange={onSelectionChange}
          deleteKeyCode={null}
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          fitView
        >
          <Background />
          {selectedRouteId !== null && (
            <Panel className="w-auto" position="top-right">
              <Button
                type="button"
                variant="outline-danger"
                size="sm"
                onClick={() => deleteRoute(selectedRouteId)}
              >
                Delete route
              </Button>
            </Panel>
          )}
          <Controls />
        </ReactFlow>
      </div>
      {pendingConnection && (
        <Modal
          size="sm"
          centered
          show
          onHide={() => {
            if (!connecting) setPendingConnection(null);
          }}
        >
          <Modal.Header closeButton>Confirm connection</Modal.Header>
          <Modal.Body className={"text-center"}>
            {sourceWarehouse?.name ?? sourceFacility?.name} →{" "}
            {targetNode?.data.nodeType === NodeType.Warehouse
              ? targetNode.data.name
              : targetNode?.data.label}
            <Form.Group className="mt-3 text-start">
              <Form.Label>Resources to transport</Form.Label>

              {availableResources.length === 0 && (
                <p className="text-body-secondary">
                  No compatible resources are available for this connection.
                </p>
              )}
              {availableResources.map((resource) => (
                <Form.Check
                  key={resource.id}
                  id={`route-resource-${resource.id}`}
                  type="switch"
                  label={resource.name}
                  checked={selectedResourceIds.includes(resource.id)}
                  onChange={(event) => {
                    const isChecked = event.currentTarget.checked;

                    setSelectedResourceIds((currentIds) =>
                      isChecked
                        ? [...currentIds, resource.id]
                        : currentIds.filter((id) => id !== resource.id),
                    );
                  }}
                />
              ))}
            </Form.Group>
            <div className={"d-flex justify-content-around mt-3"}>
              <Button
                disabled={connecting || selectedResourceIds.length === 0}
                onClick={async () => {
                  setConnecting(true);
                  try {
                    const { data } = await api.post<{
                      newLogisticsRoute: LogisticsRoute;
                    }>("/api/logistics/routes", {
                      sourceId: pendingConnection.source,
                      sourceType: sourceWarehouse
                        ? NodeType.Warehouse
                        : NodeType.Facility,
                      targetId: pendingConnection.target,
                      targetType: targetNode?.data.nodeType,
                      resourceIds: selectedResourceIds,
                    });
                    setEdges((currentEdges) =>
                      addEdge(
                        { ...pendingConnection, id: data.newLogisticsRoute.id },
                        currentEdges,
                      ),
                    );
                    dispatch(
                      addRoute({
                        id: data.newLogisticsRoute.id,
                        sourceId: data.newLogisticsRoute.sourceId,
                        sourceType: data.newLogisticsRoute.sourceType,
                        targetId: data.newLogisticsRoute.targetId,
                        targetType: data.newLogisticsRoute.targetType,
                        resourceIds: data.newLogisticsRoute.resourceIds,
                      }),
                    );
                    setPendingConnection(null);
                  } catch (error) {
                    setPendingConnection(null);
                    setTextAndTitlePowerAlert({
                      title: "Could not create route",
                      text:
                        axios.isAxiosError(error) &&
                        [400, 409].includes(error.response?.status ?? 0) &&
                        typeof error.response?.data === "string"
                          ? error.response.data
                          : "Check the connection and try again.",
                    });
                    setShowPowerAlert(true);
                  } finally {
                    setConnecting(false);
                  }
                }}
              >
                Connect
              </Button>
              <Button
                disabled={connecting}
                onClick={() => setPendingConnection(null)}
              >
                Cancel
              </Button>
            </div>
          </Modal.Body>
        </Modal>
      )}
    </>
  );
}
