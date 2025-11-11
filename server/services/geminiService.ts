import { GoogleGenerativeAI } from "@google/generative-ai";
import { ENV } from "../\_core/env";

export interface CodeGenerationRequest {
  prompt: string;
  platform: "web" | "android" | "ios";
  language?: string;
  apiKey?: string;
}

export interface CodeGenerationResponse {
  code: string;
  language: string;
  framework: string;
}

export async function generateCodeWithGemini(
  request: CodeGenerationRequest
): Promise<CodeGenerationResponse> {
  const genAI = new GoogleGenerativeAI(request.apiKey || ENV.geminiApiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const systemPrompt = `You are an expert code generator specializing in creating high-quality, production-ready code for mobile and web applications. 
  
When generating code:
- Follow best practices and design patterns
- Include proper error handling and validation
- Add helpful comments explaining complex logic
- Use modern frameworks and libraries
- Ensure the code is well-structured and maintainable
- Include necessary imports and dependencies`;

  const userPrompt = `Generate ${request.platform} application code based on this description:

${request.prompt}

Platform: ${request.platform}
${request.platform === "web" ? "Use React with TypeScript and Tailwind CSS" : ""}
${request.platform === "android" ? "Use Kotlin with Jetpack Compose" : ""}
${request.platform === "ios" ? "Use Swift with SwiftUI" : ""}

Provide complete, working code that can be directly used.`;

  try {
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${systemPrompt}\n\n${userPrompt}`,
            },
          ],
        },
      ],
    });

    const response = result.response;
    const content = response.text();

    if (!content) {
      throw new Error("No content in response from Gemini");
    }

    return {
      code: content,
      language: getLanguageForPlatform(request.platform),
      framework: getFrameworkForPlatform(request.platform),
    };
  } catch (error) {
    console.error("[Gemini] Error generating code:", error);
    throw new Error(`Failed to generate code with Gemini: ${error}`);
  }
}

function getLanguageForPlatform(platform: string): string {
  switch (platform) {
    case "web":
      return "typescript";
    case "android":
      return "kotlin";
    case "ios":
      return "swift";
    default:
      return "javascript";
  }
}

function getFrameworkForPlatform(platform: string): string {
  switch (platform) {
    case "web":
      return "React";
    case "android":
      return "Jetpack Compose";
    case "ios":
      return "SwiftUI";
    default:
      return "Unknown";
  }
}
