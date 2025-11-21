"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type TrainingStatus = "idle" | "scraping" | "embedding" | "success" | "error";

export function URLForm() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<TrainingStatus>("idle");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!url) {
      setMessage("Please enter a URL");
      setStatus("error");
      return;
    }

    try {
      setIsSubmitting(true);
      setStatus("scraping");
      setMessage("Scraping website content...");

      const scrapeResponse = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!scrapeResponse.ok) {
        throw new Error("Failed to scrape website");
      }

      const { text } = await scrapeResponse.json();

      setStatus("embedding");
      setMessage("Generating embeddings...");

      const embedResponse = await fetch("/api/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, text }),
      });

      if (!embedResponse.ok) {
        const { error } = await embedResponse.json();
        throw new Error(error ?? "Failed to store embeddings");
      }

      setStatus("success");
      setMessage("Training complete! Redirecting to chat...");
      router.push(`/chat?url=${encodeURIComponent(url)}`);
    } catch (error) {
      console.error(error);
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="url" className="text-sm font-medium text-gray-200">
          Website URL
        </label>
        <input
          id="url"
          type="url"
          required
          value={url}
          placeholder="https://example.com"
          onChange={(event) => setUrl(event.target.value)}
          className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/50 focus:border-white/40 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-white px-4 py-3 font-semibold text-gray-900 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? "Training..." : "Scrape & Train"}
      </button>

      {status !== "idle" && (
        <p
          className={`text-sm ${
            status === "error" ? "text-red-300" : "text-white/80"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}

