const express = require("express");
const chatbotRoutes = require("./chatbotRoutes");
const sentimentRoutes = require("./sentimentRoutes");

const router = express.Router();

// ✅ Updated routes
router.use("/chatbot", chatbotRoutes);
router.use("/sentiment", sentimentRoutes);

// ✅ Add health check endpoint directly here
router.get("/health", (req, res) => {
    res.json({ 
        success: true, 
        message: "API Router is working",
        timestamp: new Date().toISOString(),
        endpoints: [
            "/api/chatbot/query",
            "/api/chatbot/health",
            "/api/sentiment/analyze"
        ]
    });
});

console.log("✅ API routes loaded successfully");
console.log("📋 Available endpoints:");
console.log("   - POST /api/chatbot/query");
console.log("   - GET  /api/chatbot/health");
console.log("   - POST /api/sentiment/analyze");
console.log("   - GET  /api/health");

module.exports = router;