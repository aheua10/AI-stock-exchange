const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up all services...\n');

// ANSI colors for output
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

function exec(command, options = {}) {
  try {
    execSync(command, { stdio: 'inherit', ...options });
    return true;
  } catch (error) {
    return false;
  }
}

// Step 1: Build shared packages
log('\n📦 Step 1: Building shared packages...', 'cyan');
if (!exec('pnpm --filter @ai-stock-exchange/contracts build')) {
  log('❌ Failed to build contracts package', 'red');
  process.exit(1);
}
log('✅ Contracts package built', 'green');

if (!exec('pnpm --filter @ai-stock-exchange/utils build')) {
  log('❌ Failed to build utils package', 'red');
  process.exit(1);
}
log('✅ Utils package built', 'green');

// Step 2: Create .env files
log('\n📝 Step 2: Creating .env files...', 'cyan');

const envFiles = {
  'services/orchestrator/.env': `NODE_ENV=development
LOG_LEVEL=info
PORT=3000

DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

REDIS_URL=redis://localhost:6379

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=
`,

  'services/strategy-svc/.env': `NODE_ENV=development
LOG_LEVEL=info

DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
`,

  'services/portfolio-svc/.env': `NODE_ENV=development
LOG_LEVEL=info

DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
`,

  'services/executor-svc/.env': `NODE_ENV=development
LOG_LEVEL=info

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

ALPACA_KEY_ID=
ALPACA_SECRET_KEY=
ALPACA_BASE_URL=https://paper-api.alpaca.markets
`,

  'services/marketdata-svc/.env': `NODE_ENV=development
LOG_LEVEL=info

REDIS_URL=redis://localhost:6379

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
`,
};

let createdCount = 0;
let existingCount = 0;

for (const [filePath, content] of Object.entries(envFiles)) {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  if (fs.existsSync(fullPath)) {
    log(`  ⚠️  ${filePath} already exists (skipping)`, 'yellow');
    existingCount++;
  } else {
    fs.writeFileSync(fullPath, content, 'utf8');
    log(`  ✅ Created ${filePath}`, 'green');
    createdCount++;
  }
}

log(`\n✅ Created ${createdCount} .env files, ${existingCount} already existed`, 'green');

// Step 3: Generate Prisma clients
log('\n🗄️  Step 3: Generating Prisma clients...', 'cyan');

const servicesWithPrisma = [
  { name: 'orchestrator', filter: '@ai-stock-exchange/orchestrator' },
  { name: 'strategy-svc', filter: '@ai-stock-exchange/strategy-svc' },
  { name: 'portfolio-svc', filter: '@ai-stock-exchange/portfolio-svc' },
];

let prismaSuccess = 0;
let prismaFailed = 0;

for (const service of servicesWithPrisma) {
  log(`  Generating Prisma client for ${service.name}...`, 'blue');
  const servicePath = path.resolve(process.cwd(), 'services', service.name);
  const originalCwd = process.cwd();
  
  try {
    // Change to service directory and run the command
    process.chdir(servicePath);
    if (exec('pnpm prisma:generate', { shell: true })) {
      log(`  ✅ ${service.name} - Prisma client generated`, 'green');
      prismaSuccess++;
    } else {
      log(`  ⚠️  ${service.name} - Prisma generation failed (may need DATABASE_URL)`, 'yellow');
      prismaFailed++;
    }
  } catch (error) {
    log(`  ⚠️  ${service.name} - Prisma generation failed: ${error.message}`, 'yellow');
    prismaFailed++;
  } finally {
    process.chdir(originalCwd);
  }
}

log(`\n✅ Generated ${prismaSuccess} Prisma clients, ${prismaFailed} failed`, prismaSuccess > 0 ? 'green' : 'yellow');

// Step 4: Check Docker
log('\n🐳 Step 4: Checking Docker services...', 'cyan');
try {
  const dockerPs = execSync('docker compose ps', { encoding: 'utf8', stdio: 'pipe' });
  if (dockerPs.includes('postgres') || dockerPs.includes('nats') || dockerPs.includes('redis')) {
    log('  ✅ Docker services detected', 'green');
  } else {
    log('  ⚠️  Docker services not running. Run: docker compose up -d', 'yellow');
  }
} catch (error) {
  log('  ⚠️  Docker not accessible. Make sure Docker Desktop is running.', 'yellow');
}

// Step 5: Summary
log('\n' + '='.repeat(60), 'cyan');
log('✅ Setup Complete!', 'green');
log('='.repeat(60), 'cyan');

log('\n📋 Next Steps:', 'cyan');
log('  1. Make sure Docker is running: docker compose up -d', 'blue');
log('  2. Wait 10 seconds for services to initialize', 'blue');
log('  3. Start services using:', 'blue');
log('     - VS Code Tasks: Ctrl+Shift+P → Tasks: Run Task → Start: All Services', 'blue');
log('     - Or manually: cd services/[service-name] && pnpm dev', 'blue');

log('\n🔍 Verify Setup:', 'cyan');
log('  - Orchestrator: http://localhost:3000/healthz', 'blue');
log('  - All microservices should show "listening on NATS"', 'blue');

log('\n📝 Note:', 'yellow');
log('  - JWT keys will be auto-generated on first orchestrator startup', 'blue');
log('  - Database migrations may be needed (run prisma:migrate in each service)', 'blue');
log('  - Fill in ALPACA_KEY_ID and ALPACA_SECRET_KEY in executor-svc/.env for real trading', 'blue');

console.log('');

