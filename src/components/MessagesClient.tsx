"use client";

import { useState, useEffect, useCallback } from "react";
import { Send, MessageSquarePlus } from "lucide-react";

interface Participant {
  id: string;
  username: string;
  role: string;
  profile: { fullName: string } | null;
}

interface ConvoSummary {
  id: string;
  subject: string;
  updatedAt: string;
  participantA: Participant;
  participantB: Participant;
  messages: { id: string; body: string; createdAt: string }[];
}

interface ChatMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  sender: { id: string; username: string };
}

export function MessagesClient({
  currentUserId,
  initialConversations,
  prefillRecipient,
}: {
  currentUserId: string;
  initialConversations: ConvoSummary[];
  prefillRecipient?: string;
}) {
  const [conversations, setConversations] = useState<ConvoSummary[]>(initialConversations);
  const [activeId, setActiveId] = useState<string | null>(initialConversations[0]?.id ?? null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyBody, setReplyBody] = useState("");
  const [newMode, setNewMode] = useState(Boolean(prefillRecipient));
  const [recipientUsername, setRecipientUsername] = useState(prefillRecipient || "");
  const [subject, setSubject] = useState("Project Inquiry");
  const [newMessage, setNewMessage] = useState("");
  const [error, setError] = useState("");

  const loadThread = useCallback(async (id: string) => {
    const res = await fetch(`/api/messages/${id}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.conversation.messages);
    }
  }, []);

  useEffect(() => {
    if (!activeId) return;
    loadThread(activeId);
    const timer = setInterval(() => loadThread(activeId), 4000);
    return () => clearInterval(timer);
  }, [activeId, loadThread]);

  async function refreshConversations() {
    const res = await fetch("/api/messages");
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations);
    }
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !replyBody.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: activeId, body: replyBody }),
    });
    if (res.ok) {
      setReplyBody("");
      await loadThread(activeId);
      await refreshConversations();
    }
  }

  async function startNewConversation(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientUsername, subject, body: newMessage }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not start conversation");
      return;
    }
    setNewMode(false);
    setNewMessage("");
    await refreshConversations();
    setActiveId(data.conversationId);
  }

  return (
    <div className="grid min-h-[540px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 md:grid-cols-12">
      {/* Sidebar Conversations */}
      <aside className="border-b border-slate-800 md:col-span-4 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <h1 className="font-bold text-white">Messages</h1>
          <button
            onClick={() => setNewMode(!newMode)}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" /> New
          </button>
        </div>

        <div className="divide-y divide-slate-800/80">
          {conversations.length === 0 ? (
            <p className="p-4 text-xs text-slate-400">No conversations yet. Click New to message a coder or client.</p>
          ) : (
            conversations.map((c) => {
              const other = c.participantA.id === currentUserId ? c.participantB : c.participantA;
              const isSelected = c.id === activeId && !newMode;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setNewMode(false);
                    setActiveId(c.id);
                  }}
                  className={`w-full p-4 text-left transition ${
                    isSelected ? "bg-slate-800/80" : "hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {other.profile?.fullName || `@${other.username}`}
                    </span>
                    <span className="text-[10px] uppercase text-emerald-400">{other.role}</span>
                  </div>
                  <p className="truncate text-xs text-slate-400">{c.subject}</p>
                  {c.messages[0] && (
                    <p className="mt-1 truncate text-xs text-slate-500">{c.messages[0].body}</p>
                  )}
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Thread */}
      <section className="flex flex-col md:col-span-8">
        {newMode ? (
          <form onSubmit={startNewConversation} className="space-y-3 p-6">
            <h2 className="text-lg font-bold text-white">Start New Conversation</h2>
            <input
              required
              value={recipientUsername}
              onChange={(e) => setRecipientUsername(e.target.value)}
              placeholder="Recipient username (e.g. amina-k or acme-hiring)"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              required
              rows={4}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Write your message..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950">
              <Send className="h-4 w-4" /> Send Message
            </button>
          </form>
        ) : !activeId ? (
          <div className="flex flex-1 items-center justify-center p-8 text-sm text-slate-400">
            Select a conversation or start a new one.
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[460px]">
              {messages.map((m) => {
                const mine = m.senderId === currentUserId;
                return (
                  <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
                    <span className="mb-1 text-[11px] text-slate-500">@{m.sender.username}</span>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                        mine
                          ? "bg-emerald-500 text-slate-950 font-medium"
                          : "border border-slate-800 bg-slate-950 text-slate-200"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={sendReply} className="flex gap-2 border-t border-slate-800 p-4">
              <input
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400">
                <Send className="h-4 w-4" /> Send
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}