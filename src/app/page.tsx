import Link from "next/link";
import { URLForm } from "@/components/URLForm";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-slate-950 px-4 py-12 text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-16">
        <header className="space-y-6 text-center md:text-left">
          <p className="text-sm uppercase tracking-[0.3em] text-white/60">
            AI FAQ CHATBOT
          </p>
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Train an AI assistant on any website in seconds.
          </h1>
          <p className="text-lg text-white/70 md:max-w-2xl">
            Paste a URL, we&apos;ll scrape and embed the content, then jump into
            a chat experience powered by retrieval-augmented generation.
          </p>
        </header>

        <section className="grid gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-900/50 to-indigo-950/40 p-8 shadow-2xl backdrop-blur">
          <URLForm />
          <div className="rounded-2xl border border-dashed border-white/20 p-4 text-sm text-white/70">
            <p className="font-semibold text-white">How it works</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Scrape the page with our serverless API.</li>
              <li>Create embeddings and store them in Supabase.</li>
              <li>Chat with the content using OpenAI + RAG.</li>
            </ol>
          </div>
        </section>

        <footer className="text-center text-sm text-white/60 md:text-left">
          Ready to chat?{" "}
          <Link href="/chat" className="font-semibold text-white underline">
            Open the chat interface
          </Link>
        </footer>
      </div>
    </main>
  );
}
