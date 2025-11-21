import { generateEmbedding } from "./embedder";
import { searchSimilarChunks, MatchResult } from "./vector";

export type RetrievedContext = {
  matches: MatchResult[];
  contextText: string;
};

export async function retrieveContext(question: string, url?: string) {
  const questionEmbedding = await generateEmbedding(question);
  const matches = await searchSimilarChunks(questionEmbedding, 5, 0.7, url);

  const contextText = matches
    .map((match, index) => `Source ${index + 1} (${match.url}): ${match.content}`)
    .join("\n\n");

  return { matches, contextText };
}

export function buildPrompt(question: string, contextText: string) {
  return `You are an AI assistant that answers questions using only the provided context. If the context does not contain the answer, say you don't know.

Context:
${contextText || "No relevant context provided."}

Question: ${question}

Answer:`;
}

