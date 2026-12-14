import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { MongoClient } from 'mongodb';

interface AppSettings {
  Port: number;
  AdressBookDatabase: {
    ConnectionString: string;
    DatabaseName: string;
    AdressBookCollectionName: string;
  };
}

const settingsPath = fileURLToPath(new URL('../appsettings.json', import.meta.url));
const settings = JSON.parse(readFileSync(settingsPath, 'utf8')) as AppSettings;
const { ConnectionString, DatabaseName, AdressBookCollectionName } =
  settings.AdressBookDatabase;
const { Port: port } = settings;
const client = new MongoClient(ConnectionString);

async function startServer(): Promise<void> {
  await client.connect();
  const contacts = client
    .db(DatabaseName)
    .collection(AdressBookCollectionName);
  const app = express();

  app.get('/contacts', async (_request, response) => {
    try {
      const allContacts = await contacts.find({}).toArray();
      response.json(allContacts);
    } catch (error) {
      console.error('Unable to retrieve contacts from MongoDB:', error);
      response.status(500).json({ error: 'Unable to retrieve contacts' });
    }
  });

  app.listen(port, () => {
    console.log(`Address book API listening on http://localhost:${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Unable to start address book API:', error);
  process.exitCode = 1;
});
