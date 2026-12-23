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
      response.json(contactsWithIds);
    } catch (error) {
      console.error('Unable to retrieve contacts from MongoDB:', error);
      response.status(500).json({ error: 'Unable to retrieve contacts' });
    }
  });

  router.post('/', async (request, response) => {
    const fields = parseContactFields(request.body);
    if (!fields) {
      response.status(400).json({ error: 'Invalid contact fields' });
      return;
    }
    if (
      typeof fields.nome !== 'string' ||
      !fields.nome.trim() ||
      typeof fields.cognome !== 'string' ||
      !fields.cognome.trim() ||
      typeof fields.dataNascita !== 'string' ||
      !fields.dataNascita.trim()
    ) {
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
        response.status(409).json({ error: error.message });
        return;
      }

      console.error('Unable to create contact in MongoDB:', error);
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
      console.error('Contact created but RabbitMQ publish failed:', error);
      response.status(502).json({
        error: 'Contact created but its message could not be published',
        id,
      });
      return;
    }

    response.status(201).json({ id });
  });

  router.patch('/:id', async (request, response) => {
    const { id } = request.params;
    const fields = parseContactFields(request.body);
    if (!ObjectId.isValid(id)) {
      response.status(400).json({ error: 'Invalid contact id' });
      return;
    }
    if (!fields) {
      response.status(400).json({ error: 'Invalid contact fields' });
      return;
    }
    const contactObjectId = new ObjectId(id);
    const contactId = contactObjectId.toString();

    let updated;
    try {
      updated = await contactService.updateContact(contactObjectId, fields);
    } catch (error) {
      console.error('Unable to update contact in MongoDB:', error);
      response.status(500).json({ error: 'Unable to update contact' });
      return;
    }
    if (!updated) {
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
      console.error('Contact updated but RabbitMQ publish failed:', error);
      response.status(502).json({
        error: 'Contact updated but its message could not be published',
        id: contactId,
      });
      return;
    }

    response.json({ id: contactId });
  });

  router.delete('/:id', async (request, response) => {
    const { id } = request.params;
    if (!ObjectId.isValid(id)) {
      response.status(400).json({ error: 'Invalid contact id' });
      return;
    }
    const contactObjectId = new ObjectId(id);
    const contactId = contactObjectId.toString();

    try {
      const deleted = await contactService.deleteContact(contactObjectId);
      if (!deleted) {
        response.status(404).json({ error: 'Contact not found' });
        return;
      }
    } catch (error) {
      console.error('Unable to delete contact from MongoDB:', error);
      response.status(500).json({ error: 'Unable to delete contact' });
      return;
    }

    response.sendStatus(204);
  });

  return router;
}
