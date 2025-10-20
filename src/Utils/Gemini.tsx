// utils/geminiDestination.ts

import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = "AIzaSyALgO5qpSOjas-aNNkR6KoG8JGkTlXPys8";
const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
});

const generationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 8192,
  responseModalities: [],
  responseMimeType: "text/plain",
};

export const GeminiDestination = async (location: string) => {
  try {
    const chatSession = model.startChat({
      generationConfig,
      history: [
        {
          role: "user",
          parts: [
            {
              text: `Given a location, return a JSON array of 10–15 famous or notable destinations (tourist spots, landmarks, natural wonders, or cultural places) located in or near that area.\n\nFormat the output strictly as a JSON array like the example below. Each destination should include:\n\n    name: The name of the destination.\n\n    description: A beautifully crafted description with emojis that makes the place sound exciting or unique.\n\n    image: A short and effective keyword for retrieving a related image from an image search API (avoid long phrases or sentences).\n\n    category: One of these categories: "Landmark", "Nature", "Museum", "Park", "Beach", "Shopping", "Restaurant", "Entertainment", "Religious", "Historical", or "Other".\n\n    rating: A number between 1 and 5 representing the general tourist rating.\n\nExample output format:\n\n[\n  {\n    \"name\": \"Marine Drive\",\n    \"description\": \"A serene promenade by the backwaters 🌅🚶‍♂️ Perfect for evening strolls!\",\n    \"image\": \"Marine Drive Ernakulam\",\n    \"category\": \"Landmark\",\n    \"rating\": 4.5\n  },\n  ...\n]\n\nYour task: generate this output for the following location:\n${location}`,
            },
          ],
        },
      ],
    });

    const result = await chatSession.sendMessage("Generate destinations");
    const response = result.response.text();
    
    try {
      // Extract JSON from the response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const jsonStr = jsonMatch[0];
        return JSON.parse(jsonStr);
      } else {
        console.error("No JSON array found in response");
        return [];
      }
    } catch (parseError) {
      console.error("Error parsing JSON from Gemini response:", parseError);
      return [];
    }
  } catch (error) {
    console.error("Error in GeminiDestination:", error);
    return [];
  }
};
