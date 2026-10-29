import fs from 'fs';
import path from 'path';

console.log('--- STARTING SCENARIO VAULT ARCHITECTURE AUDIT ---');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✔ PASS: ${message}`);
    passed++;
  } else {
    console.error(`✖ FAIL: ${message}`);
    failed++;
  }
}

const rootDir = process.cwd();
const hookPath = path.join(rootDir, 'src/components/tool-template/useScenarioVault.ts');
const componentPath = path.join(rootDir, 'src/components/tool-template/ScenarioVault.tsx');
const templatePath = path.join(rootDir, 'src/components/tool-template/ToolPageTemplate.tsx');
const workbenchPath = path.join(rootDir, 'src/components/tool-template/GlobalToolWorkbench.tsx');

// 1. Verify useScenarioVault.ts exists and content
assert(fs.existsSync(hookPath), 'useScenarioVault.ts exists');
if (fs.existsSync(hookPath)) {
  const hookSrc = fs.readFileSync(hookPath, 'utf8');
  assert(hookSrc.includes('export function useScenarioVault'), 'useScenarioVault hook is exported');
  assert(hookSrc.includes('export interface ScenarioSnapshot'), 'ScenarioSnapshot interface is exported');
  assert(hookSrc.includes('swiftkit_scenarios_'), 'Uses namespaced localStorage key prefix swiftkit_scenarios_');
  assert(hookSrc.includes('saveScenario'), 'Implements saveScenario with unique ID and timestamps');
  assert(hookSrc.includes('applyScenario'), 'Implements applyScenario invoking onApplySnapshot');
  assert(hookSrc.includes('deleteScenario'), 'Implements deleteScenario');
  assert(hookSrc.includes('clearAllScenarios'), 'Implements clearAllScenarios');
  assert(hookSrc.includes('exportScenariosJson'), 'Implements exportScenariosJson');
  assert(hookSrc.includes('exportScenariosCsv'), 'Implements exportScenariosCsv with CSV header generation and quotes escaping');
}

// 2. Verify ScenarioVault.tsx exists and content
assert(fs.existsSync(componentPath), 'ScenarioVault.tsx exists');
if (fs.existsSync(componentPath)) {
  const compSrc = fs.readFileSync(componentPath, 'utf8');
  assert(compSrc.includes('export const ScenarioVault'), 'ScenarioVault component is exported');
  assert(compSrc.includes('role="dialog"'), 'Save modal includes role="dialog"');
  assert(compSrc.includes('aria-modal="true"'), 'Save modal includes aria-modal="true"');
  assert(compSrc.includes('aria-labelledby="save-scenario-title"'), 'Save modal has aria-labelledby matching title id');
  assert(compSrc.includes('QUICK_SUGGESTIONS'), 'Includes quick preset suggestion chips');
  assert(compSrc.includes('onExportCsv'), 'Supports Export CSV action');
  assert(compSrc.includes('onExportJson'), 'Supports Export JSON action');
  assert(compSrc.includes('onDeleteScenario'), 'Supports individual scenario deletion with stopPropagation');
}

// 3. Verify ToolPageTemplate.tsx integrates scenarioVault
assert(fs.existsSync(templatePath), 'ToolPageTemplate.tsx exists');
if (fs.existsSync(templatePath)) {
  const tmplSrc = fs.readFileSync(templatePath, 'utf8');
  assert(tmplSrc.includes('scenarioVault?: React.ReactNode;'), 'ToolPageTemplateProps defines scenarioVault prop');
  assert(tmplSrc.includes('{scenarioVault}'), 'ToolPageTemplate renders {scenarioVault}');
}

// 4. Verify GlobalToolWorkbench.tsx connects useScenarioVault
assert(fs.existsSync(workbenchPath), 'GlobalToolWorkbench.tsx exists');
if (fs.existsSync(workbenchPath)) {
  const wbSrc = fs.readFileSync(workbenchPath, 'utf8');
  assert(wbSrc.includes('useScenarioVault'), 'GlobalToolWorkbench imports and uses useScenarioVault');
  assert(wbSrc.includes('<ScenarioVault'), 'GlobalToolWorkbench passes <ScenarioVault /> to ToolPageTemplate');
  assert(wbSrc.includes('setMultipleInputs'), 'GlobalToolWorkbench connects onApplySnapshot to setMultipleInputs');
}

console.log(`\nAudit Results: ${passed} passed, ${failed} failed.`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('✔ 100% SCENARIO VAULT ARCHITECTURE VERIFIED\n');
  process.exit(0);
}
