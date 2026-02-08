@echo off
echo Building packages...
call pnpm --filter @ai-stock-exchange/contracts build
call pnpm --filter @ai-stock-exchange/utils build

echo.
echo Generating Prisma clients...
call pnpm --filter @ai-stock-exchange/orchestrator exec prisma:generate
call pnpm --filter @ai-stock-exchange/strategy-svc exec prisma:generate
call pnpm --filter @ai-stock-exchange/portfolio-svc exec prisma:generate

echo.
echo Done! Check for .env files in each service directory.
pause






