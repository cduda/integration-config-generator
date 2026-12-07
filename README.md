# Integration Configuration Generator

## AI-assisted development

I’m trying out omp as an AI-assisted development tool while building this repository. It helped draft the project structure, implementation, tests, and documentation. I checked the result by running the test suite and both example commands. The CLI itself does not use AI or an LLM.

A small TypeScript CLI that turns one provider-owned workflow template into a separate workflow file for each customer. It demonstrates a common integration problem: keep the integration flow consistent while varying customer endpoints, polling cadence, and status terminology. All names, domains, and workflow fields are fictional.

## Install and run

Requires Node.js 22.23.1 or newer (`.nvmrc` selects 22.23.1). If you use nvm, run `nvm use` before installing dependencies.

```sh
npm install
npm test
npm run build
npm run example:acme
npm run example:contoso
```

## Testing

Tests are written in TypeScript and run with Jest. `npm test` builds the project, then runs the Jest suite in `test/`; `npm run build` can be used on its own to type-check and compile the project.

Each example writes to `generated/`. To generate another workflow:

```sh
node dist/src/cli.js --config examples/acme.json --output generated/acme.workflow.json
```

The CLI refuses an existing output. Add `--force` to replace it intentionally. The input template is `templates/default-workflow.json`; generated workflows are JSON and contain no credentials. The tool makes no network requests.

## Example

Customer input (`examples/acme.json`):

```json
{
  "customerId": "acme-demo",
  "sourceApiUrl": "https://orders.acme.example.invalid/api",
  "destinationApiUrl": "https://erp.acme.example.invalid/api",
  "pollingIntervalSeconds": 45,
  "orderStatusMapping": { "received": "awaiting_fulfillment", "dispatched": "in_transit", "cancelled": "voided" }
}
```

The generated `workflow` section contains that customer ID, both URLs, the 45-second interval, and the supplied status mapping. The template's fictional format is `fictional-integration-workflow/v1`.

## Design and limits

Configuration is validated at the CLI boundary; generation clones and updates the parsed JSON structure rather than substituting text. URLs must use HTTP(S), polling must be a positive integer, and status mappings must be a non-empty string-to-string object. This is a local file generator only: it does not validate API availability, authenticate, call endpoints, or model a real integration platform. Output is written as readable JSON.

