# Address Book API

Small Express API written in TypeScript. It reads the MongoDB connection
settings from `appsettings.json` and exposes these endpoints:

- `GET /contacts` returns every contact, with MongoDB `_id` exposed as `id`.
- `POST /contacts` inserts a contact and returns `201` with its generated `id`.
  It returns `409` when a contact with the same `nome` and `cognome` already exists.
- `POST /contacts/saintday` updates a contact's `dataOnomastico` by MongoDB ID
  and publishes an `Onomastico` event.
- `PATCH /contacts/:id` updates the supplied contact fields.
- `DELETE /contacts/:id` deletes the contact.

Contact fields accepted by `POST` and `PATCH` are `nome`, `cognome`,
`dataNascita`, `luogoNascita`, `email`, `sesso`, `tel`, `cell`, and
`dataOnomastico`. Each field must be a string, except `dataOnomastico`, which
may also be `null`.

After a successful `POST /contacts`, the API publishes a persistent birthday
event to the durable topic exchange configured by `RabbitSettings.EventExchange`,
using `RabbitSettings.EventRoutingKey`. The message includes the current date
as `timestamp`, and the MongoDB contact ID, `dataNascita`, and contact name in
`data`. A contact created without `nome`, `cognome`, or `dataNascita` is
rejected because those fields are required for the event. A RabbitMQ publish
failure returns `502` and includes the contact ID, since the MongoDB insert has
already completed.

`POST /contacts/saintday` expects `eventID` (the MongoDB `_id`) and
`dataOnomastico` in `YYYY-MM-DD` format. A RabbitMQ publish failure returns
`502`; the date update has already completed.

Run the API from this directory:

```sh
cp appsettings.example.json appsettings.json
# Set the MongoDB and RabbitSettings values in appsettings.json.
npm install
npm run dev
```

The server listens on the port configured by `Port` in `appsettings.json`
(`3005` by default).

Add the frontend origins allowed to call the API to the `AllowedOrigins` array
in `appsettings.json`.

## Centralized logging

The API writes structured Pino logs to the console and exports them in batches
over OTLP/HTTP to Grafana Alloy. The OpenTelemetry resource uses
`service.name=address-book-api` by default. Configure the deployment with:

```sh
OTEL_SERVICE_NAME=address-book-api
OTEL_EXPORTER_OTLP_ENDPOINT=http://<ALLOY_HOST>:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=development,service.version=1.0.0
LOG_LEVEL=info
```

The OTLP exporter appends the standard `/v1/logs` path. `LOG_LEVEL` is optional;
Pino defaults to `info`. The service continues serving requests if Alloy is
unavailable, but logs may be lost if the bounded export buffer fills. On
`SIGINT` or `SIGTERM`, the API closes its server connections and flushes
pending logs during shutdown.

Endpoint logs include operation names, outcomes, and safe error types. They do
not include contact fields, request bodies, credentials, or full RabbitMQ
messages.
