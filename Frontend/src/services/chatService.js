import axios from "axios";

const API_BASE_URL = "http://localhost:5000";
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000; // 2 seconds
const TIMEOUT = 90000; // 90 seconds for large models

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ✅ First authenticate, then send chat message
const getResponse = async (message, persona = "Medical Assistant") => {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`🚀 Attempt ${attempt}/${MAX_RETRIES}: Getting response`, { message, persona });

      // ✅ Step 1: First authenticate
      console.log("🔐 Authenticating...");
      try {
        const authResponse = await axios.post(
          `${API_BASE_URL}/authenticate`,
          {},
          {
            timeout: TIMEOUT,
            headers: { "Content-Type": "application/json" },
          }
        );
        console.log("✅ Authentication successful:", authResponse.data);
      } catch (authError) {
        console.error("❌ Authentication failed:", authError.message);
        // Continue to chat request even if auth fails (auth might be optional)
      }

      // ✅ Step 2: Send chat message
      console.log("💬 Sending chat message...");
      const response = await axios.post(
        `${API_BASE_URL}/api/chatbot/query`,
        { message, persona },
        {
          timeout: TIMEOUT,
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log("📥 Received response:", response.data);

      if (!response.data || !response.data.reply) {
        throw new Error("Invalid API response - no reply field");
      }

      return response.data;

    } catch (error) {
      lastError = error;
      console.error(`❌ Error on attempt ${attempt}:`, error.message);

      // ✅ Handle specific error cases
      if (error.code === "ECONNREFUSED" || error.message.includes("Network Error")) {
        console.error("⚠ Server is not running or not accessible. Please start the backend.");
        throw new Error("Server is not running. Please start the backend server on port 5000.");
      }

      if (error.response) {
        const { status, data } = error.response;
        console.error(`📊 Server responded with status ${status}:`, data);

        if (status === 404) {
          if (error.config.url.includes('/authenticate')) {
            console.error("❌ Authentication endpoint not found. Check backend routes.");
          } else if (error.config.url.includes('/api/chatbot')) {
            console.error("❌ Chatbot endpoint not found. Check backend routes.");
          }
          throw new Error("Server endpoint not found. Please check backend configuration.");
        }

        if (status === 503) {
          console.log(`⏳ Server unavailable. Retrying in ${RETRY_DELAY / 1000} seconds...`);
          await sleep(RETRY_DELAY);
          continue;
        }

        if (status === 401) {
          console.error("❌ API authentication failed.");
          throw new Error("Unauthorized: Check API credentials.");
        }

        if (status === 400) {
          console.error("❌ Bad Request:", data);
          throw new Error(data.error || "Invalid request format.");
        }

        if (status === 500) {
          console.error("❌ Server internal error. This might be a backend issue.");
          if (attempt < MAX_RETRIES) {
            console.log(`🔄 Retrying in ${RETRY_DELAY / 1000} seconds...`);
            await sleep(RETRY_DELAY);
            continue;
          }
          throw new Error("Server encountered an internal error. Please try again later.");
        }
      }

      if (attempt < MAX_RETRIES) {
        console.log(`🔄 Retrying in ${RETRY_DELAY / 1000} seconds...`);
        await sleep(RETRY_DELAY);
      }
    }
  }

  console.error("❌ All attempts failed. Last error:", lastError);
  throw new Error("Could not get response from server after multiple attempts. Please check if the backend server is running and try again.");
};

// ✅ Add health check function
export const checkServerHealth = async () => {
  try {
    console.log("🏥 Checking server health...");
    const response = await axios.get(`${API_BASE_URL}/health`, {
      timeout: 5000,
    });
    console.log("✅ Server health:", response.data);
    return { healthy: true, data: response.data };
  } catch (error) {
    console.error("❌ Server health check failed:", error.message);
    return { healthy: false, error: error.message };
  }
};

// ✅ Add chatbot health check
export const checkChatbotHealth = async () => {
  try {
    console.log("🤖 Checking chatbot health...");
    const response = await axios.get(`${API_BASE_URL}/api/chatbot/health`, {
      timeout: 5000,
    });
    console.log("✅ Chatbot health:", response.data);
    return { healthy: true, data: response.data };
  } catch (error) {
    console.error("❌ Chatbot health check failed:", error.message);
    return { healthy: false, error: error.message };
  }
};

export default { 
  getResponse, 
  checkServerHealth, 
  checkChatbotHealth 
};