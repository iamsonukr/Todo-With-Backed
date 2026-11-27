const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Done" },
];

export default function FilterBar({ filter, onChange, counts }) {
  return (
    <div className="filter-bar" role="tablist">
      {FILTERS.map(({ key, label }) => (
        <button
          key={key}
          role="tab"
          aria-selected={filter === key}
          className={filter === key ? "active" : ""}
          onClick={() => onChange(key)}
        >
          {label} <span className="count">{counts[key]}</span>
        </button>
      ))}
    </div>
  );
}
