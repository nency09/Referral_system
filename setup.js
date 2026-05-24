#!/usr/bin/env node

/**
 * Setup Script for Referral System
 * Helps initialize the project with proper configuration
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${msg}${colors.reset}\n`),
};

async function setup() {
  log.title('🚀 Referral System Setup');

  // Check if .env already exists
  if (fs.existsSync('.env')) {
    const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      log.info('Setup cancelled. Using existing .env file.');
      rl.close();
      return;
    }
  }

  log.info('Let\'s configure your referral system...\n');

  // Collect configuration
  const config = {};

  // Environment
  config.NODE_ENV = await question('Environment (development/production) [development]: ') || 'development';
  config.PORT = await question('Server port [5000]: ') || '5000';

  // Database
  log.title('📊 Database Configuration');
  const useAtlas = await question('Use MongoDB Atlas? (Y/n): ');
  
  if (useAtlas.toLowerCase() !== 'n') {
    log.info('Get your connection string from: https://cloud.mongodb.com');
    config.MONGODB_URI = await question('MongoDB Atlas URI: ');
  } else {
    const dbName = await question('Database name [referral_system]: ') || 'referral_system';
    config.MONGODB_URI = `mongodb://localhost:27017/${dbName}`;
  }

  // JWT
  log.title('🔐 Security Configuration');
  const generateSecret = await question('Generate random JWT secret? (Y/n): ');
  
  if (generateSecret.toLowerCase() !== 'n') {
    config.JWT_SECRET = require('crypto').randomBytes(32).toString('hex');
    log.success('Generated secure JWT secret');
  } else {
    config.JWT_SECRET = await question('JWT Secret (min 32 characters): ');
  }

  config.JWT_EXPIRE = await question('JWT expiration [7d]: ') || '7d';
  config.BCRYPT_ROUNDS = await question('Bcrypt rounds [12]: ') || '12';

  // Redis (optional)
  log.title('⚡ Redis Configuration (Optional)');
  const useRedis = await question('Use Redis for caching? (y/N): ');
  
  if (useRedis.toLowerCase() === 'y') {
    config.REDIS_HOST = await question('Redis host [localhost]: ') || 'localhost';
    config.REDIS_PORT = await question('Redis port [6379]: ') || '6379';
    config.REDIS_PASSWORD = await question('Redis password (leave empty if none): ') || '';
  }

  // Referral Configuration
  log.title('🎁 Referral Configuration');
  config.SIGNUP_REWARD = await question('Signup reward amount [0]: ') || '0';
  config.PURCHASE_REWARD = await question('Purchase reward amount [200]: ') || '200';
  config.REFERRER_REWARD = await question('Referrer reward amount [200]: ') || '200';

  // Frontend URL
  log.title('🌐 Frontend Configuration');
  config.FRONTEND_URL = await question('Frontend URL [http://localhost:3000]: ') || 'http://localhost:3000';

  // Rate Limiting
  log.title('🛡️ Rate Limiting');
  config.RATE_LIMIT_WINDOW_MS = await question('Rate limit window (ms) [900000]: ') || '900000';
  config.RATE_LIMIT_MAX_REQUESTS = await question('Max requests per window [100]: ') || '100';

  // Generate .env file
  log.title('📝 Generating .env file...');

  let envContent = `# Server Configuration
NODE_ENV=${config.NODE_ENV}
PORT=${config.PORT}

# Database
MONGODB_URI=${config.MONGODB_URI}

# JWT Configuration
JWT_SECRET=${config.JWT_SECRET}
JWT_EXPIRE=${config.JWT_EXPIRE}
JWT_COOKIE_EXPIRE=7

# Security
BCRYPT_ROUNDS=${config.BCRYPT_ROUNDS}

# Referral Configuration
REFERRAL_CODE_LENGTH=8
REFERRAL_CODE_PREFIX=
SIGNUP_REWARD=${config.SIGNUP_REWARD}
PURCHASE_REWARD=${config.PURCHASE_REWARD}
REFERRER_REWARD=${config.REFERRER_REWARD}

# Rate Limiting
RATE_LIMIT_WINDOW_MS=${config.RATE_LIMIT_WINDOW_MS}
RATE_LIMIT_MAX_REQUESTS=${config.RATE_LIMIT_MAX_REQUESTS}

# Frontend URL
FRONTEND_URL=${config.FRONTEND_URL}
`;

  if (useRedis.toLowerCase() === 'y') {
    envContent += `
# Redis Configuration
REDIS_HOST=${config.REDIS_HOST}
REDIS_PORT=${config.REDIS_PORT}
REDIS_PASSWORD=${config.REDIS_PASSWORD}
`;
  }

  fs.writeFileSync('.env', envContent);
  log.success('.env file created successfully!');

  // Create logs directory
  if (!fs.existsSync('logs')) {
    fs.mkdirSync('logs');
    log.success('Created logs directory');
  }

  // Summary
  log.title('✨ Setup Complete!');
  console.log('Your referral system is configured and ready to use.\n');
  console.log('Next steps:');
  console.log('  1. Install dependencies: npm install');
  console.log('  2. Start the server: npm run dev');
  console.log('  3. Test the API: curl http://localhost:' + config.PORT + '/health\n');
  console.log('Documentation:');
  console.log('  • Quick Start: QUICKSTART.md');
  console.log('  • API Reference: POSTMAN_COLLECTION.md');
  console.log('  • Examples: EXAMPLES.md');
  console.log('  • Deployment: DEPLOYMENT.md\n');

  rl.close();
}

// Run setup
setup().catch((error) => {
  log.error('Setup failed: ' + error.message);
  rl.close();
  process.exit(1);
});
