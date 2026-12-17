# Address Book API

Small Express API written in TypeScript. It reads the MongoDB connection
settings from `appsettings.json` and exposes one endpoint:

- `GET /contacts` returns every document in the configured contacts collection.

Run the API from this directory:

```sh
cp appsettings.example.json appsettings.json
# Set AdressBookDatabase.ConnectionString in appsettings.json.
npm install
npm run dev
```

The server listens on the port configured by `Port` in `appsettings.json`
(`3005` by default).

Add the frontend origins allowed to call the API to the `AllowedOrigins` array
in `appsettings.json`.
