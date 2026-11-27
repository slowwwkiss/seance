/* Spec traceability check: every task in a spec's tasks.md must cite at
 * least one requirement ID (REQ-XXX-N), and every requirement declared in a
 * requirements.md must be cited by at least one task. Exit 1 on any gap.
 * Run: node scripts/check-spec-traceability.mjs — wired to the spec hook. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const specsDir = path.join(__dirname, '..', '.kiro', 'specs');
const REQ_RE = /REQ-[A-Z]+-\d+/g;
const TASK_RE = /^\s*-\s*\[[ x]\]\s+(.*)$/;

let failures = 0;

for (const spec of fs.readdirSync(specsDir)) {
  const dir = path.join(specsDir, spec);
  if (!fs.statSync(dir).isDirectory()) continue;
  const reqFile = path.join(dir, 'requirements.md');
  const taskFile = path.join(dir, 'tasks.md');
  if (!fs.existsSync(reqFile) || !fs.existsSync(taskFile)) {
    console.error(spec + ': missing requirements.md or tasks.md');
    failures++;
    continue;
  }
  const reqText = fs.readFileSync(reqFile, 'utf8');
  const taskText = fs.readFileSync(taskFile, 'utf8');
  const declared = new Set(reqText.match(REQ_RE) || []);
  const cited = new Set();
  const taskLines = taskText.split('\n');
  taskLines.forEach((line, i) => {
    const m = line.match(TASK_RE);
    if (!m) return;
    const refs = m[1].match(REQ_RE) || [];
    if (!refs.length) {
      console.error(spec + ' tasks.md:' + (i + 1) + ': task cites no requirement: ' + m[1].slice(0, 80));
      failures++;
    }
    refs.forEach((r) => cited.add(r));
  });
  for (const r of cited) {
    if (!declared.has(r)) {
      console.error(spec + ': task cites undeclared requirement ' + r);
      failures++;
    }
  }
  for (const r of declared) {
    if (!cited.has(r)) {
      console.error(spec + ': requirement ' + r + ' has no implementing task');
      failures++;
    }
  }
  console.log(spec + ': ' + declared.size + ' requirements, ' + cited.size + ' cited by tasks.');
}

if (failures) {
  console.error('Spec traceability FAILED (' + failures + ' problem(s)).');
  process.exit(1);
}
console.log('Spec traceability OK.');
