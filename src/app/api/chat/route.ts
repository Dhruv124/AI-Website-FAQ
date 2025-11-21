import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { buildPrompt, retrieveContext } from "@/lib/rag";

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { messages, url } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response("Messages are required", { status: 400 });
    }

    const lastMessage = messages[messages.length - 1];
    const question = lastMessage?.content?.toString().trim();

    if (!question) {
      return new Response("Question is required", { status: 400 });
    }

    const { contextText } = await retrieveContext(question, url);

    const result = await streamText({
      model: openai("gpt-4o-mini"),
      system:
        "You are an AI FAQ assistant that only relies on the provided context. If the answer is not present in the context, say you do not know.",
      prompt: buildPrompt(question, contextText),
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error(error);
    return new Response(
      error instanceof Error ? error.message : "Failed to generate response",
      { status: 500 }
    );
  }
}

