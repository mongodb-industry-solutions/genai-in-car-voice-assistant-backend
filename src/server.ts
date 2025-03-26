import express, {NextFunction} from "express";
import cors from "cors";
import { http } from "@google-cloud/functions-framework";
import Controllers from "./controllers/index.js";
import { config } from "./config.js";
import {logger} from "./middleware/logger.js";

export default class Server {
  private readonly app: express.Application;
  private controllers: Controllers;
  private config = config();

  constructor() {
    this.controllers = new Controllers(this.config);
    this.app = express();
    this.app.use(express.json());
    this.app.use(cors());
    this.app.use(this.controllers.router);
    this.app.use(logger);
   }

   start () {
    if(!this.config.local) {
      http("api", this.app);
    } else {
      this.app.listen(3000, () => {
        console.log("Server is running on port 3000");
      })
    }
  }
};
