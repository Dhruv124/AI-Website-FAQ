"use client";

import { useMemo, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";

type ChatUIProps = {
  sourceUrl?: string;
};

export function ChatUI({ sourceUrl }: ChatUIProps) {
  const [input, setInput] = useState("");

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: sourceUrl ? { url: sourceUrl } : undefined,
      }),
    [sourceUrl]
  );

  const placeholderMessages = useMemo<UIMessage[]>(
    () => [
      {
        id: "welcome",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Ask me anything about the website you trained!",
          },
        ],
      },
    ],
    []
  );

  const { messages, sendMessage, status, error } = useChat({
    transport,
  });

  const isLoading = status === "submitted" || status === "streaming";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = input.trim();
    if (!question) return;
    setInput("");
    await sendMessage({ text: question });
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-4">
        {(messages.length ? messages : placeholderMessages).map((message) => {
          const text = message.parts
            .map((part) => (part.type === "text" ? part.text : ""))
            .join("")
            .trim();

          return (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                message.role === "user"
                  ? "bg-white text-gray-900"
                  : "bg-gray-900/70 text-white"
              }`}
            >
                {text || "[non-text message]"}
            </div>
          </div>
          );
        })}
        {error && <p className="text-sm text-red-300">{error.message}</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question..."
          className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/50 focus:border-white/40 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-full bg-white px-6 py-3 font-semibold text-gray-900 disabled:cursor-not-allowed disabled:opacity-70"
        >
          Send
        </button>
      </form>
    </div>
  );
}

