import { connect, type ChannelModel, type ConfirmChannel } from 'amqplib';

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
      console.error('RabbitMQ connection error:', error);
      this.reset(connection);
    });
    connection.on('close', () => this.reset(connection));

    try {
      const channel = await connection.createConfirmChannel();
      channel.on('error', (error: Error) => {
        console.error('RabbitMQ channel error:', error);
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
        console.error('Unable to close RabbitMQ connection:', closeError);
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
