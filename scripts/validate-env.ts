import dotenv from 'dotenv';

import { collectEnvironmentIssues, resolveEnvironmentMode } from '../lib/server/env';

dotenv.config();

function main(): void {
  const mode = resolveEnvironmentMode(process.env, process.argv.slice(2));
  const result = collectEnvironmentIssues(process.env, mode);

  if (result.issues.length > 0) {
    console.error(`Environment validation failed for ${result.mode}.`);

    for (const issue of result.issues) {
      console.error(`- ${issue}`);
    }

    process.exitCode = 1;
    return;
  }

  console.log(`Environment validation passed for ${result.mode}.`);
}

main();
