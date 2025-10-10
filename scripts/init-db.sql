-- Initialize the trading database
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create schemas for different services
CREATE SCHEMA IF NOT EXISTS orchestrator;
CREATE SCHEMA IF NOT EXISTS strategy;
CREATE SCHEMA IF NOT EXISTS portfolio;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA orchestrator TO trader;
GRANT ALL PRIVILEGES ON SCHEMA strategy TO trader;
GRANT ALL PRIVILEGES ON SCHEMA portfolio TO trader;
