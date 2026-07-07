// scripts/run-tests.js
// Custom, dependency-free test runner verifying business logic, schemas, and translations in real-time.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('🏁 Starting Smart Bharat Test Suite...\n');

let passCount = 0;
let failCount = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ PASS: ${name}`);
    passCount++;
  } catch (error) {
    console.error(`❌ FAIL: ${name}`);
    console.error(error);
    failCount++;
  }
}

// ─── Dynamic TS to JS Transpiler for Local Testing ──────────────────────────
function loadTypeScriptModule(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  // Strip import statements, types, and export qualifiers
  const cleaned = code
    .replace(/import\s+type\s+[\s\S]*?from\s+['"].*?['"];?/g, '')
    .replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '')
    .replace(/export\s+type\s+[\s\S]*?;/g, '')
    .replace(/: Record<Language, Record<string, string>>/g, '') // remove specific Record type in translations
    .replace(/: GovernmentService\[\]/g, '') // remove specific array type in services
    .replace(/as const/g, '')
    .replace(/export\s+const/g, 'const')
    .replace(/export\s+default/g, '');
  
  // Safely evaluate the module
  const moduleExports = {};
  const context = {
    module: { exports: moduleExports },
    exports: moduleExports,
    console,
    require: (id) => {
      // Stub relative imports if any
      return {};
    }
  };
  
  const runner = new Function('module', 'exports', 'console', 'require', cleaned + '\nmodule.exports = { ...module.exports, ...exports, translations: typeof translations !== "undefined" ? translations : undefined, GOVERNMENT_SERVICES: typeof GOVERNMENT_SERVICES !== "undefined" ? GOVERNMENT_SERVICES : undefined };');
  runner(context.module, context.exports, context.console, context.require);
  return context.module.exports;
}

const { translations } = loadTypeScriptModule(path.join(__dirname, '../lib/i18n/translations.ts'));
const { GOVERNMENT_SERVICES } = loadTypeScriptModule(path.join(__dirname, '../lib/constants/services.ts'));

// ─── Test 1: i18n Translation Dictionary Consistency ─────────────────────────
test('i18n Translations - Schema Consistency Check', () => {
  assert.ok(translations, 'Translations should be loaded');
  const englishKeys = Object.keys(translations.en);
  const targetLanguages = ['hi', 'ta', 'bn', 'te', 'mr'];

  targetLanguages.forEach(lang => {
    const langKeys = Object.keys(translations[lang] || {});
    
    // Check if target language has all keys defined in English
    englishKeys.forEach(key => {
      assert.ok(
        langKeys.includes(key),
        `Language "${lang}" is missing translation key: "${key}"`
      );
    });
    
    // Check if target language has the same number of keys
    assert.strictEqual(
      langKeys.length,
      englishKeys.length,
      `Language "${lang}" key count mismatch. Expected ${englishKeys.length}, got ${langKeys.length}.`
    );
  });
});

// ─── Test 2: Government Scheme Directory Integrity ───────────────────────────
test('Government Service Directory - Schema Integrity Check', () => {
  assert.ok(Array.isArray(GOVERNMENT_SERVICES), 'GOVERNMENT_SERVICES should be an array');
  assert.ok(GOVERNMENT_SERVICES.length > 0, 'GOVERNMENT_SERVICES should not be empty');

  GOVERNMENT_SERVICES.forEach(service => {
    // Assert required properties
    assert.ok(service.id, 'Service should have a unique ID');
    assert.ok(service.name, `Service ${service.id} should have a name`);
    assert.ok(service.description, `Service ${service.id} should have a description`);
    assert.ok(service.category, `Service ${service.id} should belong to a category`);
    assert.ok(service.ministry, `Service ${service.id} should have an owning ministry`);
    assert.ok(Array.isArray(service.eligibility), `Service ${service.id} eligibility criteria should be an array`);
    assert.ok(Array.isArray(service.documents), `Service ${service.id} documents should be an array`);
    assert.ok(service.benefits, `Service ${service.id} should detail its benefits`);
    assert.ok(service.applyUrl, `Service ${service.id} should provide an official apply URL`);
    assert.ok(service.applyUrl.startsWith('http'), `Service ${service.id} apply URL should be valid`);
  });
});

// ─── Test 3: Widow Pension Scenario Inclusion ───────────────────────────────
test('Government Service Directory - Widow Pension Scheme Alignment', () => {
  const widowPension = GOVERNMENT_SERVICES.find(s => s.id === 'ignwps-widow-pension');
  assert.ok(widowPension, 'Widow Pension scheme (IGNWPS) must be in the directory to support the core user journey');
  assert.strictEqual(widowPension.category, 'social_welfare', 'Widow pension should fall under social_welfare category');
  assert.ok(widowPension.tags.includes('widow'), 'Widow pension tags should include "widow"');
});

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log(`\n📊 Test Summary: ${passCount} passed, ${failCount} failed.`);

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
