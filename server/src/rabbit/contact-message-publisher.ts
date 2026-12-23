import { connect, type ChannelModel, type ConfirmChannel } from 'amqplib';
import { getErrorType, logger } from '../logging/logger.js';

export interface RabbitSettings {
  HostName: string;
  Port: number;
  UserName: string;
  Password: string;
  EventExchange: string;
  EventRoutingKey: string;
  EventUpdatedRoutingKey: string;
}

export type RabbitRoutingKeys = Pick<
  RabbitSettings,
  'EventRoutingKey' | 'EventUpdatedRoutingKey'
>;

export interface ContactCreatedEvent {
  timestamp: string;
  data: {
    eventId: string;
    eventDate: string;
    description: string;
    eventType: string;
  };
}

export class ContactMessagePublisher {
  private connection: ChannelModel | undefined;
  private channelPromise: Promise<ConfirmChannel> | undefined;

  constructor(private readonly settings: RabbitSettings) {
    if (
      !settings.HostName ||
      !Number.isInteger(settings.Port) ||
      settings.Port < 1 ||
      !settings.UserName ||
      !settings.Password ||
      !settings.EventExchange ||
      !settings.EventRoutingKey ||
      !settings.EventUpdatedRoutingKey
    ) {
      throw new Error('Invalid RabbitSettings configuration');
    }
  }

  async publish(
    message: ContactCreatedEvent,
    routingKey: string,
  ): Promise<void> {
    const channel = await this.getChannel();
    const content = Buffer.from(JSON.stringify(message));

    await new Promise<void>((resolve, reject) => {
      channel.publish(
        this.settings.EventExchange,
        routingKey,
        content,
        {
          contentType: 'application/json',
          persistent: true,
          timestamp: Date.now(),
          type: routingKey,
        },
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        },
      );
    });
  }

  async close(): Promise<void> {
    const connection = this.connection;
    if (!connection) {
      return;
    }

    this.reset(connection);
    await connection.close();
  }

  private getChannel(): Promise<ConfirmChannel> {
    if (!this.channelPromise) {
      const channelPromise = this.createChannel();
      this.channelPromise = channelPromise;
      channelPromise.catch(() => {
        if (this.channelPromise === channelPromise) {
          this.channelPromise = undefined;
        }
      });
    }

    return this.channelPromise;
  }

  private async createChannel(): Promise<ConfirmChannel> {
    const connection = await connect({
      hostname: this.settings.HostName,
      port: this.settings.Port,
      username: this.settings.UserName,
      password: this.settings.Password,
      vhost: '/',
      heartbeat: 30,
    });
    this.connection = connection;
    connection.on('error', (error: Error) => {
      logger.error({
        'event.name': 'rabbitmq.connection.error',
        'error.type': getErrorType(error),
      }, 'RabbitMQ connection error');
      this.reset(connection);
    });
    connection.on('close', () => this.reset(connection));

    try {
      const channel = await connection.createConfirmChannel();
      channel.on('error', (error: Error) => {
        logger.error({
          'event.name': 'rabbitmq.channel.error',
          'error.type': getErrorType(error),
        }, 'RabbitMQ channel error');
        this.reset(connection);
      });
      channel.on('close', () => this.reset(connection));
      await channel.assertExchange(
        this.settings.EventExchange,
        'topic',
        { durable: true },
      );
      return channel;
    } catch (error) {
      this.reset(connection);
      await connection.close().catch((closeError: unknown) => {
        logger.error({
          'event.name': 'rabbitmq.connection.close_failed',
          'error.type': getErrorType(closeError),
        }, 'Unable to close RabbitMQ connection');
      });
      throw error;
    }
  }

  private reset(connection: ChannelModel): void {
    if (this.connection !== connection) {
      return;
    }

    this.connection = undefined;
    this.channelPromise = undefined;
  }
}
