import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "@jest/globals";
import { createWorkflow, validateConfiguration, writeWorkflowFile } from "../src/generator";

const validConfiguration = {
  customerId: "acme-demo",
  sourceApiUrl: "https://orders.example.invalid/api",
  destinationApiUrl: "https://erp.example.invalid/api",
  pollingIntervalSeconds: 45,
  orderStatusMapping: { received: "waiting", dispatched: "sent" }
};

const template = {
  format: "fictional-integration-workflow/v1",
  workflow: {
    customerId: "template-customer",
    connections: {
      source: { baseUrl: "https://source.example.invalid/api" },
      destination: { baseUrl: "https://destination.example.invalid/api" }
    },
    schedule: { pollingIntervalSeconds: 60 },
    mappings: { orderStatus: { received: "pending" } }
  }
};

test("creates a customer workflow without mutating its template", () => {
  const workflow = createWorkflow(template, validateConfiguration(validConfiguration)) as typeof template;
  expect(workflow.workflow.customerId).toBe("acme-demo");
  expect(workflow.workflow.connections.source.baseUrl).toBe(validConfiguration.sourceApiUrl);
  expect(workflow.workflow.connections.destination.baseUrl).toBe(validConfiguration.destinationApiUrl);
  expect(workflow.workflow.schedule.pollingIntervalSeconds).toBe(45);
  expect(workflow.workflow.mappings.orderStatus).toEqual(validConfiguration.orderStatusMapping);
  expect(template.workflow.customerId).toBe("template-customer");
});

test("reports invalid configuration fields", () => {
  expect(() => validateConfiguration({ ...validConfiguration, pollingIntervalSeconds: 0 }))
    .toThrow(/pollingIntervalSeconds must be a positive integer/);
  expect(() => validateConfiguration({ ...validConfiguration, sourceApiUrl: "file:///tmp/data" }))
    .toThrow(/sourceApiUrl must be an HTTP or HTTPS URL/);
});

test("refuses to overwrite an existing output unless force is set", async () => {
  const directory = await mkdtemp(join(tmpdir(), "integration-generator-"));
  try {
    const outputPath = join(directory, "customer.workflow.json");
    await writeFile(outputPath, "keep me", "utf8");
    const workflow = createWorkflow(template, validateConfiguration(validConfiguration));

    await expect(writeWorkflowFile(outputPath, workflow)).rejects.toThrow(/Output already exists/);
    expect(await readFile(outputPath, "utf8")).toBe("keep me");

    await writeWorkflowFile(outputPath, workflow, true);
    expect(JSON.parse(await readFile(outputPath, "utf8"))).toEqual(workflow);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
