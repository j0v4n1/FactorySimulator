const attention = [
  {
    name: "Рудодобывающее предприятие №4",
    status: "Нет ресурсов",
    badge: "text-bg-danger",
  },
  {
    name: "Водозаборная станция №3",
    status: "Ожидает подключения",
    badge: "text-bg-warning",
  },
];

export default function OverviewAttention() {
  return (
    <section className="card" aria-labelledby="overview-attention">
      <div className="card-body">
        <h2 className="h5 mb-3" id="overview-attention">
          Требуют внимания
        </h2>
        <ul className="list-group list-group-flush">
          {attention.map(({ name, status, badge }) => (
            <li
              className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-0"
              key={name}
            >
              <span>{name}</span>
              <span className={`badge ${badge}`}>{status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
