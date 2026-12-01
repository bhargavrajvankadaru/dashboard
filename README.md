# Dashboard

A single-page Next.js dashboard for the included service-usage sample.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production check, run `npm run build` followed by `npm start`.

## API

`GET /api/service-usage` returns matching records in `data`, available filter values in `options`, aggregate metrics in `summary`, and daily request totals in `daily`.

| Parameter | Behavior |
| --- | --- |
| `service` | Optional case-insensitive service name |
| `region` | Optional case-insensitive region name |
| `from` | Optional inclusive start date in YYYY-MM-DD format |
| `to` | Optional inclusive end date in YYYY-MM-DD format |

For example, `/api/service-usage?service=payments-api&region=ap-south-1&from=2026-10-10&to=2026-10-20`. Invalid dates and reversed date ranges return HTTP 400. A valid filter with no matches returns an empty result.

The source file is included as supplied. The API canonicalizes service-name casing and includes every source row, including one exact duplicate. Error rate divides total errors by total requests. Mean reported p95 averages available row-level percentiles and cannot be used as a combined request-level percentile. Net cost includes negative amounts.
