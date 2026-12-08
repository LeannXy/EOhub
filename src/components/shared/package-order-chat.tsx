"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";

type ChatMessage = {
  id: string;
  body: string;
  kind: "USER" | "SYSTEM";
  senderId: string | null;
  senderName: string | null;
  createdAt: string;
};

type ChatOrder = {
  id: string;
  eventName: string;
  packageName: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  clientName: string;
  vendorName: string;
  viewerId: string;
  otherPartyName: string;
};

export default function PackageOrderChat({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<ChatOrder | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadThread = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const response = await fetch(`/api/package-orders/${encodeURIComponent(orderId)}/messages`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Percakapan gagal dimuat.");
      setOrder(result.order as ChatOrder);
      setMessages(result.messages as ChatMessage[]);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Percakapan gagal dimuat.");
    } finally {
      if (!quiet) setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    const initialLoadId = window.setTimeout(() => void loadThread(), 0);
    const intervalId = window.setInterval(() => void loadThread(true), 5000);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
    };
  }, [loadThread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/package-orders/${encodeURIComponent(orderId)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Pesan gagal dikirim.");
      setText("");
      await loadThread(true);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Pesan gagal dikirim.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex min-h-[420px] flex-col overflow-hidden rounded-[12px] border border-line bg-white">
      <header className="border-b border-line px-4 py-3">
        <p className="text-[11px] font-bold text-navy">{order?.otherPartyName ?? "Chat pesanan"}</p>
        <p className="mt-1 text-[9px] text-muted">{order?.eventName ?? "Memuat acara…"} · {order?.packageName ?? ""}</p>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {loading && <p className="text-center text-[10px] text-muted">Memuat percakapan…</p>}
        {!loading && messages.length === 0 && <p className="py-10 text-center text-[10px] leading-relaxed text-muted">Belum ada pesan. Anda dapat mulai berkoordinasi langsung terkait pesanan ini.</p>}
        {messages.map((message) => {
          if (message.kind === "SYSTEM") {
            return <p key={message.id} className="mx-auto max-w-[90%] rounded-full bg-[#fff7e6] px-4 py-2 text-center text-[9px] font-semibold text-[#805a0b]">{message.body}</p>;
          }
          const isMine = message.senderId === order?.viewerId;
          return (
            <article key={message.id} className={`max-w-[85%] rounded-[12px] p-3 ${isMine ? "ml-auto rounded-tr-none bg-navy text-white" : "rounded-tl-none bg-canvas text-navy"}`}>
              {!isMine && <p className="mb-1 text-[8px] font-bold opacity-70">{message.senderName ?? order?.otherPartyName}</p>}
              <p className="whitespace-pre-wrap break-words text-[10px] leading-relaxed">{message.body}</p>
              <time className="mt-1 block text-right text-[7px] opacity-60">{new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date(message.createdAt))}</time>
            </article>
          );
        })}
        <div ref={bottomRef} />
      </div>
      {error && <p role="alert" className="px-4 pb-2 text-[9px] text-[#9d3127]">{error}</p>}
      <form onSubmit={sendMessage} className="flex gap-2 border-t border-line p-3">
        <input value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} aria-label="Tulis pesan" placeholder="Tulis pesan untuk vendor…" className="h-10 min-w-0 flex-1 rounded-[9px] border border-line px-3 text-[10px] outline-none focus:border-electric" />
        <button type="submit" disabled={sending || !text.trim()} aria-label="Kirim pesan" className="grid size-10 shrink-0 place-items-center rounded-[9px] bg-navy text-white disabled:opacity-50"><Send size={14} /></button>
      </form>
    </section>
  );
}
