import { Router } from 'express';
import { ConfigProps } from '../config.js';
import AuthController from './authController.js';
import DataController from "./dataController.js";

export default class Controllers {
  public router: Router;
  private authController: AuthController;
  private dataController: DataController;

  constructor(config: ConfigProps) {
    this.router = Router();
    this.authController = new AuthController({
      privateKey: config.privateKey,
      publicKey: config.publicKey,
    });
    this.dataController = new DataController({
      mongoUri: config.mongoUri,
    });
    this.initRoutes();
  }

  initRoutes () {
    this.router.use("/auth", this.authController.router);
    this.router.use("/data", this.dataController.router);
  }
}
