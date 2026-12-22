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
