import {
  ObjectId,
  type Collection,
  type Document,
  type WithId,
} from 'mongodb';

export interface ContactFields {
  nome?: string;
  cognome?: string;
  dataNascita?: string;
  luogoNascita?: string;
  email?: string;
  sesso?: string;
  tel?: string;
  cell?: string;
  dataOnomastico?: string | null;
}

export interface UpdatedSaintDayContact {
  eventId: string;
  nome: string;
  cognome: string;
}

export interface UpdatedContact {
  eventId: string;
  nome: string;
  cognome: string;
  dataNascita: string;
}

export class DuplicateContactError extends Error {
  constructor() {
    super('A contact with the same name and surname already exists');
    this.name = 'DuplicateContactError';
  }
}

export class ContactService {
  constructor(private readonly contacts: Collection<Document>) {}

  async getAllContacts(): Promise<WithId<Document>[]> {
    return this.contacts.find({}).toArray();
  }

  async createContact(fields: ContactFields): Promise<string> {
    if (typeof fields.nome === 'string' && typeof fields.cognome === 'string') {
      const existingContact = await this.contacts.findOne({
        nome: fields.nome,
        cognome: fields.cognome,
      });
      if (existingContact) {
        throw new DuplicateContactError();
      }
    }

    const result = await this.contacts.insertOne(fields);
    return result.insertedId.toString();
  }

  async updateContact(
    id: ObjectId,
    fields: ContactFields,
  ): Promise<UpdatedContact | null> {
    const contact = await this.contacts.findOneAndUpdate(
      { _id: id },
      { $set: fields },
      { returnDocument: 'after' },
    );
    if (!contact) {
      return null;
    }

    if (
      typeof contact.nome !== 'string' ||
      typeof contact.cognome !== 'string' ||
      typeof contact.dataNascita !== 'string'
    ) {
      throw new Error(`Contact ${id.toString()} is missing birthday details`);
    }

    return {
      eventId: contact._id.toString(),
      nome: contact.nome,
      cognome: contact.cognome,
      dataNascita: contact.dataNascita,
    };
  }

  async deleteContact(id: ObjectId): Promise<boolean> {
    const result = await this.contacts.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  async updateSaintDay(
    eventId: ObjectId,
    dataOnomastico: string,
  ): Promise<UpdatedSaintDayContact | null> {
    const contact = await this.contacts.findOneAndUpdate(
      { _id: eventId },
      { $set: { dataOnomastico } },
      { returnDocument: 'after' },
    );
    if (!contact) {
      return null;
    }

    if (typeof contact.nome !== 'string' || typeof contact.cognome !== 'string') {
      throw new Error(`Contact ${eventId.toString()} is missing its name`);
    }

    return {
      eventId: contact._id.toString(),
      nome: contact.nome,
      cognome: contact.cognome,
    };
  }
}
