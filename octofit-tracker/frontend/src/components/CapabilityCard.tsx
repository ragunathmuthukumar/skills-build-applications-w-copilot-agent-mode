type Props = {
  title: string;
  description: string;
  loading?: boolean;
  error?: string;
  empty?: string;
  items?: string[];
};

export function CapabilityCard({ title, description, loading, error, empty, items }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {empty && <p>{empty}</p>}
        {items && <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>}
      </div>
    </section>
  );
}
