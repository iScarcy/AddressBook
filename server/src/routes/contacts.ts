import { Router } from 'express';
import { ObjectId } from 'mongodb';
import {
  ContactService,
  DuplicateContactError,
  type ContactFields,
} from '../services/contact-service.js';
import {
  ContactMessagePublisher,
  type RabbitRoutingKeys,
} from '../rabbit/contact-message-publisher.js';
import { getErrorType, logger } from '../logging/logger.js';

const contactFieldNames = new Set<keyof ContactFields>([
  'nome',
  'cognome',
  'dataNascita',
  'luogoNascita',
  'email',
  'sesso',
  'tel',
  'cell',
  'dataOnomastico',
]);

function parseContactFields(value: unknown): ContactFields | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }

  const entries = Object.entries(value);
  if (entries.length === 0) {
    return null;
  }

  const fields: ContactFields = {};
  for (const [key, fieldValue] of entries) {
    if (!contactFieldNames.has(key as keyof ContactFields)) {
      return null;
    }

    if (key === 'dataOnomastico') {
      if (typeof fieldValue !== 'string' && fieldValue !== null) {
        return null;
      }
    } else if (typeof fieldValue !== 'string') {
      return null;
    }

    Object.assign(fields, { [key]: fieldValue });
  }

  return fields;
}

function isDateOnly(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

export function createContactsRouter(
  contactService: ContactService,
  contactMessagePublisher: ContactMessagePublisher,
  rabbitRoutingKeys: RabbitRoutingKeys,
): Router {
  const router = Router();

  router.get('/', async (_request, response) => {
    try {
      const allContacts = await contactService.getAllContacts();
      const contactsWithIds = allContacts.map(({ _id, ...contact }) => ({
        ...contact,
        id: _id.toString(),
      }));
      logger.info({
        'event.name': 'contacts.list.succeeded',
        contactCount: contactsWithIds.length,
      }, 'Contacts retrieved');
      response.json(contactsWithIds);
    } catch (error) {
      logger.error({
        'event.name': 'contacts.list.failed',
        'error.type': getErrorType(error),
      }, 'Unable to retrieve contacts from MongoDB');
      response.status(500).json({ error: 'Unable to retrieve contacts' });
    }
  });

  router.post('/', async (request, response) => {
    const fields = parseContactFields(request.body);
    if (!fields) {
      logger.warn({
        'event.name': 'contacts.create.rejected',
        reason: 'invalid_fields',
      }, 'Contact creation request rejected');
      response.status(400).json({ error: 'Invalid contact fields' });
      return;
    }
    if (
      typeof fields.nome !== 'string' ||
      !fields.nome.trim() ||
      typeof fields.cognome !== 'string' ||
      !fields.cognome.trim() ||
      typeof fields.dataNascita !== 'string' ||
      !fields.dataNascita.trim() ||
      !isDateOnly(fields.dataNascita) ||
      (fields.dataOnomastico !== undefined &&
        fields.dataOnomastico !== null &&
        (!isDateOnly(fields.dataOnomastico)))
    ) {
      logger.warn({
        'event.name': 'contacts.create.rejected',
        reason: 'missing_required_fields',
      }, 'Contact creation request rejected');
      response.status(400).json({
        error: 'nome, cognome, and dataNascita are required to create a birthday event',
      });
      return;
    }

    let id: string;
    try {
      id = await contactService.createContact(fields);
    } catch (error) {
      if (error instanceof DuplicateContactError) {
        logger.warn({
          'event.name': 'contacts.create.conflict',
        }, 'Duplicate contact rejected');
        response.status(409).json({ error: error.message });
        return;
      }

      logger.error({
        'event.name': 'contacts.create.failed',
        'error.type': getErrorType(error),
      }, 'Unable to create contact in MongoDB');
      response.status(500).json({ error: 'Unable to create contact' });
      return;
    }

    try {
      await contactMessagePublisher.publish({
        timestamp: new Date().toISOString().slice(0, 10),
        data: {
          eventId: id,
          eventDate: `${fields.dataNascita}T00:00:00.000Z`,
          description: `Compleanno di ${fields.nome} ${fields.cognome}`,
          eventType: 'Compleanno',
        },
      }, rabbitRoutingKeys.EventRoutingKey);
    } catch (error) {
      logger.error({
        'event.name': 'contacts.create.publish_failed',
        'error.type': getErrorType(error),
        'messaging.rabbitmq.destination.routing_key':
          rabbitRoutingKeys.EventRoutingKey,
      }, 'Contact created but RabbitMQ publish failed');
      response.status(502).json({
        error: 'Contact created but its message could not be published',
        id,
      });
      return;
    }

    if (typeof fields.dataOnomastico === 'string' && fields.dataOnomastico.trim()) {
      try {
        await contactMessagePublisher.publish({
          timestamp: new Date().toISOString().slice(0, 10),
          data: {
            eventId: id,
            eventDate: `${fields.dataOnomastico}T00:00:00.000Z`,
            description: `Onomastico di ${fields.nome} ${fields.cognome}`,
            eventType: 'Onomastico',
          },
        }, rabbitRoutingKeys.EventRoutingKey);
      } catch (error) {
        logger.error({
          'event.name': 'contacts.create.saintday_publish_failed',
          'error.type': getErrorType(error),
          'messaging.rabbitmq.destination.routing_key':
            rabbitRoutingKeys.EventRoutingKey,
        }, 'Contact created but saint-day RabbitMQ publish failed');
        response.status(502).json({
          error: 'Contact created but its saint-day message could not be published',
          id,
        });
        return;
      }
    }

    logger.info({
      'event.name': 'contacts.create.succeeded',
      'messaging.rabbitmq.destination.routing_key':
        rabbitRoutingKeys.EventRoutingKey,
    }, 'Contact created and event published');
    response.status(201).json({ id });
  });

  router.patch('/:id', async (request, response) => {
    const { id } = request.params;
    const fields = parseContactFields(request.body);
    if (!ObjectId.isValid(id)) {
      logger.warn({
        'event.name': 'contacts.update.rejected',
        reason: 'invalid_id',
      }, 'Contact update request rejected');
      response.status(400).json({ error: 'Invalid contact id' });
      return;
    }
    if (!fields) {
      logger.warn({
        'event.name': 'contacts.update.rejected',
        reason: 'invalid_fields',
      }, 'Contact update request rejected');
      response.status(400).json({ error: 'Invalid contact fields' });
      return;
    }
    if (
      (fields.dataNascita !== undefined && !isDateOnly(fields.dataNascita)) ||
      (fields.dataOnomastico !== undefined &&
        fields.dataOnomastico !== null &&
        !isDateOnly(fields.dataOnomastico))
    ) {
      logger.warn({
        'event.name': 'contacts.update.rejected',
        reason: 'invalid_dates',
      }, 'Contact update request rejected');
      response.status(400).json({
        error: 'Dates must use the YYYY-MM-DD format',
      });
      return;
    }
    const contactObjectId = new ObjectId(id);
    const contactId = contactObjectId.toString();

    let updated;
    try {
      updated = await contactService.updateContact(contactObjectId, fields);
    } catch (error) {
      logger.error({
        'event.name': 'contacts.update.failed',
        'error.type': getErrorType(error),
      }, 'Unable to update contact in MongoDB');
      response.status(500).json({ error: 'Unable to update contact' });
      return;
    }
    if (!updated) {
      logger.warn({
        'event.name': 'contacts.update.not_found',
      }, 'Contact update requested for an unknown contact');
      response.status(404).json({ error: 'Contact not found' });
      return;
    }

    try {
      await contactMessagePublisher.publish({
        timestamp: new Date().toISOString().slice(0, 10),
        data: {
          eventId: updated.eventId,
          eventDate: `${updated.dataNascita}T00:00:00.000Z`,
          description: `Compleanno di ${updated.nome} ${updated.cognome}`,
          eventType: 'Compleanno',
        },
      }, rabbitRoutingKeys.EventUpdatedRoutingKey);
    } catch (error) {
      logger.error({
        'event.name': 'contacts.update.publish_failed',
        'error.type': getErrorType(error),
        'messaging.rabbitmq.destination.routing_key':
          rabbitRoutingKeys.EventUpdatedRoutingKey,
      }, 'Contact updated but RabbitMQ publish failed');
      response.status(502).json({
        error: 'Contact updated but its message could not be published',
        id: contactId,
      });
      return;
    }

    if (updated.dataOnomastico) {
      try {
        await contactMessagePublisher.publish({
          timestamp: new Date().toISOString().slice(0, 10),
          data: {
            eventId: updated.eventId,
            eventDate: `${updated.dataOnomastico}T00:00:00.000Z`,
            description: `Onomastico di ${updated.nome} ${updated.cognome}`,
            eventType: 'Onomastico',
          },
        }, rabbitRoutingKeys.EventUpdatedRoutingKey);
      } catch (error) {
        logger.error({
          'event.name': 'contacts.update.saintday_publish_failed',
          'error.type': getErrorType(error),
          'messaging.rabbitmq.destination.routing_key':
            rabbitRoutingKeys.EventUpdatedRoutingKey,
        }, 'Contact updated but saint-day RabbitMQ publish failed');
        response.status(502).json({
          error: 'Contact updated but its saint-day message could not be published',
          id: contactId,
        });
        return;
      }
    }

    logger.info({
      'event.name': 'contacts.update.succeeded',
      'messaging.rabbitmq.destination.routing_key':
        rabbitRoutingKeys.EventUpdatedRoutingKey,
    }, 'Contact updated and event published');
    response.json({ id: contactId });
  });

  router.delete('/:id', async (request, response) => {
    const { id } = request.params;
    if (!ObjectId.isValid(id)) {
      logger.warn({
        'event.name': 'contacts.delete.rejected',
        reason: 'invalid_id',
      }, 'Contact deletion request rejected');
      response.status(400).json({ error: 'Invalid contact id' });
      return;
    }
    const contactObjectId = new ObjectId(id);
    const contactId = contactObjectId.toString();

    try {
      const deleted = await contactService.deleteContact(contactObjectId);
      if (!deleted) {
        logger.warn({
          'event.name': 'contacts.delete.not_found',
        }, 'Contact deletion requested for an unknown contact');
        response.status(404).json({ error: 'Contact not found' });
        return;
      }
    } catch (error) {
      logger.error({
        'event.name': 'contacts.delete.failed',
        'error.type': getErrorType(error),
      }, 'Unable to delete contact from MongoDB');
      response.status(500).json({ error: 'Unable to delete contact' });
      return;
    }

    logger.info({
      'event.name': 'contacts.delete.succeeded',
    }, 'Contact deleted');
    response.sendStatus(204);
  });

  return router;
}
