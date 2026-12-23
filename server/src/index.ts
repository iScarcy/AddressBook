import { shutdownOpenTelemetry } from './logging/instrumentation.js';

import { type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import { createApp } from './app.js';
import {
  ContactMessagePublisher,
  type RabbitSettings,
} from './rabbit/contact-message-publisher.js';
import { ContactService } from './services/contact-service.js';
import { getErrorType, logger } from './logging/logger.js';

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

  const server = app.listen(settings.Port, () => {
    logger.info({
      'event.name': 'server.started',
      'server.port': settings.Port,
    }, 'Address book API started');
  });

  registerShutdownHandlers(server, contactMessagePublisher);
}

function registerShutdownHandlers(
  server: Server,
  contactMessagePublisher: ContactMessagePublisher,
): void {
  let shutdownPromise: Promise<void> | undefined;

  const shutdown = (signal: NodeJS.Signals): Promise<void> => {
    if (shutdownPromise) {
      return shutdownPromise;
    }

    shutdownPromise = (async () => {
      let failed = false;
      logger.info({
        'event.name': 'server.shutdown.started',
        signal,
      }, 'Address book API shutting down');

      try {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => {
            if (error) {
              reject(error);
              return;
            }
            resolve();
          });
        });
      } catch (error) {
        failed = true;
        logger.error({
          'event.name': 'server.shutdown.http_failed',
          'error.type': getErrorType(error),
        }, 'Unable to close HTTP server');
      }

      try {
        await contactMessagePublisher.close();
      } catch (error) {
        failed = true;
        logger.error({
          'event.name': 'server.shutdown.rabbitmq_failed',
          'error.type': getErrorType(error),
        }, 'Unable to close RabbitMQ connection');
      }

      try {
        await client.close();
      } catch (error) {
        failed = true;
        logger.error({
          'event.name': 'server.shutdown.mongodb_failed',
          'error.type': getErrorType(error),
        }, 'Unable to close MongoDB connection');
      }

      logger.info({
        'event.name': 'server.shutdown.completed',
        signal,
        success: !failed,
      }, 'Address book API shutdown complete');

      try {
        await shutdownOpenTelemetry();
      } catch (error) {
        failed = true;
        logger.error({
          'event.name': 'server.shutdown.telemetry_failed',
          'error.type': getErrorType(error),
        }, 'Unable to flush OpenTelemetry logs');
      }

      if (failed) {
        process.exitCode = 1;
      }
    })();

    return shutdownPromise;
  };

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

startServer().catch(async (error: unknown) => {
  logger.fatal({
    'event.name': 'server.startup.failed',
    'error.type': getErrorType(error),
  }, 'Unable to start address book API');
  await client.close().catch((closeError: unknown) => {
    logger.error({
      'event.name': 'server.startup.mongodb_close_failed',
      'error.type': getErrorType(closeError),
    }, 'Unable to close MongoDB connection after startup failure');
  });
  await shutdownOpenTelemetry().catch((shutdownError: unknown) => {
    logger.error({
      'event.name': 'server.startup.telemetry_shutdown_failed',
      'error.type': getErrorType(shutdownError),
    }, 'Unable to flush OpenTelemetry logs after startup failure');
  });
  process.exitCode = 1;
});
