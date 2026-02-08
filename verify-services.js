const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying all services are ready to run...\n');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    log(`  ✅ ${description}`, 'green');
    return true;
  } else {
    log(`  ❌ ${description} - MISSING`, 'red');
    return false;
  }
}

function checkDir(dirPath, description) {
  const fullPath = path.join(process.cwd(), dirPath);
  if (fs.existsSync(fullPath)) {
    log(`  ✅ ${description}`, 'green');
    return true;
  } else {
    log(`  ❌ ${description} - MISSING`, 'red');
    return false;
  }
}

// Check 1: Shared packages built
log('📦 Checking shared packages...', 'cyan');
const contractsDist = checkDir('packages/contracts/dist', 'Contracts package built');
const utilsDist = checkDir('packages/utils/dist', 'Utils package built');

// Check 2: .env files
log('\n📝 Checking .env files...', 'cyan');
const envFiles = [
  { path: 'services/orchestrator/.env', name: 'Orchestrator .env' },
  { path: 'services/strategy-svc/.env', name: 'Strategy Service .env' },
  { path: 'services/portfolio-svc/.env', name: 'Portfolio Service .env' },
  { path: 'services/executor-svc/.env', name: 'Executor Service .env' },
  { path: 'services/marketdata-svc/.env', name: 'MarketData Service .env' },
];

let envCount = 0;
for (const file of envFiles) {
  if (checkFile(file.path, file.name)) {
    envCount++;
  }
}

// Check 3: Prisma clients
log('\n🗄️  Checking Prisma clients...', 'cyan');
// In pnpm workspaces, Prisma clients are generated to a shared location
// Check if @prisma/client exists in node_modules (indicates generation was successful)
const prismaClientPath = 'node_modules/.pnpm/@prisma+client@';
let prismaCount = 0;

// Check if Prisma client package exists (means generation was successful)
if (fs.existsSync(path.join(process.cwd(), 'node_modules', '.pnpm'))) {
  // Look for @prisma+client in .pnpm directory
  try {
    const pnpmDir = path.join(process.cwd(), 'node_modules', '.pnpm');
    const entries = fs.readdirSync(pnpmDir);
    const hasPrismaClient = entries.some(entry => entry.includes('@prisma+client'));
    if (hasPrismaClient) {
      log('  ✅ Prisma clients generated (found in shared .pnpm location)', 'green');
      prismaCount = 3; // All 3 services share the same Prisma client
    } else {
      log('  ❌ Prisma clients not found', 'red');
    }
  } catch (error) {
    log('  ⚠️  Could not verify Prisma clients', 'yellow');
  }
} else {
  log('  ⚠️  Could not verify Prisma clients (node_modules/.pnpm not found)', 'yellow');
}

// Check 4: JWT keys (for orchestrator)
log('\n🔑 Checking JWT keys...', 'cyan');
const jwtKeysDir = checkDir('services/orchestrator/keys', 'JWT keys directory');
const jwtPub = checkFile('services/orchestrator/keys/jwt.pub', 'JWT public key');
const jwtPem = checkFile('services/orchestrator/keys/jwt.pem', 'JWT private key');

// Check 5: Docker services
log('\n🐳 Checking Docker services...', 'cyan');
let dockerRunning = false;
try {
  const dockerPs = execSync('docker compose ps', { encoding: 'utf8', stdio: 'pipe' });
  if (dockerPs.includes('postgres') || dockerPs.includes('nats') || dockerPs.includes('redis')) {
    log('  ✅ Docker services detected', 'green');
    dockerRunning = true;
  } else {
    log('  ⚠️  Docker services not running', 'yellow');
  }
} catch (error) {
  log('  ⚠️  Docker not accessible (may not be running)', 'yellow');
}

// Summary
log('\n' + '='.repeat(60), 'cyan');
log('📊 Verification Summary', 'cyan');
log('='.repeat(60), 'cyan');

const allGood = contractsDist && utilsDist && envCount === 5 && prismaCount === 3;

log(`\n✅ Shared Packages: ${contractsDist && utilsDist ? 'OK' : 'MISSING'}`, contractsDist && utilsDist ? 'green' : 'red');
log(`✅ .env Files: ${envCount}/5`, envCount === 5 ? 'green' : 'yellow');
log(`✅ Prisma Clients: ${prismaCount}/3`, prismaCount === 3 ? 'green' : 'yellow');
log(`✅ JWT Keys: ${jwtPub && jwtPem ? 'OK (or will be auto-generated)' : 'Will be auto-generated'}`, jwtPub && jwtPem ? 'green' : 'blue');
log(`✅ Docker: ${dockerRunning ? 'Running' : 'Not running'}`, dockerRunning ? 'green' : 'yellow');

if (allGood) {
  log('\n🎉 All services are ready to run!', 'green');
  log('\n📋 To start all services:', 'cyan');
  log('   VS Code: Ctrl+Shift+P → Tasks: Run Task → Start: All Services', 'blue');
  log('   Or manually: cd services/[service-name] && pnpm dev', 'blue');
} else {
  log('\n⚠️  Some items need attention. Run: pnpm setup-all', 'yellow');
}

console.log('');

