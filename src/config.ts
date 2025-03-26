import "dotenv/config";

export type ConfigProps = {
  privateKey: string;
  publicKey: string;
  mongoUri: string;
  local: boolean;
}

export const config = (): ConfigProps => {
  if(!process.env.POWERSYNC_PRIVATE_KEY) {
    throw new Error("No POWERSYNC_PRIVATE_KEY set.");
  }
  if(!process.env.POWERSYNC_PUBLIC_KEY) {
    throw new Error("No POWERSYNC_PUBLIC_KEY set.");
  }

  if(!process.env.MONGODB_URI) {
    throw new Error("No MONGODB_URI set.");
  }

  return {
    local: process.env.NODE_ENV === "development",
    mongoUri: process.env.MONGO_URI ?? "",
    privateKey: process.env.POWERSYNC_PRIVATE_KEY ?? "",
    publicKey: process.env.POWERSYNC_PUBLIC_KEY ?? ""
  }
}
