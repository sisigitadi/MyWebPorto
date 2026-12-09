import { execSync } from 'node:child_process';

const prevSha = process.env.VERCEL_GIT_PREVIOUS_SHA;

// If we are not in Vercel, no previous deployment exists, or build cache was cleared (manual redeploy), proceed
if (!prevSha || process.env.VERCEL_FORCE_NO_BUILD_CACHE === '1') {
  console.log('[vercel-ignore] No previous deployment SHA or forced rebuild detected. Proceeding with build.');
  process.exit(1);
}

try {
  // Verify previous SHA exists in git history (handles shallow clone edge cases)
  execSync(`git rev-parse --verify "${prevSha}"`, { stdio: 'ignore' });
  const headSha = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();

  // Manual/API redeploys of the exact same commit compare SHA against itself; never treat as docs-only
  if (prevSha === headSha) {
    console.log('[vercel-ignore] Previous SHA matches HEAD (manual/API redeploy). Proceeding with build.');
    process.exit(1);
  }

  // Check diff excluding markdown, docs, github workflows, and images/mockups
  // git diff --quiet exits with 0 if NO changes found, 1 if changes found
  execSync(
    `git diff --quiet "${prevSha}" HEAD -- . ":(exclude)*.md" ":(exclude)docs" ":(exclude).github"`,
    { stdio: 'ignore' }
  );

  // If git diff exited 0, there are NO code changes
  console.log('[vercel-ignore] Only documentation or excluded files changed. Skipping build.');
  process.exit(0);
} catch {
  // Exit code 1 or error means changes were detected or comparison failed safely -> proceed with build
  console.log('[vercel-ignore] Code changes detected or fallback triggered. Proceeding with build.');
  process.exit(1);
}
