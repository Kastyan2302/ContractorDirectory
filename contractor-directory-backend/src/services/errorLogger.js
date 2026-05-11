import { appendFile, mkdir } from "fs/promises";
import os from "os";
import path from "path";

const errorLogFile =
  process.env.ERROR_LOG_FILE || path.join(process.cwd(), "logs", "errors.log");

function serializeError(error) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: error.code,
      status: error.status || error.statusCode
    };
  }

  return {
    name: "NonError",
    message: String(error)
  };
}

function serializeRequest(req) {
  if (!req) {
    return null;
  }

  return {
    method: req.method,
    url: req.originalUrl || req.url,
    ip: req.ip,
    userAgent: req.get?.("user-agent"),
    userId: req.user?.id || null
  };
}

export async function logError(error, context = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    source: context.source || "express",
    error: serializeError(error),
    request: serializeRequest(context.req),
    meta: context.meta || null
  };

  await mkdir(path.dirname(errorLogFile), { recursive: true });
  await appendFile(errorLogFile, `${JSON.stringify(entry)}${os.EOL}`, "utf8");
}
