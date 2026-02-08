#!/usr/bin/env node
/**
 * Check all package.json files for version issues
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkPackage(pkgPath) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const issues = [];
  
  // Check dependencies
  const allDeps = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
  };
  
  for (const [dep, version] of Object.entries(allDeps)) {
    // Skip workspace dependencies
    if (version.startsWith('workspace:')) continue;
    
    // Check for known problematic versions
    if (dep === 'tsconfig-paths' && version.includes('4.2.1')) {
      issues.push({
        type: 'error',
        dep,
        version,
        message: 'tsconfig-paths 4.2.1 does not exist. Latest is 4.2.0',
      });
    }
    
    if (dep === '@opentelemetry/exporter-otlp-http' && version.includes('0.45')) {
      issues.push({
        type: 'error',
        dep,
        version,
        message: '@opentelemetry/exporter-otlp-http 0.45.x does not exist. Latest is 0.26.0',
      });
    }
  }
  
  return { name: pkg.name, path: pkgPath, issues };
}

function main() {
  log('🔍 Checking all package.json files for version issues...', 'cyan');
  console.log();
  
  const packages = [
    'package.json',
    'packages/contracts/package.json',
    'packages/utils/package.json',
    'services/orchestrator/package.json',
    'services/strategy-svc/package.json',
    'services/executor-svc/package.json',
    'services/marketdata-svc/package.json',
    'services/portfolio-svc/package.json',
  ];
  
  let totalIssues = 0;
  const results = [];
  
  for (const pkgPath of packages) {
    if (fs.existsSync(pkgPath)) {
      const result = checkPackage(pkgPath);
      results.push(result);
      totalIssues += result.issues.length;
    }
  }
  
  // Report results
  for (const result of results) {
    if (result.issues.length > 0) {
      log(`\n📦 ${result.name}`, 'yellow');
      log(`   Path: ${result.path}`, 'gray');
      for (const issue of result.issues) {
        if (issue.type === 'error') {
          log(`   ❌ ${issue.dep}@${issue.version}`, 'red');
          log(`      ${issue.message}`, 'gray');
        } else {
          log(`   ⚠️  ${issue.dep}@${issue.version}`, 'yellow');
          log(`      ${issue.message}`, 'gray');
        }
      }
    }
  }
  
  console.log();
  if (totalIssues === 0) {
    log('✅ All package versions look good!', 'green');
  } else {
    log(`❌ Found ${totalIssues} issue(s) that need to be fixed`, 'red');
    process.exit(1);
  }
}

main();

