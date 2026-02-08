const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const services = [
  { name: 'orchestrator', path: 'services/orchestrator', needsDb: true, needsRedis: true },
  { name: 'strategy-svc', path: 'services/strategy-svc', needsDb: true, needsRedis: false },
  { name: 'executor-svc', path: 'services/executor-svc', needsDb: false, needsRedis: false },
  { name: 'marketdata-svc', path: 'services/marketdata-svc', needsDb: false, needsRedis: true },
  { name: 'portfolio-svc', path: 'services/portfolio-svc', needsDb: true, needsRedis: false },
];

console.log('🔍 Checking all services...\n');

const issues = [];

services.forEach((service) => {
  console.log(`\n📦 Checking ${service.name}...`);
  const servicePath = path.join(process.cwd(), service.path);
  
  // Check if service directory exists
  if (!fs.existsSync(servicePath)) {
    issues.push({ service: service.name, issue: 'Service directory does not exist' });
    console.log('  ❌ Service directory missing');
    return;
  }
  
  // Check for .env file
  const envPath = path.join(servicePath, '.env');
  if (!fs.existsSync(envPath)) {
    issues.push({ service: service.name, issue: 'Missing .env file' });
    console.log('  ⚠️  Missing .env file');
  } else {
    console.log('  ✅ .env file exists');
  }
  
  // Check for package.json
  const packageJsonPath = path.join(servicePath, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    issues.push({ service: service.name, issue: 'Missing package.json' });
    console.log('  ❌ Missing package.json');
    return;
  }
  
  // Check for node_modules
  const nodeModulesPath = path.join(servicePath, 'node_modules');
  if (!fs.existsSync(nodeModulesPath)) {
    issues.push({ service: service.name, issue: 'Missing node_modules - run pnpm install' });
    console.log('  ⚠️  Missing node_modules');
  } else {
    console.log('  ✅ node_modules exists');
  }
  
  // Check for Prisma client if service needs DB
  if (service.needsDb) {
    const prismaClientPath = path.join(servicePath, 'node_modules', '.prisma', 'client');
    if (!fs.existsSync(prismaClientPath)) {
      issues.push({ service: service.name, issue: 'Prisma client not generated - run prisma:generate' });
      console.log('  ⚠️  Prisma client not generated');
    } else {
      console.log('  ✅ Prisma client exists');
    }
  }
  
  // Check for dist folder (built code)
  const distPath = path.join(servicePath, 'dist');
  if (!fs.existsSync(distPath)) {
    console.log('  ℹ️  Not built yet (will build on first run)');
  } else {
    console.log('  ✅ Built code exists');
  }
  
  // Check main.ts exists
  const mainTsPath = path.join(servicePath, 'src', 'main.ts');
  if (!fs.existsSync(mainTsPath)) {
    issues.push({ service: service.name, issue: 'Missing src/main.ts' });
    console.log('  ❌ Missing src/main.ts');
  } else {
    console.log('  ✅ main.ts exists');
  }
});

console.log('\n\n📋 Summary:');
if (issues.length === 0) {
  console.log('✅ All services look good!');
} else {
  console.log(`⚠️  Found ${issues.length} issue(s):\n`);
  issues.forEach(({ service, issue }) => {
    console.log(`  • ${service}: ${issue}`);
  });
  
  console.log('\n🔧 Quick Fixes:');
  console.log('  1. Create .env files: node scripts/create-env-files.js');
  console.log('  2. Install dependencies: pnpm install');
  console.log('  3. Generate Prisma clients: pnpm --filter "./services/orchestrator" --filter "./services/strategy-svc" --filter "./services/portfolio-svc" exec prisma:generate');
  console.log('  4. Build packages: pnpm build:packages');
}






