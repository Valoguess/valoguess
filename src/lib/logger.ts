import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: [
      "token",
      "password",
      "secret",
      "authorization",
      "cookie",
      "*.token",
      "*.password",
      "*.secret",
      "*.authorization",
      "headers.authorization",
      "headers.cookie",
    ],
    censor: "[Redacted]",
  },
  transport:
    process.env.NODE_ENV !== "production"
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            ignore: "pid,hostname",
            translateTime: "SYS:standard",
          },
        }
      : undefined,
});
