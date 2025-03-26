import { Router, Request, Response } from "express";
import { SignJWT, importJWK, JWK } from 'jose';
import { TextDecoder } from 'util';

export default class AuthController {
  public router: Router;
  private readonly powerSyncPrivateKey: JWK;
  private readonly powerSyncPublicKey: JWK;

  constructor(options: { privateKey: string, publicKey: string }) {
    this.powerSyncPrivateKey = this.formatKey(options.privateKey);
    this.powerSyncPublicKey = this.formatKey(options.publicKey);
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes () {
    this.router.get("/token", this.token.bind(this))
    this.router.get("/jwks", this.jwks.bind(this))
  }

  async token (req: Request, res: Response) {
    const userId = req.query.userId as string;
    const powerSyncUrl = req.query.powerSyncUrl as string;
    try {
      const token = await this.generateJWT({
        userId,
        powerSyncUrl,
        issuer: req.hostname,
      });

      res.status(200).json({
        token: token,
        powerSyncUrl: powerSyncUrl,
      });
    } catch (err) {
     res.status(500).json({
       message: err
     })
    }
  }

  async jwks (req: Request, res: Response) {
    res.status(200).json({
      keys: [this.powerSyncPublicKey]
    })
  }

  private async generateJWT (options: {
    userId: string,
    powerSyncUrl: string,
    issuer: string,
  }) {
    const privateKey = await this.parsePrivateKey();
    return await new SignJWT({})
       .setProtectedHeader({
         alg: this.powerSyncPrivateKey.alg ?? "",
         kid: this.powerSyncPrivateKey.kid
       })
       .setSubject(options.userId)
       .setIssuedAt()
       .setIssuer(options.issuer)
       .setAudience(options.powerSyncUrl)
       .setExpirationTime('30m')
       .sign(privateKey);
  }

  private async parsePrivateKey () {
    return importJWK(this.powerSyncPrivateKey);
  }

  private formatKey (key: string) {
    const buffer = Buffer.from(key, 'base64');
    const decoded = new TextDecoder().decode(buffer);
    return JSON.parse(decoded);
  }
}
