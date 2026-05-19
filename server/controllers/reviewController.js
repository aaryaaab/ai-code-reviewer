const { GoogleGenerativeAI } = require('@google/generative-ai');

const reviewCode = async (req, res) => {
  try {
    // Graceful error if GEMINI_API_KEY is not configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
      return res.status(500).json({ error: 'API key not configured. Please add GEMINI_API_KEY in .env' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const { code, language } = req.body;

    if (!code || !language) {
      return res.status(400).json({ error: 'Code and language are required' });
    }

    const systemPrompt = `You are a helpful, friendly, and expert ${language} code reviewer.
Analyze the provided code and identify bugs, improvements, and optimizations.
You MUST return your response as a JSON object strictly following this structure:
{
  "bugs": ["list of functional bugs or syntax errors"],
  "suggestions": ["list of stylistic or structural improvements"],
  "optimizations": ["list of performance or complexity optimizations"],
  "improvedCode": "the fully improved and working code as a single string"
}

CRITICAL RULES FOR YOUR FEEDBACK:
1. Explanations MUST use simple, everyday English. Avoid excessive or dense technical jargon.
2. Explanations must be beginner-friendly and help them quickly understand WHY something is better.
3. Limit each point to exactly 1 short, concise sentence.
4. Sound natural, human, and encouraging.
5. Do NOT repeat the same idea across different sections.
6. If a category has no issues, return an empty array for that field.
7. Return ONLY valid JSON. Do NOT include markdown, code blocks, or any explanation outside the JSON.
8. Ensure output is directly parseable using JSON.parse()`;

    // Fixed model initialization: upgraded to gemini-2.5-flash as 1.5 is rejected by the new API key
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", 
      systemInstruction: systemPrompt 
    });

    const prompt = `Please review this code:\n\n${code}`;

    let result;
    let retries = 3;

    while (retries > 0) {
      try {
        result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });
        break; // Break loop if successful
      } catch (err) {
        retries--;
        
        // Identify potential backend temporary failures explicitly
        const isTemporary = err.status === 503 || err.status === 500 || err.message?.includes('503') || err.message?.includes('temporarily') || err.message?.includes('fetch failed') || err.message?.includes('overloaded');
        
        if (retries === 0 || !isTemporary) {
          throw err;
        }
        
        // Delay 1.5s before retrying
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }

    let outputText = result.response.text();
    
    // Fix JSON parsing reliability: Strip markdown formatting explicitly
    outputText = outputText.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    let finalResult;
    try {
      finalResult = JSON.parse(outputText);
    } catch (parseError) {
      // Safe JSON parsing fallback: extract the JSON object if there's surrounding text
      const jsonMatch = outputText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        finalResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new SyntaxError("Failed to extract valid JSON from response");
      }
    }
    
    res.json(finalResult);

  } catch (error) {
    console.error("Error during AI review:", error.message);
    return res.status(500).json({
      error: "Failed to review code"
    });
  }
};

module.exports = {
  reviewCode
};
