const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing all services...\n');

// Step 1: Build packages
console.log('📦 Step 1: Building shared packages...');
try {
  console.log('  Building @ai-stock-exchange/contracts...');
  execSync('pnpm --filter @ai-stock-exchange/contracts build', { stdio: 'inherit' });
  console.log('  ✅ Contracts built\n');
} catch (error) {
  console.error('  ❌ Failed to build contracts:', error.message);
  process.exit(1);
}

try {
  console.log('  Building @ai-stock-exchange/utils...');
  execSync('pnpm --filter @ai-stock-exchange/utils build', { stdio: 'inherit' });
  console.log('  ✅ Utils built\n');
} catch (error) {
  console.error('  ❌ Failed to build utils:', error.message);
  process.exit(1);
}

// Step 2: Generate Prisma clients
console.log('🗄️  Step 2: Generating Prisma clients...\n');

const servicesWithPrisma = [
  { name: 'orchestrator', filter: '@ai-stock-exchange/orchestrator' },
  { name: 'strategy-svc', filter: '@ai-stock-exchange/strategy-svc' },
  { name: 'portfolio-svc', filter: '@ai-stock-exchange/portfolio-svc' },
];

for (const service of servicesWithPrisma) {
  try {
    console.log(`  Generating Prisma client for ${service.name}...`);
    execSync(`pnpm --filter ${service.filter} exec prisma:generate`, { stdio: 'inherit' });
    console.log(`  ✅ ${service.name} - Prisma client generated\n`);
  } catch (error) {
    console.error(`  ⚠️  ${service.name} - Prisma generation failed:`, error.message);
    console.log('  Continuing...\n');
  }
}

// Step 3: Check for .env files
console.log('📝 Step 3: Checking .env files...\n');

const envFiles = [
  'services/orchestrator/.env',
  'services/strategy-svc/.env',
  'services/portfolio-svc/.env',
  'services/executor-svc/.env',
  'services/marketdata-svc/.env',
];

let missingEnvFiles = [];

for (const envFile of envFiles) {
  const fullPath = path.join(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    console.log(`  ✅ ${envFile} exists`);
  } else {
    console.log(`  ⚠️  ${envFile} MISSING`);
    missingEnvFiles.push(envFile);
  }
}

console.log('\n');

if (missingEnvFiles.length > 0) {
  console.log('⚠️  Missing .env files:');
  missingEnvFiles.forEach(file => console.log(`   - ${file}`));
  console.log('\n📋 To create them:');
  console.log('   1. Open CREATE_ENV_FILES_NOW.md');
  console.log('   2. Copy the content for each service');
  console.log('   3. Create the .env file in each service directory');
  console.log('\n   Or run: node scripts/create-env-files.js\n');
} else {
  console.log('✅ All .env files exist!\n');
}

// Summary
console.log('✅ Setup complete!\n');
console.log('📋 Next steps:');
console.log('   1. Make sure Docker is running: docker compose up -d');
console.log('   2. Wait 10 seconds for services to initialize');
console.log('   3. Start services using VS Code tasks or manually');
console.log('\n🚀 Ready to start services!');






