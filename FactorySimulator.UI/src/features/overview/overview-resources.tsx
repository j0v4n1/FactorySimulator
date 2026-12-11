import { Link } from "react-router";
import Accordion from "react-bootstrap/Accordion";
import Table from "react-bootstrap/Table";
import { resourceImages } from "../../data/resourcesImages.ts";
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

const deposits = [
  {
    name: "Северное угольное месторождение",
    resource: coal,
    extracted: 960,
    remaining: 2_460_000,
    total: 3_000_000,
  },
  {
    name: "Восточный водозабор",
    resource: water,
    extracted: 620,
    remaining: 3_280_000,
    total: 4_000_000,
  },
  {
    name: "Железорудный карьер",
    resource: ironOre,
    extracted: 740,
    remaining: 172_000,
    total: 2_500_000,
  },
  {
    name: "Южное медное месторождение",
    resource: copperOre,
    extracted: 0,
    remaining: 1_800_000,
    total: 1_800_000,
  },
];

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

function ResourceLabel({ name, imageKey }: { name: string; imageKey: string }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 text-nowrap">
      <img src={resourceImages[imageKey]} width={24} height={24} alt="" />
      {name}
    </span>
  );
}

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
                  <ResourceLabel {...resource} />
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
    <>
      <section className="card mb-3" aria-labelledby="overview-deposits">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h5 mb-0" id="overview-deposits">Месторождения</h2>
            <Link to="/deposits" className="text-decoration-none">Все месторождения</Link>
          </div>
          <Table responsive className="align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Месторождение</th>
                <th scope="col">Ресурс</th>
                <th scope="col" className="text-end">Добыто за игровой час</th>
                <th scope="col" className="text-end">Остаток / всего</th>
              </tr>
            </thead>
            <tbody>
              {deposits.map(({ name, resource, extracted, remaining, total }) => (
                <tr key={name}>
                  <th scope="row" className="fw-normal">{name}</th>
                  <td><ResourceLabel {...resource} /></td>
                  <td className="text-end text-nowrap">{formatNumber(extracted)} ед.</td>
                  <td className="text-end text-nowrap">
                    {formatNumber(remaining)} / {formatNumber(total)} ед.
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </section>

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
    </>
  );
}
