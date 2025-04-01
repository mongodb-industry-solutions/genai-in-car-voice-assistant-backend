import { MongoClient, ObjectId } from 'mongodb';

export type Op = {
  op: string,
  table: string,
  id?: string,
  data?: any,
}

export type Batch = Op[];

export default class MongoRepository {
  public client: MongoClient;
  public db: any;
  private collection: any;

  constructor(uri: string) {
    this.client = new MongoClient(uri);
    this.db = this.client.db();
  }

  /**
   * Connects to the specified database as set in the MONGO_URI
   */
  public async connect(): Promise<void> {
    await this.client.connect();
  }

  /**
   * Close the connection to the database
   */
  public async close(): Promise<void> {
    if (this.client) {
      await this.client.close(true);
    }
  }

  public async updateBatch(batch: Batch): Promise<void> {
    try {
      for (const op of batch) {
        const collectionExists = await this.collectionExists(op.table);
        if (!collectionExists) {
          console.log(`Collection with name '${op.table}' does not exist, resuming with the rest of the batch`);
          continue;
        }
        if(!this.isValidId(op.id)) {
          throw new Error(`Invalid id`);
        }
        if(!op.op) {
          throw new Error(`Missing op in batch`);
        }
        const id = new ObjectId(op.id);
        console.log(`Updating ${op.table} with id ${id}`);
        this.collection = this.db.collection(op.table);
        if (op.op == 'PUT') {
          await this.put(id, op);
          break;
        } else if (op.op == 'PATCH') {
          await this.patch(id, op);
          break;
        } else if (op.op == 'DELETE') {
          const id = op.id ?? op.data?.id;
          await this.delete(id);
          break;
        }
      }
    } catch (err) {
      console.log(`Unable to perform op`, JSON.stringify(batch, null, 2), err);
      throw err;
    } finally {
      await this.close();
    }
  }

  /**
   * Checks if a given MongoDB collection exists
   */
  private async collectionExists(collectionName: string): Promise<boolean> {
    try {
      const collections = await this.db.listCollections({ name: collectionName }).toArray();
      return collections.length > 0;
    } catch (error) {
      console.log("Error checking collection existence:", error);
      throw error;
    }
  }

  private async put(id: ObjectId, op: Op): Promise<void> {
    const data = op.data;
    const doc = { _id: id, ...data };
    delete doc.id;
    const put = await this.collection.insertOne(doc);
    console.log(`Inserted new doc ${JSON.stringify(put)}`);
  }

  private async patch(id: ObjectId, op: Op): Promise<void> {
    const data = op.data;
    let doc = { ...data }
    delete doc.id;
    if(doc.Diagnostics) {
      doc.Diagnostics = JSON.parse(doc.Diagnostics);
    }
    if(doc.CurrentLocation) {
      doc.CurrentLocation = JSON.parse(doc.CurrentLocation);
    }
    if(doc.Acceleration) {
      doc.Acceleration = JSON.parse(doc.Acceleration);
    }
    console.log(doc);
    const patch = await this.collection.updateOne({ _id: id }, { $set: doc });
    console.log(`Updated doc ${JSON.stringify(patch)}`);
  }

  private async delete(id: ObjectId): Promise<void> {
    const deleteEvent = await this.collection.deleteOne({ _id: id });
    console.log(`Deleted doc ${JSON.stringify(deleteEvent)}`);
  }

  private isValidId = (id?: string): boolean => {
    if (!id) {
      throw new Error(`Missing id`);
    }
    return ObjectId.isValid(id);
  };
}
