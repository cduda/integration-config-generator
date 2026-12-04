import { mkdir, open, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export interface CustomerConfiguration {
  customerId: string;
  sourceApiUrl: string;
  destinationApiUrl: string;
  pollingIntervalSeconds: number;
  orderStatusMapping: Record<string, string>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} must be a non-empty string.`);
  }
  return value;
}

function validateHttpUrl(value: unknown, field: string): string {
  const text = requiredString(value, field);
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw new Error(`${field} must be a valid HTTP or HTTPS URL.`);
  }
  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.username || url.password) {
    throw new Error(`${field} must be an HTTP or HTTPS URL without embedded credentials.`);
  }
  return text;
}

export function validateConfiguration(value: unknown): CustomerConfiguration {
  if (!isRecord(value)) {
    throw new Error("Configuration must be a JSON object.");
  }

  const customerId = requiredString(value.customerId, "customerId");
  const sourceApiUrl = validateHttpUrl(value.sourceApiUrl, "sourceApiUrl");
  const destinationApiUrl = validateHttpUrl(value.destinationApiUrl, "destinationApiUrl");
  const pollingIntervalSeconds = value.pollingIntervalSeconds;
  if (!Number.isInteger(pollingIntervalSeconds) || (pollingIntervalSeconds as number) < 1) {
    throw new Error("pollingIntervalSeconds must be a positive integer.");
  }

  if (!isRecord(value.orderStatusMapping) || Object.keys(value.orderStatusMapping).length === 0) {
    throw new Error("orderStatusMapping must be a non-empty object of status strings.");
  }
  const orderStatusMapping: Record<string, string> = {};
  for (const [sourceStatus, destinationStatus] of Object.entries(value.orderStatusMapping)) {
    if (sourceStatus.trim() === "" || typeof destinationStatus !== "string" || destinationStatus.trim() === "") {
      throw new Error(`orderStatusMapping.${sourceStatus} must map to a non-empty string.`);
    }
    orderStatusMapping[sourceStatus] = destinationStatus;
  }

  return { customerId, sourceApiUrl, destinationApiUrl, pollingIntervalSeconds: pollingIntervalSeconds as number, orderStatusMapping };
}

export function createWorkflow(template: unknown, configuration: CustomerConfiguration): unknown {
  if (!isRecord(template) || !isRecord(template.workflow) || !isRecord(template.workflow.connections)
      || !isRecord(template.workflow.connections.source) || !isRecord(template.workflow.connections.destination)
      || !isRecord(template.workflow.schedule) || !isRecord(template.workflow.mappings)) {
    throw new Error("Template does not match the expected fictional workflow structure.");
  }

  const workflow = structuredClone(template);
  const settings = workflow.workflow as Record<string, unknown>;
  settings.customerId = configuration.customerId;
  (settings.connections as Record<string, Record<string, unknown>>).source.baseUrl = configuration.sourceApiUrl;
  (settings.connections as Record<string, Record<string, unknown>>).destination.baseUrl = configuration.destinationApiUrl;
  (settings.schedule as Record<string, unknown>).pollingIntervalSeconds = configuration.pollingIntervalSeconds;
  (settings.mappings as Record<string, unknown>).orderStatus = { ...configuration.orderStatusMapping };
  return workflow;
}

export async function writeWorkflowFile(outputPath: string, workflow: unknown, force = false): Promise<void> {
  await mkdir(dirname(outputPath), { recursive: true });
  const contents = `${JSON.stringify(workflow, null, 2)}\n`;
  if (force) {
    await writeFile(outputPath, contents, "utf8");
    return;
  }

  let file;
  try {
    file = await open(outputPath, "wx");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error(`Output already exists: ${outputPath}. Use --force to overwrite it.`);
    }
    throw error;
  }
  try {
    await file.writeFile(contents, "utf8");
  } finally {
    await file.close();
  }
}
