import { Link } from "react-router";
import Accordion from "react-bootstrap/Accordion";
import Table from "react-bootstrap/Table";
import OverviewResourceLabel from "./overview-resource-label.tsx";
import { formatNumber } from "../../utils/common-fn.ts";

const coal = { name: "Уголь", imageKey: "coal" };
const water = { name: "Вода", imageKey: "water" };
const ironOre = { name: "Железная руда", imageKey: "iron_ore" };
const copperOre = { name: "Медная руда", imageKey: "cooper_ore" };
const ironPlate = { name: "Железная плита", imageKey: "iron_plate" };
const boards = { name: "Доски", imageKey: "wooden_boards" };

type ResourceDeliveries = {
  resource: { name: string; imageKey: string };
  routes: { source: string; target: string; amount: number }[];
};

const deliveries: ResourceDeliveries[] = [
  {
    resource: coal,
    routes: [
      { source: "Угольный разрез №4", target: "Северный склад", amount: 960 },
      { source: "Северный склад", target: "ТЭС №2", amount: 520 },
    ],
  },
  {
    resource: water,
    routes: [
      { source: "Водозаборная станция №3", target: "Центральный склад", amount: 620 },
      { source: "Центральный склад", target: "ТЭС №2", amount: 450 },
    ],
  },
  {
    resource: ironOre,
    routes: [
      { source: "Рудодобывающее предприятие №1", target: "Производственный склад", amount: 740 },
      { source: "Производственный склад", target: "Металлургический завод №1", amount: 480 },
    ],
  },
  {
    resource: ironPlate,
    routes: [
      { source: "Металлургический завод №1", target: "Производственный склад", amount: 310 },
    ],
  },
  {
    resource: copperOre,
    routes: [
      { source: "Медный карьер №2", target: "Северный склад", amount: 180 },
    ],
  },
  {
    resource: boards,
    routes: [
      { source: "Лесопилка №1", target: "Центральный склад", amount: 240 },
    ],
  },
];

const previewCount = 3;
const visibleDeliveries = deliveries.slice(0, previewCount);
const remainingDeliveries = deliveries.slice(previewCount);

function DeliveriesTable({ resources }: { resources: ResourceDeliveries[] }) {
  return (
    <Table responsive className="align-middle mb-0">
      <thead>
        <tr>
          <th scope="col">Ресурс</th>
          <th scope="col">Откуда</th>
          <th scope="col">Куда</th>
          <th scope="col" className="text-end">Поступило за игровой час</th>
        </tr>
      </thead>
      {resources.map(({ resource, routes }) => (
        <tbody key={resource.imageKey}>
          {routes.map(({ source, target, amount }, index) => (
            <tr key={`${source}:${target}`}>
              {index === 0 && (
                <th scope="rowgroup" rowSpan={routes.length} className="fw-normal">
                  <OverviewResourceLabel {...resource} />
                </th>
              )}
              <td>{source}</td>
              <td>{target}</td>
              <td className="text-end text-nowrap">{formatNumber(amount)} ед.</td>
            </tr>
          ))}
        </tbody>
      ))}
    </Table>
  );
}

export default function OverviewResources() {
  return (
    <section className="card mb-3" aria-labelledby="overview-deliveries">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0" id="overview-deliveries">Поступления ресурсов</h2>
          <Link to="/warehouses" className="text-decoration-none">Все склады</Link>
        </div>
        <DeliveriesTable resources={visibleDeliveries} />
        {remainingDeliveries.length > 0 && (
          <Accordion className="mt-3">
            <Accordion.Item eventKey="remaining-resources">
              <Accordion.Header>
                Остальные ресурсы ({remainingDeliveries.length})
              </Accordion.Header>
              <Accordion.Body>
                <DeliveriesTable resources={remainingDeliveries} />
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        )}
      </div>
    </section>
  );
}
