const express = require("express");
const { chatbotQuery, healthCheck } = require("../controllers/chatbotController");

const router = express.Router();

// Health check endpoint
router.get("/health", healthCheck);

// Chatbot query endpoint - FIXED
router.post("/query", async (req, res) => {
    const { message, persona } = req.body;
    console.log("📝 Received chat request:", { message, persona });

    if (!message) {
        console.log("❌ Missing message in request");
        return res.status(400).json({ success: false, error: "Message is required" });
    }

    try {
        // ✅ Simply call the controller - it will handle the response
        await chatbotQuery(req, res);
    } catch (error) {
        console.error("❌ Error in chat route:", error);
        return res.status(500).json({ 
            success: false, 
            error: "Internal server error in route",
            details: error.message 
        });
    }
});

console.log("✅ Chatbot routes loaded at /api/chatbot");

module.exports = router;