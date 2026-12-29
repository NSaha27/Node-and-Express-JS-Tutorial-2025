import * as z from "zod";

const Env = z.object({
  PORT: z.number().minValue(3000).maxValue(9000),
  HOST: z.string().minLength(1),
  SESSION_SECRET_KEY: z.string().minLength(8),
  JWT_SECRET_KEY: z.string().minLength(8),
  DB_CONNECTING_STRING: z.string().minLength(25),
  DB_USERNAME: z.string().minLength(1),
  DB_PASSWORD: z.string().minLength(1),
  DB_NAME: z.string().minLength(1)
});

const env = Env.parse(process.env);

export {env};