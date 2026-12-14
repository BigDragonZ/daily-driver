import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const issues = [];
let verifiedFiles = 0;

const resolveFromRoot = (relativePath) => path.join(projectRoot, relativePath);

function checkFile(relativePath) {
  const absolutePath = resolveFromRoot(relativePath);
  if (!existsSync(absolutePath) || !statSync(absolutePath).isFile()) {
    issues.push(`Missing required file: ${relativePath}`);
    return false;
  }
  verifiedFiles += 1;
  return true;
}

function readText(relativePath) {
  return readFileSync(resolveFromRoot(relativePath), 'utf8');
}

// 1. Core project documents and preference memory.
for (const doc of [
  'AGENTS.md',
  'CLAUDE.md',
  'CONTRIBUTING.md',
  'docs/ai-operating-system.md',
  'ai/memory/preferences.md',
]) {
  checkFile(doc);
}

// 2. daily-entry SOP and Skill metadata + references.
const sopPath = 'ai/sop/daily-entry.md';
const skillPath = '.claude/skills/daily-entry/SKILL.md';
checkFile(sopPath);
const hasSkill = checkFile(skillPath);

if (hasSkill) {
  const skillContent = readText(skillPath);
  const frontmatterMatch = skillContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!frontmatterMatch) {
    issues.push(`${skillPath}: missing YAML frontmatter block`);
  } else {
    const [, frontmatter, body] = frontmatterMatch;
    const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
    const descriptionMatch = frontmatter.match(/^description:\s*(.+)$/m);

    if (!nameMatch || nameMatch[1].trim() !== 'daily-entry') {
      issues.push(`${skillPath}: frontmatter must declare "name: daily-entry"`);
    }
    if (!descriptionMatch || descriptionMatch[1].trim().length === 0) {
      issues.push(`${skillPath}: frontmatter must declare a non-empty description`);
    }

    const referencedSops = [...new Set(body.match(/ai\/sop\/[a-z0-9-]+\.md/g) ?? [])];
    if (referencedSops.length === 0) {
      issues.push(`${skillPath}: body must reference at least one ai/sop/<name>.md`);
    }
    for (const ref of referencedSops) {
      if (!existsSync(resolveFromRoot(ref))) {
        issues.push(`${skillPath}: referenced SOP does not exist: ${ref}`);
      }
    }
  }
}

// 3. Synthetic evaluation specification structure.
const evalPath = 'ai/evals/daily-entry/cases.json';
let caseCount = 0;
if (checkFile(evalPath)) {
  try {
    const spec = JSON.parse(readText(evalPath));
    if (!Array.isArray(spec.cases) || spec.cases.length === 0) {
      issues.push(`${evalPath}: "cases" must be a non-empty array`);
    } else {
      const seenIds = new Set();
      for (const [index, testCase] of spec.cases.entries()) {
        const label = `${evalPath} case #${index + 1}`;
        if (!testCase || typeof testCase !== 'object') {
          issues.push(`${label}: must be an object`);
          continue;
        }
        if (typeof testCase.id !== 'string' || testCase.id.trim().length === 0) {
          issues.push(`${label}: missing non-empty string "id"`);
        } else if (seenIds.has(testCase.id)) {
          issues.push(`${evalPath}: duplicate case id "${testCase.id}"`);
        } else {
          seenIds.add(testCase.id);
          caseCount += 1;
        }

        if (!testCase.syntheticInput || typeof testCase.syntheticInput !== 'object') {
          issues.push(`${label} (${testCase.id ?? 'unknown'}): missing "syntheticInput" object`);
        }

        const expected = testCase.expected;
        if (!expected || typeof expected !== 'object') {
          issues.push(`${label} (${testCase.id ?? 'unknown'}): missing "expected" object`);
        } else {
          if (expected.navigationDepthAtMost !== 3) {
            issues.push(`${label} (${testCase.id}): expected.navigationDepthAtMost must be 3`);
          }
          if (expected.oneDailyPage !== true) {
            issues.push(`${label} (${testCase.id}): expected.oneDailyPage must be true`);
          }
          if (expected.rawTranscriptPersisted !== false) {
            issues.push(`${label} (${testCase.id}): expected.rawTranscriptPersisted must be false`);
          }
          if (expected.temporaryArtifactsRemoved !== true) {
            issues.push(`${label} (${testCase.id}): expected.temporaryArtifactsRemoved must be true`);
          }
        }
      }
    }
  } catch (error) {
    issues.push(`${evalPath}: invalid JSON (${error.message})`);
  }
}

// 4. Temporary artifacts must never be tracked by Git.
const gitResult = spawnSync('git', ['ls-files', '-z', '--', '.ai-tmp'], {
  cwd: projectRoot,
  encoding: 'utf8',
});
if (gitResult.error || gitResult.status !== 0) {
  issues.push(`Failed to inspect tracked .ai-tmp files: ${gitResult.error?.message ?? gitResult.stderr.trim()}`);
} else {
  const tracked = gitResult.stdout.split('\0').filter(Boolean);
  for (const file of tracked) {
    issues.push(`Temporary file must not be tracked by Git: ${file}`);
  }
}

if (issues.length > 0) {
  for (const issue of issues) {
    console.error(`[FAIL] ${issue}`);
  }
  console.error(`AI asset validation failed with ${issues.length} issue(s).`);
  process.exitCode = 1;
} else {
  console.log(
    `AI asset validation passed: ${verifiedFiles} files verified (${caseCount} evaluation cases), no tracked .ai-tmp files.`,
  );
  console.log('Note: checks cover structure and references only; content-quality evaluation follows the SOP in session.');
}
