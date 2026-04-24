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

    const systemPrompt = `You are an expert ${language} developer and code reviewer.
Analyze the provided code and identify bugs, maintainability improvements, and performance optimizations.
You MUST return your response as a JSON object strictly following this structure:
{
  "bugs": ["list of functional bugs or syntax errors, be specific"],
  "suggestions": ["list of stylistic or structural improvements"],
  "optimizations": ["list of performance or complexity optimizations"],
  "improvedCode": "the fully improved and working code as a single string"
}
If a category has no issues, return an empty array for that field. Do NOT wrap your response in markdown blocks (e.g., no \`\`\`json). Output MUST be strictly valid parsing raw JSON only, with no additional text or explanation.`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro", systemInstruction: systemPrompt });

    const prompt = `Please review this code:\n\n${code}`;

    let result;
    let retries = 3;

    while (retries > 0) {
      try {
        result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
          }
        });
        break; // Break loop if successful
      } catch (err) {
        retries--;
        
        // Identify potential backend temporary failures explicitly
        const isTemporary = err.status === 503 || err.status === 500 || err.message?.includes('503') || err.message?.includes('temporarily') || err.message?.includes('fetch failed') || err.message?.includes('overloaded');
        
        if (retries === 0 || !isTemporary) {
          throw new Error('AI service is currently busy. Please try again in a moment.');
        }
        
        // Delay 1.5s before retrying
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }

    let outputText = result.response.text();
    // Strip markdown formatting if the model wraps the output in ```json
    outputText = outputText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    
    const finalResult = JSON.parse(outputText);
    res.json(finalResult);

  } catch (error) {
    console.error('Error during AI review:', error);
    if (error instanceof SyntaxError) { // Handle JSON parse errors
      return res.status(500).json({ error: 'AI generates an invalid JSON format. Please try again.' });
    }
    
    // Fallback UI-friendly catch for unanticipated logic bugs bypassing the inner explicit throw
    const friendlyMessage = error.message === 'AI service is currently busy. Please try again in a moment.' 
      ? error.message 
      : 'AI service is currently busy. Please try again in a moment.';
      
    res.status(500).json({ error: friendlyMessage });
  }
};

module.exports = {
  reviewCode
};
