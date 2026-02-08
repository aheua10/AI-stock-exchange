const fs = require('fs');
const path = require('path');

const envFiles = {
  'services/orchestrator/.env': `# Orchestrator Service - Environment Variables

NODE_ENV=development
LOG_LEVEL=info
PORT=3000

# Database Configuration
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

# Redis Configuration
REDIS_URL=redis://localhost:6379

# NATS Configuration
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

# JWT Configuration
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

# Stripe (Optional)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=
`,

  'services/strategy-svc/.env': `# Strategy Service - Environment Variables

NODE_ENV=development
LOG_LEVEL=info

# Database Configuration
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

# NATS Configuration
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
`,

  'services/portfolio-svc/.env': `# Portfolio Service - Environment Variables

NODE_ENV=development
LOG_LEVEL=info

# Database Configuration
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

# NATS Configuration
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
`,

  'services/executor-svc/.env': `# Executor Service - Environment Variables

NODE_ENV=development
LOG_LEVEL=info

# NATS Configuration
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

# Broker API Configuration - Alpaca (Optional)
ALPACA_KEY_ID=
ALPACA_SECRET_KEY=
ALPACA_BASE_URL=https://paper-api.alpaca.markets
`,

  'services/marketdata-svc/.env': `# MarketData Service - Environment Variables

NODE_ENV=development
LOG_LEVEL=info

# Redis Configuration
REDIS_URL=redis://localhost:6379

# NATS Configuration
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
`,
};

console.log('📝 Creating .env files for all services...\n');

let created = 0;
let skipped = 0;

for (const [filePath, content] of Object.entries(envFiles)) {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Create file if it doesn't exist
  if (fs.existsSync(fullPath)) {
    console.log(`⚠️  ${filePath} already exists - skipping`);
    skipped++;
  } else {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✅ Created ${filePath}`);
    created++;
  }
}

console.log(`\n✅ Done! Created ${created} files, skipped ${skipped} existing files.`);
console.log('\n📋 Next steps:');
console.log('   1. Regenerate Prisma clients: pnpm --filter "./services/orchestrator" --filter "./services/strategy-svc" --filter "./services/portfolio-svc" exec prisma:generate');
console.log('   2. Reinstall dependencies: pnpm install');
console.log('   3. Start services: pnpm dev');







