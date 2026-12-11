import { formatNumber } from "../../utils/common-fn.ts";

const financeByMonth = [
  { month: "Янв", income: 520_000, expenses: 380_000 },
  { month: "Фев", income: 610_000, expenses: 420_000 },
  { month: "Мар", income: 690_000, expenses: 530_000 },
  { month: "Апр", income: 640_000, expenses: 710_000 },
  { month: "Май", income: 815_000, expenses: 585_000 },
  { month: "Июн", income: 920_000, expenses: 650_000 },
];

const tickStep = 250_000;
const highestAmount = Math.max(
  ...financeByMonth.map(({ income, expenses }) => Math.max(income, expenses)),
);
const chartMax = Math.max(tickStep, Math.ceil(highestAmount / tickStep) * tickStep);
const axisTicks = Array.from({ length: 5 }, (_, index) => chartMax * (1 - index / 4));

export default function OverviewFinanceChart() {
  return (
    <section className="card mb-3" aria-labelledby="overview-finances">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h2 className="h5 mb-0" id="overview-finances">Доходы и расходы</h2>
          <ul className="list-unstyled d-flex gap-3 mb-0 small">
            <li className="d-flex align-items-center gap-2">
              <span className="overview-status-dot bg-success" aria-hidden="true" />
              Доходы
            </li>
            <li className="d-flex align-items-center gap-2">
              <span className="overview-status-dot bg-warning" aria-hidden="true" />
              Расходы
            </li>
          </ul>
        </div>

        <div className="overview-finance-chart">
          <div className="overview-finance-axis small text-body-secondary" aria-hidden="true">
            {axisTicks.map((value) => (
              <span key={value}>{formatNumber(value / 1_000)} тыс. ₽</span>
            ))}
          </div>
          <ul className="overview-finance-months list-unstyled mb-0">
            {financeByMonth.map(({ month, income, expenses }) => {
              const amounts = `Доходы: ${formatNumber(income)} ₽, расходы: ${formatNumber(expenses)} ₽`;
              return (
                <li className="overview-finance-month" key={month} title={amounts}>
                  <div className="overview-finance-bars" aria-hidden="true">
                    <span className="bg-success" style={{ height: `${income / chartMax * 100}%` }} />
                    <span className="bg-warning" style={{ height: `${expenses / chartMax * 100}%` }} />
                  </div>
                  <span className="small text-body-secondary">{month}</span>
                  <span className="visually-hidden"> {amounts}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
