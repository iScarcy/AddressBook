import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import { createApp } from './app.js';
import {
  ContactMessagePublisher,
  type RabbitSettings,
} from './rabbit/contact-message-publisher.js';
import { ContactService } from './services/contact-service.js';

interface AppSettings {
  Port: number;
  AllowedOrigins: string[];
  AdressBookDatabase: {
    ConnectionString: string;
    DatabaseName: string;
    AdressBookCollectionName: string;
  };
  RabbitSettings: RabbitSettings;
}

const settingsPath = fileURLToPath(new URL('../appsettings.json', import.meta.url));
const settings = JSON.parse(readFileSync(settingsPath, 'utf8')) as AppSettings;
const { ConnectionString, DatabaseName, AdressBookCollectionName } =
  settings.AdressBookDatabase;
const client = new MongoClient(ConnectionString);

async function startServer(): Promise<void> {
  await client.connect();
  const contacts = client
    .db(DatabaseName)
    .collection(AdressBookCollectionName);
  const contactService = new ContactService(contacts);
  const contactMessagePublisher = new ContactMessagePublisher(
    settings.RabbitSettings,
  );
  const app = createApp({
    allowedOrigins: settings.AllowedOrigins,
    contactService,
    contactMessagePublisher,
    rabbitRoutingKeys: {
      EventRoutingKey: settings.RabbitSettings.EventRoutingKey,
      EventUpdatedRoutingKey: settings.RabbitSettings.EventUpdatedRoutingKey,
    },
  });

  app.listen(settings.Port, () => {
    console.log(
      `Address book API listening on http://localhost:${settings.Port}`,
    );
  });
}

startServer().catch((error: unknown) => {
  console.error('Unable to start address book API:', error);
  process.exitCode = 1;
});
