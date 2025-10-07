
require("dotenv").config();
const fetch = require("node-fetch");

const HF_TOKEN = process.env.HF_TOKEN;
const MAX_RETRIES = 2;
const RETRY_DELAY = 2000;
const TIMEOUT = 15000; // Reduced timeout for better UX

const SYSTEM_PROMPT = "You are a helpful medical assistant. Provide clear, accurate, and concise responses to medical questions. Always emphasize consulting healthcare professionals for personal advice.";

// Sleep helper
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Timeout wrapper
const fetchWithTimeout = (url, options, timeout) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out")), timeout)
    ),
  ]);
};

// Clean AI response
const cleanResponse = (text) => {
  if (!text || typeof text !== "string") {
    return "I'm sorry, I couldn't generate a response. Please try again or consult a healthcare professional.";
  }

  let response = text.trim();

  // Remove any system prompts or artifacts
  response = response
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && 
                   !line.includes('You are a helpful medical assistant') &&
                   !line.includes('Question:') &&
                   !line.includes('Answer:'))
    .join(' ');

  // Ensure it's a reasonable length
  if (response.split(' ').length > 100) {
    response = response.split(' ').slice(0, 100).join(' ') + '...';
  }

  return response;
};

// Free Medical API sources
const getMedicalKnowledgeResponse = async (message) => {
  const apisToTry = [
    // Wikipedia Medical API
    async () => {
      const searchTerm = encodeURIComponent(message);
      const response = await fetchWithTimeout(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${searchTerm}`,
        { timeout: 5000 }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.extract && data.extract.length > 50) {
          return `${data.extract} (Source: Wikipedia)`;
        }
      }
      throw new Error("Wikipedia API failed");
    },

    // Medical Wikipedia search
    async () => {
      const response = await fetchWithTimeout(
        `https://en.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(message + " medical")}&srlimit=1&srprop=size`,
        { timeout: 5000 }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.query.search.length > 0) {
          const title = data.query.search[0].title;
          return `I found information about "${title}" on Wikipedia. For detailed medical information, please consult reliable medical sources.`;
        }
      }
      throw new Error("Wikipedia search failed");
    },

    // WHO ICD API (medical terminology)
    async () => {
      try {
        const response = await fetchWithTimeout(
          `https://icd-api.com/search?q=${encodeURIComponent(message)}`,
          { timeout: 5000 }
        );
        
        if (response.ok) {
          const data = await response.json();
          if (data.length > 0) {
            return `According to medical classification, "${message}" may relate to ${data[0].title}. Consult a doctor for accurate diagnosis.`;
          }
        }
      } catch (error) {
        // Silently fail and try next API
      }
      throw new Error("ICD API failed");
    }
  ];

  for (const apiCall of apisToTry) {
    try {
      const result = await apiCall();
      return result;
    } catch (error) {
      continue;
    }
  }

  throw new Error("All medical APIs failed");
};

// Enhanced Hugging Face with better error handling
const getHuggingFaceResponse = async (message) => {
  const MODELS = [
    "https://api-inference.huggingface.co/models/google/flan-t5-large",
    "https://api-inference.huggingface.co/models/microsoft/DialoGPT-large",
    "https://api-inference.huggingface.co/models/facebook/blenderbot-400M-distill"
  ];

  const prompt = `Medical question: ${message}\nAnswer as a medical assistant:`;

  for (const MODEL_URL of MODELS) {
    try {
      console.log(`🔄 Trying model: ${MODEL_URL}`);
      
      const response = await fetchWithTimeout(
        MODEL_URL,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              max_new_tokens: 150,
              temperature: 0.7,
              do_sample: true,
            },
          }),
        },
        TIMEOUT
      );

      if (response.ok) {
        const data = await response.json();
        const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
        
        if (generatedText && generatedText.length > 10) {
          return generatedText;
        }
      }
    } catch (error) {
      console.log(`Model ${MODEL_URL} failed:`, error.message);
      continue;
    }
    await sleep(1000);
  }
  
  throw new Error("All models failed");
};

// Intelligent medical response generator
const generateIntelligentMedicalResponse = (message) => {
  const lowerMessage = message.toLowerCase();
  
  // Medical condition patterns
  const conditionPatterns = {
    cancer: /cancer|tumor|oncology|chemotherapy|radiation/gi,
    heart: /heart|cardio|blood pressure|hypertension|cholesterol|attack/gi,
    diabetes: /diabetes|blood sugar|insulin|glucose/gi,
    respiratory: /asthma|breath|lung|respiratory|copd|pneumonia/gi,
    mental: /depression|anxiety|stress|mental|therapy|psychology/gi,
    infection: /infection|virus|bacteria|fever|cold|flu|covid/gi,
    pain: /pain|ache|hurt|sore|discomfort/gi,
    digestive: /stomach|digest|gut|bowel|constipation|diarrhea/gi
  };

  // Identify the medical category
  let detectedCondition = null;
  for (const [condition, pattern] of Object.entries(conditionPatterns)) {
    if (pattern.test(lowerMessage)) {
      detectedCondition = condition;
      break;
    }
  }

  // Generate context-aware response
  const responses = {
    cancer: "Cancer involves abnormal cell growth and can take many forms. Early detection through screening is crucial. Treatment options vary based on cancer type and stage. Please consult an oncologist for personalized information.",
    heart: "Heart health is vital for overall wellbeing. Common concerns include blood pressure, cholesterol, and cardiovascular function. Lifestyle changes and regular check-ups are important. Consult a cardiologist for specific concerns.",
    diabetes: "Diabetes affects blood sugar regulation. Management typically involves diet, exercise, medication, and monitoring. Different types require different approaches. Please consult an endocrinologist for personalized advice.",
    respiratory: "Respiratory health involves lungs and breathing. Conditions can range from asthma to infections. Proper diagnosis is essential for effective treatment. Consult a pulmonologist for respiratory issues.",
    mental: "Mental health is as important as physical health. Conditions like depression and anxiety are treatable with therapy, medication, and support. Please consult a mental health professional for personalized care.",
    infection: "Infections can be caused by viruses, bacteria, or other pathogens. Symptoms and treatments vary widely. Proper diagnosis is essential. Consult a doctor for suspected infections.",
    pain: "Pain can indicate various underlying conditions. The type, location, and duration help determine the cause. Please consult a healthcare provider for proper evaluation and pain management.",
    digestive: "Digestive health affects nutrient absorption and overall wellbeing. Symptoms can indicate various conditions. Consult a gastroenterologist for digestive concerns."
  };

  if (detectedCondition && responses[detectedCondition]) {
    return responses[detectedCondition];
  }

  // General medical response for unknown conditions
  return `Thank you for your question about "${message}". This appears to be a medical topic. For accurate information and personalized advice, I recommend consulting with a healthcare professional who can consider your specific situation. Would you like general information about any common health topics?`;
};

// Conversation handler
const handleConversation = (message, previousResponse = null) => {
  const lowerMessage = message.toLowerCase();

  // Greetings
  if (/hello|hi|hey|greetings/i.test(lowerMessage)) {
    return "Hello! I'm here to help with general medical information. What health topic would you like to know about?";
  }

  // Thanks
  if (/thank|thanks|appreciate/i.test(lowerMessage)) {
    return "You're welcome! I'm glad I could help. Is there anything else you'd like to know about health or medicine?";
  }

  // Goodbye
  if (/bye|goodbye|see you|farewell/i.test(lowerMessage)) {
    return "Goodbye! Take care of your health and don't hesitate to ask if you have more questions. Remember to consult healthcare professionals for personal medical advice.";
  }

  // Help
  if (/help|what can you do|how do you work/i.test(lowerMessage)) {
    return "I can provide general information about medical conditions, symptoms, treatments, and health topics. I'm not a substitute for professional medical advice. What would you like to know about?";
  }

  return null;
};

// Main controller function
exports.chatbotQuery = async (req, res) => {
  try {
    const { message, conversation_history } = req.body;
    
    console.log("🤖 Medical query received:", { message });

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }

    // First, check if it's a conversational message
    const conversationResponse = handleConversation(message, conversation_history);
    if (conversationResponse) {
      return res.json({ success: true, reply: conversationResponse });
    }

    let aiResponse = null;

    // Try Hugging Face if we have a token
    if (HF_TOKEN) {
      try {
        aiResponse = await getHuggingFaceResponse(message);
        console.log("✅ Hugging Face response successful");
      } catch (error) {
        console.log("❌ Hugging Face failed, trying medical APIs...");
      }
    }

    // Try free medical APIs
    if (!aiResponse) {
      try {
        aiResponse = await getMedicalKnowledgeResponse(message);
        console.log("✅ Medical API response successful");
      } catch (error) {
        console.log("❌ Medical APIs failed, using intelligent fallback...");
      }
    }

    // Use intelligent medical response generator
    if (!aiResponse) {
      aiResponse = generateIntelligentMedicalResponse(message);
      console.log("✅ Intelligent fallback response generated");
    }

    // Clean and return the response
    const cleanedResponse = cleanResponse(aiResponse);
    
    console.log("💬 Final response:", cleanedResponse);
    return res.json({ success: true, reply: cleanedResponse });

  } catch (error) {
    console.error("💥 Unexpected error:", error);
    
    // Final safety net
    const safetyResponse = "I apologize, I'm experiencing technical difficulties. Please try again shortly or consult a healthcare professional for urgent medical questions. You can ask me about general health topics like fever, headache, diabetes, or heart health.";
    return res.json({ success: true, reply: safetyResponse });
  }
};

// Health check function
exports.healthCheck = async (req, res) => {
  try {
    return res.json({ 
      success: true, 
      message: "Medical chatbot service is running",
      timestamp: new Date().toISOString(),
      hasHFToken: !!HF_TOKEN,
      features: [
        "Hugging Face AI models",
        "Wikipedia medical knowledge",
        "Intelligent fallback responses",
        "Conversation handling",
        "Medical condition detection"
      ]
    });
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      error: "Health check failed" 
    });
  }
};