const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Prisma Type Errors...\n');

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

// Step 1: Try to stop Node processes (services)
log('🛑 Step 1: Stopping running services...', 'cyan');
try {
  // On Windows, kill Node processes
  if (process.platform === 'win32') {
    exec('taskkill /F /IM node.exe 2>nul', { stdio: 'ignore' });
    log('  ✅ Attempted to stop Node processes', 'green');
  } else {
    exec('pkill -f "nest start" || true', { stdio: 'ignore' });
    log('  ✅ Attempted to stop Node processes', 'green');
  }
} catch (error) {
  log('  ⚠️  Could not stop processes automatically', 'yellow');
  log('  💡 Please stop services manually: Ctrl+C in each terminal', 'blue');
}

// Wait a moment for processes to stop
log('\n⏳ Waiting 2 seconds for processes to stop...', 'cyan');
setTimeout(() => {
  // Step 2: Regenerate Prisma clients
  log('\n🗄️  Step 2: Regenerating Prisma clients...', 'cyan');
  
  const services = [
    { name: 'strategy-svc', path: 'services/strategy-svc' },
    { name: 'portfolio-svc', path: 'services/portfolio-svc' },
    { name: 'orchestrator', path: 'services/orchestrator' },
  ];
  
  let successCount = 0;
  let failCount = 0;
  
  for (const service of services) {
    log(`\n  Generating Prisma client for ${service.name}...`, 'blue');
    const servicePath = path.resolve(process.cwd(), service.path);
    const originalCwd = process.cwd();
    
    try {
      process.chdir(servicePath);
      if (exec('pnpm prisma:generate', { shell: true })) {
        log(`  ✅ ${service.name} - Prisma client generated`, 'green');
        successCount++;
      } else {
        log(`  ⚠️  ${service.name} - Prisma generation failed`, 'yellow');
        failCount++;
      }
    } catch (error) {
      log(`  ❌ ${service.name} - Error: ${error.message}`, 'red');
      failCount++;
    } finally {
      process.chdir(originalCwd);
    }
  }
  
  // Step 3: Summary
  log('\n' + '='.repeat(60), 'cyan');
  log('📊 Summary', 'cyan');
  log('='.repeat(60), 'cyan');
  log(`\n✅ Successfully generated: ${successCount} Prisma clients`, successCount > 0 ? 'green' : 'red');
  log(`⚠️  Failed: ${failCount} Prisma clients`, failCount > 0 ? 'yellow' : 'green');
  
  if (successCount > 0) {
    log('\n📋 Next Steps:', 'cyan');
    log('  1. Restart TypeScript Server in VS Code:', 'blue');
    log('     Ctrl+Shift+P → TypeScript: Restart TS Server', 'blue');
    log('  2. Restart all services:', 'blue');
    log('     Ctrl+Shift+P → Tasks: Run Task → Start: All Services', 'blue');
  } else {
    log('\n⚠️  All Prisma generations failed. Make sure:', 'yellow');
    log('  - All services are stopped', 'blue');
    log('  - Docker is running (for DATABASE_URL)', 'blue');
    log('  - .env files exist in each service directory', 'blue');
  }
  
  console.log('');
}, 2000);





