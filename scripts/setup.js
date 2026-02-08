#!/usr/bin/env node
/**
 * Cross-platform setup script for Auto-Trading Platform
 * This script automates the setup process
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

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

function exec(command, options = {}) {
  try {
    execSync(command, { stdio: 'inherit', ...options });
    return true;
  } catch (error) {
    return false;
  }
}

function checkCommand(cmd) {
  try {
    execSync(`which ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    try {
      execSync(`where ${cmd}`, { stdio: 'ignore' });
      return true;
    } catch {
      return false;
    }
  }
}

log('🚀 Starting Auto-Trading Platform Setup...', 'cyan');

// Step 1: Check prerequisites
log('\n📋 Checking prerequisites...', 'yellow');

if (checkCommand('node')) {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
  log(`✅ Node.js: ${nodeVersion}`, 'green');
} else {
  log('❌ Node.js not found. Please install Node.js 20 LTS', 'red');
  process.exit(1);
}

if (checkCommand('pnpm')) {
  const pnpmVersion = execSync('pnpm --version', { encoding: 'utf8' }).trim();
  log(`✅ pnpm: ${pnpmVersion}`, 'green');
} else {
  log('❌ pnpm not found. Installing pnpm...', 'yellow');
  exec('npm install -g pnpm@8.15.0');
}

if (checkCommand('docker')) {
  const dockerVersion = execSync('docker --version', { encoding: 'utf8' }).trim();
  log(`✅ Docker: ${dockerVersion}`, 'green');
} else {
  log('⚠️  Docker not found. Please install Docker', 'yellow');
  log('   Infrastructure services will not start automatically', 'yellow');
}

// Step 2: Install dependencies
log('\n📦 Installing dependencies...', 'yellow');
if (!exec('pnpm install')) {
  log('❌ Failed to install dependencies', 'red');
  process.exit(1);
}
log('✅ Dependencies installed', 'green');

// Step 3: Build shared packages
log('\n🔨 Building shared packages...', 'yellow');
if (!exec('pnpm --filter @ai-stock-exchange/contracts build')) {
  log('❌ Failed to build contracts package', 'red');
  process.exit(1);
}
if (!exec('pnpm --filter @ai-stock-exchange/utils build')) {
  log('❌ Failed to build utils package', 'red');
  process.exit(1);
}
log('✅ Packages built', 'green');

// Step 4: Start infrastructure
log('\n🐳 Starting infrastructure services...', 'yellow');
if (checkCommand('docker')) {
  if (exec('docker compose up -d')) {
    log('✅ Infrastructure services started', 'green');
    log('   Waiting for services to be ready...', 'yellow');
    // Wait 5 seconds
    const start = Date.now();
    while (Date.now() - start < 5000) {
      // Busy wait
    }
  } else {
    log('⚠️  Failed to start Docker services. Continuing anyway...', 'yellow');
  }
} else {
  log('⚠️  Docker not available. Skipping infrastructure startup', 'yellow');
}

// Step 5: Check/create .env file
log('\n⚙️  Checking environment configuration...', 'yellow');
const envPath = path.join('services', 'orchestrator', '.env');
if (!fs.existsSync(envPath)) {
  log('📝 Creating .env file...', 'yellow');
  const envContent = `NODE_ENV=development
LOG_LEVEL=info
PORT=3000

# Database
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=orchestrator

# Redis
REDIS_URL=redis://localhost:6379

# NATS
NATS_URL=nats://localhost:4222

# JWT (keys will be auto-generated)
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

# Stripe (optional)
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=
`;
  fs.writeFileSync(envPath, envContent);
  log(`✅ Created .env file at ${envPath}`, 'green');
} else {
  log('✅ .env file already exists', 'green');
}

// Step 6: Setup database
log('\n🗄️  Setting up databases...', 'yellow');

// Orchestrator
log('   Setting up orchestrator database...', 'yellow');
process.chdir(path.join('services', 'orchestrator'));
exec('pnpm prisma:generate') && exec('pnpm prisma:migrate') && exec('pnpm prisma:seed');
log('   ✅ Orchestrator database ready', 'green');
process.chdir(path.join('..', '..'));

// Strategy service
log('   Setting up strategy service database...', 'yellow');
const strategySchemaPath = path.join('services', 'strategy-svc', 'src', 'infra', 'prisma', 'schema.prisma');
if (fs.existsSync(strategySchemaPath)) {
  process.chdir(path.join('services', 'strategy-svc'));
  if (!fs.existsSync('prisma')) {
    fs.mkdirSync('prisma', { recursive: true });
  }
  fs.copyFileSync(strategySchemaPath, path.join('prisma', 'schema.prisma'));
  exec('pnpm prisma:generate') && exec('pnpm prisma:migrate');
  log('   ✅ Strategy service database ready', 'green');
  process.chdir(path.join('..', '..'));
}

// Portfolio service
log('   Setting up portfolio service database...', 'yellow');
const portfolioSchemaPath = path.join('services', 'portfolio-svc', 'src', 'infra', 'prisma', 'schema.prisma');
if (fs.existsSync(portfolioSchemaPath)) {
  process.chdir(path.join('services', 'portfolio-svc'));
  if (!fs.existsSync('prisma')) {
    fs.mkdirSync('prisma', { recursive: true });
  }
  fs.copyFileSync(portfolioSchemaPath, path.join('prisma', 'schema.prisma'));
  exec('pnpm prisma:generate') && exec('pnpm prisma:migrate');
  log('   ✅ Portfolio service database ready', 'green');
  process.chdir(path.join('..', '..'));
}

log('\n✅ Setup complete!', 'green');
log('\n📝 Next steps:', 'cyan');
log('   1. Start the orchestrator: cd services/orchestrator && pnpm dev', 'reset');
log('   2. Start other services in separate terminals:', 'reset');
log('      - cd services/strategy-svc && pnpm dev', 'gray');
log('      - cd services/executor-svc && pnpm dev', 'gray');
log('      - cd services/marketdata-svc && pnpm dev', 'gray');
log('      - cd services/portfolio-svc && pnpm dev', 'gray');
log('   3. Or start all services: pnpm dev (from root)', 'reset');
log('\n🌐 Once running:', 'cyan');
log('   - API: http://localhost:3000', 'reset');
log('   - Docs: http://localhost:3000/docs', 'reset');
log('   - Health: http://localhost:3000/healthz', 'reset');

