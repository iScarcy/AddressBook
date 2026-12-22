import express, { type Express } from 'express';
import { ContactMessagePublisher } from './rabbit/contact-message-publisher.js';
import { createContactsRouter } from './routes/contacts.js';
import { createSaintDayRouter } from './routes/saint-day.js';
import { ContactService } from './services/contact-service.js';

interface AppOptions {
  allowedOrigins: string[];
  contactService: ContactService;
  contactMessagePublisher: ContactMessagePublisher;
}

export function createApp({
  allowedOrigins,
  contactService,
  contactMessagePublisher,
}: AppOptions): Express {
  const app = express();

  app.use(express.json());
  app.use((request, response, next) => {
    const origin = request.headers.origin;
    if (origin && allowedOrigins.includes(origin)) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');

      if (request.method === 'OPTIONS') {
        response.setHeader(
          'Access-Control-Allow-Methods',
          'GET, POST, PATCH, DELETE, OPTIONS',
        );
        response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        response.sendStatus(204);
        return;
      }
    }

    next();
  });

  app.use(
    '/contacts/saintday',
    createSaintDayRouter(contactService, contactMessagePublisher),
  );
  app.use(
    '/contacts',
    createContactsRouter(contactService, contactMessagePublisher),
  );

  return app;
}
