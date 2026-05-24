#!/usr/bin/env node

/**
 * Test MongoDB Connection
 * Quick script to verify MongoDB Atlas connection
 */

require('dotenv').config();
const mongoose = require('mongoose');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

console.log(`\n${colors.blue}🔍 Testing MongoDB Connection...${colors.reset}\n`);

console.log(`MongoDB URI: ${process.env.MONGODB_URI.replace(/:[^:@]+@/, ':****@')}`);
console.log(`JWT Secret Length: ${process.env.JWT_SECRET?.length || 0} characters\n`);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log(`${colors.green}✅ MongoDB Connected Successfully!${colors.reset}`);
    console.log(`${colors.green}✅ Database: ${mongoose.connection.name}${colors.reset}`);
    console.log(`${colors.green}✅ Host: ${mongoose.connection.host}${colors.reset}`);
    console.log(`${colors.green}✅ JWT Secret: Configured (${process.env.JWT_SECRET.length} chars)${colors.reset}\n`);
    
    console.log(`${colors.blue}📊 Connection Details:${colors.reset}`);
    console.log(`   - Ready State: ${mongoose.connection.readyState}`);
    console.log(`   - Database Name: ${mongoose.connection.db.databaseName}`);
    
    console.log(`\n${colors.green}🎉 Configuration is valid! You're ready to start.${colors.reset}\n`);
    
    process.exit(0);
  })
  .catch((error) => {
    console.log(`${colors.red}❌ MongoDB Connection Failed!${colors.reset}\n`);
    console.log(`${colors.red}Error: ${error.message}${colors.reset}\n`);
    
    console.log(`${colors.yellow}💡 Troubleshooting:${colors.reset}`);
    console.log(`   1. Check your MongoDB Atlas credentials`);
    console.log(`   2. Verify network access (whitelist your IP)`);
    console.log(`   3. Ensure database user has proper permissions`);
    console.log(`   4. Check if cluster is running\n`);
    
    process.exit(1);
  });

// Handle connection events
mongoose.connection.on('error', (err) => {
  console.log(`${colors.red}MongoDB Error: ${err.message}${colors.reset}`);
});

mongoose.connection.on('disconnected', () => {
  console.log(`${colors.yellow}MongoDB Disconnected${colors.reset}`);
});
