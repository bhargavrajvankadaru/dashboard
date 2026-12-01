'use client';

import { useEffect, useState } from 'react';

const emptyFilters = { service: '', region: '', from: '', to: '' };
const pageSize = 10;
const integer = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });
const calendar = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const day = (date) => calendar.format(new Date(date));
const format = (value, formatter) => value == null ? '—' : formatter.format(value);

function Traffic({ points }) {
  const [selected, setSelected] = useState(null);
  if (!points.length) return <p className="empty">No traffic in this selection.</p>;
  const active = points.find(({ date }) => date === selected) ?? points.at(-1);
  const max = Math.max(1, ...points.map(({ requests }) => requests));
  const labels = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];
  return (
    <>
      <p className="chart-detail"><strong>{integer.format(active.requests)}</strong> requests on {day(active.date)}</p>
      <div className="plot">
        <div className="axis" aria-hidden="true"><span>{compact.format(max)}</span><span>{compact.format(max / 2)}</span><span>0</span></div>
        <div className="bars" aria-label="Daily request counts">
          {points.map((point) => (
            <button key={point.date} type="button" className={point.date === active.date ? 'bar active' : 'bar'}
              aria-label={`${point.date}, ${integer.format(point.requests)} requests`}
              aria-pressed={point.date === active.date}
              onMouseEnter={() => setSelected(point.date)} onFocus={() => setSelected(point.date)}
              onClick={() => setSelected(point.date)}>
              <span style={{ height: `${point.requests / max * 100}%` }} />
            </button>
          ))}
        </div>
      </div>
      <div className="axis-dates" aria-hidden="true">{labels.map((index) => <span key={index}>{day(points[index].date)}</span>)}</div>
    </>
  );
}

export default function Dashboard() {
  const [draft, setDraft] = useState(emptyFilters);
  const [query, setQuery] = useState({ params: '', version: 0 });
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: '' });
  const [page, setPage] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/service-usage?${query.params}`, { signal: controller.signal });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? 'Could not retrieve usage data.');
        setResult(payload);
        setStatus({ loading: false, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) setStatus({ loading: false, error: error.message });
      }
    }
    load();
    return () => controller.abort();
  }, [query]);

  function apply(filters) {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    setStatus({ loading: true, error: '' });
    setPage(0);
    setQuery(({ version }) => ({ params: params.toString(), version: version + 1 }));
  }

  const change = ({ target: { name, value } }) => setDraft((previous) => ({ ...previous, [name]: value }));
  const options = result?.options;
  const summary = status.error ? null : result?.summary;
  const metrics = [
    ['Total requests', format(summary?.requests, integer), 'Requests across matching records'],
    ['Error rate', format(summary?.errorRate, percent), summary ? `${integer.format(summary.errors)} errors` : 'Errors per request'],
    ['Mean reported p95', summary?.meanReportedP95Ms == null ? '—' : `${Math.round(summary.meanReportedP95Ms)} ms`, 'Average of available row p95 values'],
    ['Net cost', format(summary?.costUsd, dollars), 'USD, including credits'],
  ];
  const rows = status.error ? [] : (result?.data ?? []);
  const first = page * pageSize;

  return (
    <>
      <header className="top">
        <div className="shell top-inner"><span className="brand"><span className="mark" aria-hidden="true"><i /><i /><i /></span> Dashboard</span><span className="source">Sample dataset</span></div>
      </header>
      <main className="shell">
        <div className="intro">
          <div><h1>Service usage</h1><p>Monitor request volume, reliability, latency, and cost.</p></div>
          {options && <p className="range">Dataset · {day(options.firstDate)}–{day(options.lastDate)}, {options.lastDate.slice(0, 4)}</p>}
        </div>

        <form className="panel filters" onSubmit={(event) => { event.preventDefault(); apply(draft); }}>
          <label>Service<select name="service" value={draft.service} onChange={change}><option value="">All services</option>{options?.services.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Region<select name="region" value={draft.region} onChange={change}><option value="">All regions</option>{options?.regions.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Start date<input name="from" type="date" value={draft.from} onChange={change} /></label>
          <label>End date<input name="to" type="date" value={draft.to} onChange={change} /></label>
          <div className="actions"><button className="primary" type="submit" disabled={status.loading}>Apply filters</button><button type="button" disabled={status.loading} onClick={() => { setDraft(emptyFilters); apply(emptyFilters); }}>Reset</button></div>
        </form>
        {status.error && <p className="message" role="alert">{status.error}</p>}
        <div className="results" aria-busy={status.loading}>
          <section className="metrics" aria-label="Usage metrics">
            {metrics.map(([name, value, detail]) => <article className="panel metric" key={name}><h2>{name}</h2><strong>{value}</strong><p>{detail}</p></article>)}
          </section>
          <section className="panel chart" aria-labelledby="traffic-title">
            <h2 id="traffic-title">Request volume</h2>
            {result && !status.error ? <Traffic points={result.daily} /> : <p className="empty">{status.loading ? 'Loading traffic…' : 'Traffic unavailable.'}</p>}
          </section>
          <section className="panel records" aria-labelledby="record-title">
            <div className="section-head"><h2 id="record-title">Usage records</h2><span aria-live="polite">{status.loading ? 'Loading…' : status.error ? 'Unavailable' : `${integer.format(rows.length)} records`}</span></div>
            {rows.length ? <>
              <div className="table-wrap" tabIndex={0} role="region" aria-label="Usage records table">
                <table>
                  <thead><tr>{['Date', 'Service', 'Region', 'Requests', 'Errors', 'p95 latency', 'Cost (USD)'].map((title) => <th scope="col" key={title}>{title}</th>)}</tr></thead>
                  <tbody>{rows.slice(first, first + pageSize).map((row, index) => (
                    <tr key={first + index}><td>{row.date}</td><td className="service">{row.service}</td><td>{row.region}</td><td>{integer.format(row.requests)}</td><td>{integer.format(row.errors)}</td><td>{row.p95_ms == null ? '—' : `${row.p95_ms} ms`}</td><td>{dollars.format(row.cost_usd)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
              <div className="pagination">
                <span aria-live="polite">{first + 1}–{Math.min(first + pageSize, rows.length)} of {rows.length}</span>
                <div className="actions"><button type="button" disabled={status.loading || page === 0} onClick={() => setPage(page - 1)}>Previous</button><button type="button" disabled={status.loading || first + pageSize >= rows.length} onClick={() => setPage(page + 1)}>Next</button></div>
              </div>
            </> : <p className="empty">{status.loading ? 'Loading usage records…' : status.error ? 'Usage records unavailable.' : 'No records match these filters.'}</p>}
          </section>
        </div>
      </main>
    </>
  );
}
