import { MongoClient } from 'mongodb';

export default class MongoRepository {
  public client: MongoClient;
  public db: any;

  constructor(uri: string) {
    this.client = new MongoClient(uri);
    this.db = this.client.db();
  }

  /**
   * Connects to the specified database as set in the MONGO_URI
   */
  public async connect() {
    await this.client.connect();
  }

  /**
   * Close the connection to the database
   */
  public async close() {
    if (this.client) {
      await this.client.close(true);
    }
  }

  public async updateBatch(batch: any) {
    try {
      for (const op of batch) {
        const collectionExists = await this.collectionExists(op.table);
        if (!collectionExists) {
          console.log(`Collection with name '${op.table}' does not exist, resuming with the rest of the batch`);
          continue;
        }
        const collection = this.db.collection(op.table);
        if (op.op == 'PUT') {
          const data = op.data;
          const id = op.id ?? data.id;
          const doc = { _id: id, ...data };
          delete doc.id;

          await collection.insertOne(doc);
        } else if (op.op == 'PATCH') {
          const data = op.data;
          const id = op.id ?? data.id;
          const doc = { ...data };
          delete doc.id;

          await collection.updateOne({ _id: id }, { $set: doc });
        } else if (op.op == 'DELETE') {
          const id = op.id ?? op.data?.id;
          if (id != null) {
            await collection.deleteOne({ _id: id });
          }
        }
      }
    } catch (err) {
      console.log(`Unable to perform op`, JSON.stringify(batch, null, 2));
      throw err;
    } finally {
      await this.close();
    }
  }

  /**
   * Checks if a given MongoDB collection exists
   */
  public async collectionExists(collectionName: string): Promise<boolean> {
    try {
      const collections = await this.db.listCollections({ name: collectionName }).toArray();
      return collections.length > 0;
    } catch (error) {
      console.log("Error checking collection existence:", error);
      throw error;
    }
  }
}
