import { Link } from "react-router";
import Accordion from "react-bootstrap/Accordion";
import { useAppSelector } from "../../store/hook.ts";
import { NodeType } from "../../types/types.ts";

import OverviewDeliveriesTable, {
  type ResourceDeliveries,
} from "./overview-deliveries-table.tsx";

const previewCount = 3;

export default function OverviewResources() {
  const { routes } = useAppSelector((state) => state.logisticsSlice);
  const { resources } = useAppSelector((state) => state.gameSlice);
  const { enterprises, energyStations, warehouses } = useAppSelector(
    (state) => state.corporationSlice,
  );

  const enterpriseNodes = [...enterprises, ...energyStations];

  const deliveries: ResourceDeliveries[] = resources.map((r) => {
    const filteredRoutes = routes.filter((route) =>
      route.resourceIds.includes(r.id),
    );

    const totalResourceExtraction = enterprises
      .filter((e) => e.recipe.outputResource.id === r.id)
      .reduce(
        (acc, el) => acc + el.equipmentCount * el.equipment.productionPerSecond,
        0,
      );

    const logisticsRoutes = filteredRoutes.map((route) => {
      let source = null;
      let target = null;

      if (route.sourceType === NodeType.Enterprise)
        source = enterpriseNodes.find((e) => e.id === route.sourceId);
      if (route.sourceType === NodeType.Warehouse)
        source = warehouses.find((w) => w.id === route.sourceId);
      if (route.targetType === NodeType.Enterprise)
        target = enterpriseNodes.find((e) => e.id === route.targetId);
      if (route.targetType === NodeType.Warehouse)
        target = warehouses.find((w) => w.id === route.targetId);

      return {
        source: source?.name ?? route.sourceId,
        target: target?.name ?? route.targetId,
        amount: totalResourceExtraction,
      };
    });

    return {
      resource: r,
      routes: logisticsRoutes,
    };
  });

  const resourcesWithRoutes = deliveries.filter(
    (delivery) => delivery.routes.length > 0,
  );
  const visibleDeliveries = resourcesWithRoutes.slice(0, previewCount);
  const remainingDeliveries = resourcesWithRoutes.slice(previewCount);

  return (
    <section className="card mb-3" aria-labelledby="overview-deliveries">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0" id="overview-deliveries">
            Поступления ресурсов
          </h2>
          <Link to="/warehouses" className="text-decoration-none">
            Все склады
          </Link>
        </div>
        <OverviewDeliveriesTable resources={visibleDeliveries} />
        {remainingDeliveries.length > 0 && (
          <Accordion className="mt-3">
            <Accordion.Item eventKey="remaining-resources">
              <Accordion.Header>
                Остальные ресурсы ({remainingDeliveries.length})
              </Accordion.Header>
              <Accordion.Body>
                <OverviewDeliveriesTable resources={remainingDeliveries} />
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        )}
      </div>
    </section>
  );
}
