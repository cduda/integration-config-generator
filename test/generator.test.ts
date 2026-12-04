import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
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
  assert.equal(workflow.workflow.customerId, "acme-demo");
  assert.equal(workflow.workflow.connections.source.baseUrl, validConfiguration.sourceApiUrl);
  assert.equal(workflow.workflow.connections.destination.baseUrl, validConfiguration.destinationApiUrl);
  assert.equal(workflow.workflow.schedule.pollingIntervalSeconds, 45);
  assert.deepEqual(workflow.workflow.mappings.orderStatus, validConfiguration.orderStatusMapping);
  assert.equal(template.workflow.customerId, "template-customer");
});

test("reports invalid configuration fields", () => {
  assert.throws(
    () => validateConfiguration({ ...validConfiguration, pollingIntervalSeconds: 0 }),
    /pollingIntervalSeconds must be a positive integer/
  );
  assert.throws(
    () => validateConfiguration({ ...validConfiguration, sourceApiUrl: "file:///tmp/data" }),
    /sourceApiUrl must be an HTTP or HTTPS URL/
  );
});

test("refuses to overwrite an existing output unless force is set", async (context) => {
  const directory = await mkdtemp(join(tmpdir(), "integration-generator-"));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const outputPath = join(directory, "customer.workflow.json");
  await writeFile(outputPath, "keep me", "utf8");
  const workflow = createWorkflow(template, validateConfiguration(validConfiguration));

  await assert.rejects(writeWorkflowFile(outputPath, workflow), /Output already exists/);
  assert.equal(await readFile(outputPath, "utf8"), "keep me");

  await writeWorkflowFile(outputPath, workflow, true);
  assert.deepEqual(JSON.parse(await readFile(outputPath, "utf8")), workflow);
});
