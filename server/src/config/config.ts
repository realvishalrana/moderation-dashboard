import dotenv from "dotenv";

dotenv.config();

interface Config {
  port: number;
  mongo_url: string;
}

const config: Config = {
  port: Number(process.env.PORT) || 3000,
  mongo_url:String(process.env.MONGO_URI) || "mongodb://localhost:27017/moderation-task"
};

export default config;
