import { ChatUI } from "@/components/ChatUI";

type ChatPageProps = {
  searchParams?: { url?: string };
};

export default function ChatPage({ searchParams }: ChatPageProps) {
  const url = searchParams?.url;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto flex h-[80vh] max-w-4xl flex-col gap-6 rounded-3xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur">
        <header>
          <p className="text-sm uppercase tracking-[0.3em] text-white/60">
            Chat Workspace
          </p>
          <h1 className="text-3xl font-semibold">Ask your website anything</h1>
          {url && (
            <p className="text-sm text-white/60">
              Source: <span className="text-white">{url}</span>
            </p>
          )}
        </header>
        <ChatUI sourceUrl={url} />
      </div>
    </main>
  );
}

