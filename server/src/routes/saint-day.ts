import { Router, type Request, type Response } from 'express';
import { ObjectId } from 'mongodb';
import {
  ContactMessagePublisher,
  type RabbitRoutingKeys,
} from '../rabbit/contact-message-publisher.js';
import { ContactService } from '../services/contact-service.js';
import { getErrorType, logger } from '../logging/logger.js';

interface SaintDayRequest {
  eventID: string;
  dataOnomastico: string;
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

function parseSaintDayRequest(value: unknown): SaintDayRequest | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }

  const body = value as Record<string, unknown>;
  if (
    Object.keys(body).length !== 2 ||
    typeof body.eventID !== 'string' ||
    !ObjectId.isValid(body.eventID) ||
    !isDateOnly(body.dataOnomastico)
  ) {
    return null;
  }

  return {
    eventID: body.eventID,
    dataOnomastico: body.dataOnomastico,
  };
}

export function createSaintDayRouter(
  contactService: ContactService,
  contactMessagePublisher: ContactMessagePublisher,
  rabbitRoutingKeys: RabbitRoutingKeys,
): Router {
  const router = Router();

  const updateSaintDay = (routingKey: string) => async (
    request: Request,
    response: Response,
  ) => {
    const saintDayRequest = parseSaintDayRequest(request.body);
    if (!saintDayRequest) {
      logger.warn({
        'event.name': 'contacts.saintday.update.rejected',
        reason: 'invalid_fields',
      }, 'Saint day update request rejected');
      response.status(400).json({
        error: 'Body must contain a valid eventID and dataOnomastico in YYYY-MM-DD format',
      });
      return;
    }

    let updatedContact;
    try {
      updatedContact = await contactService.updateSaintDay(
        new ObjectId(saintDayRequest.eventID),
        saintDayRequest.dataOnomastico,
      );
    } catch (error) {
      logger.error({
        'event.name': 'contacts.saintday.update.failed',
        'error.type': getErrorType(error),
      }, 'Unable to update contact saint day in MongoDB');
      response.status(500).json({ error: 'Unable to update contact saint day' });
      return;
    }
    if (!updatedContact) {
      logger.warn({
        'event.name': 'contacts.saintday.update.not_found',
      }, 'Saint day update requested for an unknown contact');
      response.status(404).json({ error: 'Contact not found' });
      return;
    }

    try {
      await contactMessagePublisher.publish({
        timestamp: new Date().toISOString().slice(0, 10),
        data: {
          eventId: updatedContact.eventId,
          eventDate: `${saintDayRequest.dataOnomastico}T00:00:00.000Z`,
          description: `Onomastico di ${updatedContact.nome} ${updatedContact.cognome}`,
          eventType: 'Onomastico',
        },
      }, routingKey);
    } catch (error) {
      logger.error({
        'event.name': 'contacts.saintday.update.publish_failed',
        'error.type': getErrorType(error),
        'messaging.rabbitmq.destination.routing_key': routingKey,
      }, 'Contact saint day updated but RabbitMQ publish failed');
      response.status(502).json({
        error: 'Contact saint day updated but its message could not be published',
        id: updatedContact.eventId,
      });
      return;
    }

    logger.info({
      'event.name': 'contacts.saintday.update.succeeded',
      'messaging.rabbitmq.destination.routing_key': routingKey,
    }, 'Contact saint day updated and event published');
    response.json({ id: updatedContact.eventId });
  };

  router.post('/', updateSaintDay(rabbitRoutingKeys.EventRoutingKey));
  router.patch('/', updateSaintDay(rabbitRoutingKeys.EventUpdatedRoutingKey));

  return router;
}
