import * as z from "zod";

const env = z.Object({
  PORT: z.string().min(4).default("3000"),
  HOST: z.string().default("localhost"),
  SESSION_SECRET_KEY: z.string().min(3),
  JWT_SECRET_KEY: z.string().min(3),
  DB_USERNAME: z.string().min(1).default("m001_student"),
  DB_PASSWORD: z.string().min(8),
  DB_CONNECTING_STRING: z.string().min(3)
});

export { env };
