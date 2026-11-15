
const OLLAMA_URL =
  process.env.OLLAMA_BASE_URL || "http://localhost:11434";

const MODEL = process.env.OLLAMA_MODEL || "qwen2.5:7b";

const generateContent = async (prompt) => {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.status}`);
    }

    const data = await response.json();

    return data.response;
  } catch (error) {
    console.error("AI Generation Error:", error.message);
    throw new Error("Failed to generate AI content");
  }
};

module.exports = { generateContent };
