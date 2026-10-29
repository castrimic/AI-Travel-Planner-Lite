
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.get("/", (req, res) => {
  res.sendFile("index.html", { root: process.cwd() });
});

app.post("/api/plan", async (req, res) => {
  try {
    const { destination, days, budget, style } = req.body;

    if (
      typeof destination !== "string" ||
      !destination.trim() ||
      destination.length > 100 ||
      !Number.isInteger(days) ||
      days < 1 || days > 14 ||
      !Number.isFinite(budget) ||
      budget <= 0 || budget > 100000 ||
      typeof style !== "string"
    ) {
      return res.status(400).json({
        error: "Please enter valid travel details."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "OpenAI API key is missing."
      });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const dailyBudget = Math.round(budget / days);

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: `
        You are a helpful AI travel planning assistant.

        Create realistic and personalized travel itineraries.

        Include:
        1. A brief trip overview
        2. A day-by-day itinerary
        3. Food recommendations
        4. Estimated daily expenses
        5. A budget breakdown
        6. Three helpful travel tips

        Use clear headings and short paragraphs.
        Keep the response easy to understand.
        Do not exceed the user's total budget.
        State that prices are estimates.
        Do not claim prices or opening hours are verified.
        Be honest if the budget is unrealistic.
      `,
      input: `
        Destination: ${destination}
        Number of days: ${days}
        Total budget in USD: $${budget}
        Travel style: ${style}
        Approximate daily budget: $${dailyBudget}

        Create the personalized travel itinerary.
      `
    });

    res.json({
      itinerary: response.output_text
    });

  } catch (error) {
    console.error("Travel planning error:", error.message);

    res.status(500).json({
      error: "Unable to generate itinerary. Check API setup."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Travel Planner running on port ${PORT}`);
});
