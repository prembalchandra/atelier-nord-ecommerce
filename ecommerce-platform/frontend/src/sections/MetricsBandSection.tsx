import type { MetricsBandSection as MetricsBandData } from '@/types/strapi';

export function MetricsBandSection({ data }: { data: MetricsBandData }) {
  if (data.isVisible === false || !data.items || data.items.length === 0) return null;

  return (
    <section className="metrics-band" aria-label="Studio benchmarks">
      <div className="container">
        <div className="metrics-grid">
          {data.items.map((item, idx) => (
            <div key={`${item.value}-${idx}`} className="metric-item">
              <span className="metric-value">{item.value}</span>
              <span className="metric-label">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
