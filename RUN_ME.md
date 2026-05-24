# 🚀 How to Run the Server

## ✅ Setup Complete!

Your referral system is configured and ready to run!

---

## 🎯 Quick Start

### Option 1: Using npm (Recommended)
```bash
npm run dev
```

### Option 2: Using batch file (Windows)
```bash
start-server.bat
```

### Option 3: Direct node command
```bash
node src/server.js
```

---

## 🌐 Server Information

- **URL**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **API Base**: http://localhost:5000/api

---

## 🧪 Test the Server

### 1. Health Check
Open your browser or use curl:
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### 2. Register First User
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

### 3. Run All API Tests
Open a new terminal and run:
```bash
npm run test-api
```

---

## 📋 Available Commands

```bash
npm run dev              # Start the server
npm start                # Start the server (production)
npm run test-connection  # Test MongoDB connection
npm run test-api         # Test all API endpoints
```

---

## 🛑 Stop the Server

Press `Ctrl + C` in the terminal where the server is running.

---

## 📚 Next Steps

1. **Test the API**: Use Postman or curl to test endpoints
2. **Read API Docs**: Check [POSTMAN_COLLECTION.md](POSTMAN_COLLECTION.md)
3. **See Examples**: Check [EXAMPLES.md](EXAMPLES.md)
4. **Deploy**: Follow [DEPLOYMENT.md](DEPLOYMENT.md) for production

---

## 🎉 You're Ready!

Your referral system is running with:
- ✅ MongoDB Atlas connected
- ✅ JWT authentication enabled
- ✅ 15 API endpoints ready
- ✅ Fraud prevention active
- ✅ Reward system configured

**Start building!** 🚀
