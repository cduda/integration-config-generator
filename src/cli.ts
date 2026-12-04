import { readFile } from "fs/promises";
import { resolve } from "path";
import { createWorkflow, validateConfiguration, writeWorkflowFile } from "./generator";

const DEFAULT_TEMPLATE = "templates/default-workflow.json";

type Arguments = { config: string; output: string; force: boolean; help: boolean };

function parseArguments(argv: string[]): Arguments {
  let config: string | undefined;
  let output: string | undefined;
  let force = false;
  let help = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--force") {
      force = true;
    } else if (argument === "--help" || argument === "-h") {
      help = true;
    } else if (argument === "--config" || argument === "--output") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error(`${argument} requires a path.`);
      }
      index += 1;
      if (argument === "--config") config = value;
      else output = value;
    } else {
      throw new Error(`Unknown argument: ${argument}`);
    }
  }

  if (!help && (!config || !output)) {
    throw new Error("Both --config and --output are required. Use --help for usage.");
  }
  return { config: config ?? "", output: output ?? "", force, help };
}

async function readJson(path: string, description: string): Promise<unknown> {
  let contents: string;
  try {
    contents = await readFile(path, "utf8");
  } catch (error) {
    throw new Error(`Could not read ${description} '${path}': ${(error as Error).message}`);
  }
  try {
    return JSON.parse(contents) as unknown;
  } catch (error) {
    throw new Error(`${description} '${path}' is not valid JSON: ${(error as Error).message}`);
  }
}

function printUsage(): void {
  console.log(`Usage: node dist/src/cli.js --config <customer.json> --output <workflow.json> [--force]

Generate a customer-specific JSON workflow from ${DEFAULT_TEMPLATE}.
Existing output files are preserved unless --force is provided.`);
}

async function main(): Promise<void> {
  const args = parseArguments(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  const template = await readJson(resolve(DEFAULT_TEMPLATE), "template");
  const configuration = validateConfiguration(await readJson(resolve(args.config), "configuration"));
  const workflow = createWorkflow(template, configuration);
  await writeWorkflowFile(resolve(args.output), workflow, args.force);
  console.log(`Generated workflow for '${configuration.customerId}': ${resolve(args.output)}`);
}

main().catch((error: unknown) => {
  console.error(`Error: ${(error as Error).message}`);
  process.exitCode = 1;
});
