# Terminal Fix - Use Node.js Scripts

The PowerShell terminal wrapper is broken. Use these Node.js scripts instead:

## ✅ Quick Fix (Recommended)

Run this single command:

```bash
node fix-all.js
```

This will:
1. Build shared packages
2. Generate Prisma clients
3. Check for .env files

## 📋 Manual Steps (If Script Fails)

### Step 1: Build Packages

Open a **new terminal** (not the broken one) and run:

```bash
pnpm --filter @ai-stock-exchange/contracts build
pnpm --filter @ai-stock-exchange/utils build
```

### Step 2: Generate Prisma Clients

```bash
pnpm --filter @ai-stock-exchange/orchestrator exec prisma:generate
pnpm --filter @ai-stock-exchange/strategy-svc exec prisma:generate
pnpm --filter @ai-stock-exchange/portfolio-svc exec prisma:generate
```

### Step 3: Create .env Files

See `CREATE_ENV_FILES_NOW.md` for exact content.

## 🔧 Alternative: Use VS Code Integrated Terminal

1. Press `` Ctrl+` `` to open VS Code terminal
2. Click the **dropdown** next to the `+` button
3. Select **"Command Prompt"** or **"Git Bash"** instead of PowerShell
4. Run commands there

## 🐛 If Terminal Still Broken

1. **Close Cursor completely**
2. **Reopen Cursor**
3. **Open a new terminal**: `` Ctrl+` ``
4. **Try the commands again**

Or use an external terminal:
- Open **Command Prompt** or **PowerShell** outside of Cursor
- Navigate to your project: `cd "C:\Users\Shai's Beast\Desktop\AI-stock-exchange"`
- Run the commands there

## ✅ Verify Terminal Works

Test with a simple command:
```bash
node --version
```

If this works, the terminal is fixed!




