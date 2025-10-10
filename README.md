# AI Stock Exchange - Auto-Trading Orchestrator

A production-ready automated trading platform built with Node.js, NestJS, and microservices architecture. The Orchestrator service serves as the central gateway for authentication, user management, payment entitlements, and coordination of trading services.

## 🏗️ Architecture

```
┌─────────────────┐    HTTP/WS    ┌─────────────────────┐
│  Frontend (Web) │ ◄──────────► │    Orchestrator     │
│  Next.js/Angular│   AuthN/AuthZ │  (Nest HTTP + NATS) │
└─────────────────┘               └──────────┬──────────┘
                                             │ NATS
                    ┌────────────────────────┼────────────────────────┐
                    │                        │                        │
            ┌───────────────┐    ┌─────────────────┐    ┌─────────────────┐
            │ Strategy Svc  │    │ Executor Svc    │    │ MarketData Svc  │
            │  (Nest+NATS)  │    │ (Nest+NATS)     │    │  (Nest+NATS)    │
            └───────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20 LTS
- pnpm 8+
- Docker & Docker Compose
- PostgreSQL 15
- Redis 7
- NATS 2.10

### 1. Clone and Setup

```bash
git clone <repository-url>
cd ai-stock-exchange
pnpm install
```

### 2. Start Infrastructure

```bash
# Start PostgreSQL, Redis, NATS, and Jaeger
docker compose up -d

# Wait for services to be ready
docker compose ps
```

### 3. Setup Database

```bash
cd services/orchestrator

# Generate Prisma client
pnpm prisma:generate

# Run migrations
pnpm prisma:migrate

# Seed test data
pnpm prisma:seed
```

### 4. Start the Orchestrator

```bash
# From project root
pnpm dev

# Or from orchestrator directory
cd services/orchestrator
pnpm dev
```

The service will be available at:
- **API**: http://localhost:3000
- **Documentation**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/healthz

## 📋 Test Users

The seed script creates these test users:

| Email | Password | Role | Plan |
|-------|----------|------|------|
| admin@example.com | admin123 | admin | enterprise |
| trader@example.com | trader123 | trader | pro |
| viewer@example.com | viewer123 | viewer | free |

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `services/orchestrator/.env` and configure:

```bash
# Database
DATABASE_URL=postgresql://trader:trader@localhost:5432/trader?schema=public

# Redis
REDIS_URL=redis://localhost:6379

# NATS
NATS_URL=nats://localhost:4222

# JWT (auto-generated on first run)
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem

# Stripe (optional)
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_PRO=price_...
```

### JWT Keys

JWT keys are automatically generated on first startup. For production, generate your own:

```bash
cd services/orchestrator
npx ts-node src/modules/auth/keys/generate-keys.ts
```

## 📚 API Documentation

### Authentication

#### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "trader@example.com", "password": "trader123"}'
```

#### Get Profile
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer <your-jwt-token>"
```

### Health Checks

#### Liveness Probe
```bash
curl http://localhost:3000/healthz
```

#### Readiness Probe
```bash
curl http://localhost:3000/readyz
```

## 🧪 Testing

### Unit Tests
```bash
pnpm test
```

### E2E Tests
```bash
pnpm test:e2e
```

### Test Coverage
```bash
pnpm test:cov
```

## 🏗️ Development

### Project Structure

```
services/orchestrator/
├── src/
│   ├── modules/           # Feature modules
│   │   ├── auth/         # Authentication
│   │   ├── users/        # User management
│   │   └── payments/     # Stripe integration
│   ├── common/           # Shared components
│   │   ├── guards/       # Auth & authorization
│   │   ├── decorators/   # Custom decorators
│   │   ├── interceptors/ # Request/response handling
│   │   ├── filters/      # Exception handling
│   │   └── pipes/        # Validation
│   ├── infra/            # Infrastructure
│   │   ├── prisma/       # Database
│   │   ├── nats.client.ts # NATS client
│   │   └── redis.service.ts # Redis client
│   └── main.ts           # Application entry
├── test/                 # E2E tests
└── prisma/              # Database schema & migrations
```

### Adding New Features

1. **Create Module**: Add new feature module in `src/modules/`
2. **Add Routes**: Implement controllers with proper guards
3. **Database**: Update Prisma schema if needed
4. **Tests**: Add unit and e2e tests
5. **Documentation**: Update API docs

### Code Quality

```bash
# Lint code
pnpm lint

# Format code
pnpm format

# Type check
pnpm typecheck
```

## 🔒 Security Features

- **JWT Authentication**: RS256 with rotating keys
- **RBAC Authorization**: Role-based access control
- **Rate Limiting**: Redis-based per-user/IP limits
- **Input Validation**: Zod schema validation
- **CORS Protection**: Configurable origins
- **Request Logging**: Correlation IDs and structured logs

## 📊 Monitoring & Observability

- **Health Checks**: `/healthz` (liveness) and `/readyz` (readiness)
- **Structured Logging**: JSON logs with correlation IDs
- **OpenTelemetry**: Distributed tracing support
- **Swagger UI**: Interactive API documentation
- **Error Handling**: Standardized error responses

## 🚀 Deployment

### Docker

```bash
# Build image
docker build -t orchestrator .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e REDIS_URL=redis://... \
  orchestrator
```

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orchestrator
spec:
  replicas: 3
  selector:
    matchLabels:
      app: orchestrator
  template:
    metadata:
      labels:
        app: orchestrator
    spec:
      containers:
      - name: orchestrator
        image: orchestrator:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        livenessProbe:
          httpGet:
            path: /healthz
            port: 3000
        readinessProbe:
          httpGet:
            path: /readyz
            port: 3000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run the test suite
6. Submit a pull request

### Development Workflow

```bash
# Install dependencies
pnpm install

# Start infrastructure
docker compose up -d

# Run tests
pnpm test

# Start development server
pnpm dev
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` endpoint for API documentation
- **Issues**: Create an issue on GitHub
- **Health**: Monitor `/healthz` and `/readyz` endpoints

## 🔮 Roadmap

- [ ] Webhook service for broker integrations
- [ ] Multi-broker support
- [ ] Advanced backtesting engine
- [ ] Real-time WebSocket connections
- [ ] Mobile app integration
- [ ] Advanced analytics dashboard