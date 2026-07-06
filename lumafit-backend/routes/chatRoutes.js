import express from "express";
import OpenAI from "openai";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    // Check if API key exists
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        error: "OPENROUTER_API_KEY is missing in .env",
      });
    }

    // Create OpenRouter client
    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    const userText =
      req.body.messages?.at(-1)?.content || "hi";

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are LumiFit AI Coach. Give fitness, workout, nutrition, and healthy lifestyle advice. Keep answers clear, practical, and friendly.",
        },
        {
          role: "user",
          content: userText,
        },
      ],
    });

    const reply =
      completion?.choices?.[0]?.message?.content ||
      "No response from AI";

    res.json({
      content: [
        {
          text: reply,
        },
      ],
    });

  } catch (err) {
    console.error("OpenRouter Error:", err);

    res.status(500).json({
      error: err.message || "Failed to get AI response",
    });
  }
});

export default router;