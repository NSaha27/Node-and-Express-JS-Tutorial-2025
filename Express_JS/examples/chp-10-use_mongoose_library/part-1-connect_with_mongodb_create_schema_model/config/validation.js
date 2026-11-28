import * as z from "zod";

const Env = z.object({
  PORT: z.string().default("8080"),
  HOST: z.string().default("localhost"),
  SESSION_SECRET_KEY: z.string().min(3),
  DB_USERNAME: z.string().min(3),
  DB_PASSWORD: z.string().min(8),
  DB_CONNECTING_STRING: z.string().min(7),
  DB_NAME: z.string().min(1)
});

const env = Env.parse(process.env);

export { env };
