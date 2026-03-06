const path = require('path');
// This forces dotenv to look in the 'backend' folder for the .env file
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' })); 

// Now process.env.GEMINI_API_KEY will be populated correctly
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/analyze', async (req, res) => {
    try {
        const { image } = req.body;
        
        if (!image) {
            return res.status(400).json({ error: "No image data received" });
        }
// Update this line in your route
const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash" 
});
        // Formatted for the latest Google AI SDK
        const result = await model.generateContent([
            { text: "Identify this object and mention one interesting fact about it. (Max 15 words)" },
            { inlineData: { data: image, mimeType: "image/jpeg" } }
        ]);

        const response = await result.response;
        const text = response.text();
        
        console.log("🚀 AI Response:", text);
        res.json({ text: text });

    } catch (error) {
        console.error("❌ GEMINI API ERROR:", error.message);
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ AI Server running on http://localhost:${PORT}`);
    
    // STARTUP CHECK: Verify the API key is loaded
    if (!process.env.GEMINI_API_KEY) {
        console.error("⚠️  WARNING: GEMINI_API_KEY is not defined in your .env file!");
    } else {
        console.log("🔑 API Key loaded successfully.");
    }
});