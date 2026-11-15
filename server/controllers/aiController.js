const { generateContent } = require("../services/aiService");
const Post = require("../models/Post");

const generatePost = async (req, res) => {
  try {
    const { topic, platform, tone, instructions } = req.body;

    // Validate required fields
    if (!topic || !platform || !tone) {
      return res.status(400).json({
        success: false,
        message: "Topic, platform and tone are required",
      });
    }

    // Build AI prompt
    const prompt = `
You are Aaroh, an AI social media content assistant.

Generate a high-quality social media post using these details:

Topic: ${topic}
Platform: ${platform}
Tone: ${tone}
Additional Instructions: ${instructions || "None"}

Requirements:
- Write engaging and original content.
- Follow the writing style of the selected platform.
- Use appropriate hashtags where relevant.
- Do not include explanations or introductory remarks.
- Return only the final post content.
`;

    // Generate content using Ollama
    const content = await generateContent(prompt);

    // Save generated post as draft
    const post = await Post.create({
      title: topic,
      content: content.trim(),
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Post generated and saved successfully",
      post,
    });

  } catch (error) {
    console.error("Post Generation Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { generatePost };
