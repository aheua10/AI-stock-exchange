FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY services/marketdata-svc/package.json ./services/marketdata-svc/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/utils/package.json ./packages/utils/

# Install pnpm
RUN npm install -g pnpm@8.15.0

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build
RUN pnpm --filter @ai-stock-exchange/marketdata-svc build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY services/marketdata-svc/package.json ./services/marketdata-svc/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/utils/package.json ./packages/utils/

# Install pnpm
RUN npm install -g pnpm@8.15.0

# Install production dependencies
RUN pnpm install --frozen-lockfile --prod

# Copy built files
COPY --from=builder /app/services/marketdata-svc/dist ./services/marketdata-svc/dist
COPY --from=builder /app/packages ./packages

WORKDIR /app/services/marketdata-svc

CMD ["node", "dist/main.js"]

