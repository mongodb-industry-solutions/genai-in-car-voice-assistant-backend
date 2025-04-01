import { Router, Request, Response } from "express";
import MongoRepository, { Batch } from "../repositories/mongoRepository.js";

export default class DataController {
  public router: Router;
  private mongoRepository: MongoRepository;

  constructor(config: { mongoUri: string }) {
    this.mongoRepository = new MongoRepository(config.mongoUri);
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes () {
    this.router.post("/", this.post.bind(this))
  }

  async post (req: Request, res: Response) {
    const data = req.body as Batch;
    if(!data) {
      res.status(400).json({
        message: "invalid data"
      });
      return;
    }

    console.log(data);
    try {
      await this.mongoRepository.connect();
      await this.mongoRepository.updateBatch(data);
      await this.mongoRepository.close();
      res.status(200).json({
        message: "ok"
      });
      return;
    } catch (err) {
      res.status(500).json({
        message: err
      });
      return;
    }
  }
}
