# Dashboard

A single-page Next.js dashboard for the included service-usage sample.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production check, run `npm run build` followed by `npm start`.

## Tests

Run `npm test` to build the app and verify filtering, pagination, and aggregate totals through the service usage API.

## API

`GET /api/service-usage` returns one page of matching records in `data`, pagination metadata in `pagination`, and available filter values in `options`. The `summary` metrics and `daily` request totals cover all matching records.

| Parameter | Behavior |
| --- | --- |
| `service` | Optional case-insensitive service name |
| `region` | Optional case-insensitive region name |
| `from` | Optional inclusive start date in YYYY-MM-DD format |
| `to` | Optional inclusive end date in YYYY-MM-DD format |
| `page` | Optional 1-based page number. Defaults to 1. |
| `pageSize` | Optional records per page, from 1 to 100. Defaults to 10. |

For example, `/api/service-usage?service=payments-api&region=ap-south-1&from=2026-10-10&to=2026-10-20&page=2&pageSize=5`.

Records are filtered and sorted before pagination. The response includes `page`, `pageSize`, `totalItems`, and `totalPages` in `pagination`. A page beyond the available results returns an empty `data` array with the same totals. A filter with no matches has zero items and zero pages. Invalid dates, reversed date ranges, and invalid pagination parameters return HTTP 400.

The source file is included as supplied. The API canonicalizes service-name casing and includes every source row, including one exact duplicate. Error rate divides total errors by total requests. Mean reported p95 averages available row-level percentiles and cannot be used as a combined request-level percentile. Net cost includes negative amounts.
