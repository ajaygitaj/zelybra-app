'use client';

import { useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Send, Loader2, MessageSquare, Users, Check, CheckCheck } from 'lucide-react';
import { useVendorThreads, useVendorThread, messageKeys } from '@/zelybra-vendor/modules/messages/messages.hooks';

type Thread = {
  conversationId: string;
  customerName: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  unreadCount: number;
  lastMessage: string | null;
};

type Message = {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  isFromVendor: boolean;
  isRead: boolean;
  createdAt: string;
};

export default function MessagesPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [newMsg, setNewMsg] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: threads = [], isLoading: loadingThreads } = useVendorThreads() as { data: Thread[]; isLoading: boolean };
  const { data: messages = [], isLoading: loadingMessages } = useVendorThread(selected) as { data: Message[]; isLoading: boolean };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function selectThread(conversationId: string) {
    setSelected(conversationId);
    qc.setQueryData(messageKeys.all, (old: Thread[] | undefined) =>
      (old ?? []).map(t => t.conversationId === conversationId ? { ...t, unreadCount: 0 } : t),
    );
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMsg.trim() || !selected || sending) return;
    const content = newMsg.trim();
    setNewMsg('');
    setSending(true);

    // Optimistic: add message instantly
    const tempMsg: Message = {
      id: `temp-${Date.now()}`,
      content,
      senderId: 'me',
      senderName: 'You',
      isFromVendor: true,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    qc.setQueryData(messageKeys.thread(selected), (old: Message[] | undefined) =>
      [...(old ?? []), tempMsg],
    );

    try {
      const res = await fetch(`/api/vendor/conversations/${selected}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        qc.invalidateQueries({ queryKey: messageKeys.thread(selected) });
        qc.invalidateQueries({ queryKey: messageKeys.all });
      }
    } catch {
      // Rollback optimistic
      qc.setQueryData(messageKeys.thread(selected), (old: Message[] | undefined) =>
        (old ?? []).filter(m => m.id !== tempMsg.id),
      );
      setNewMsg(content);
    } finally {
      setSending(false);
    }
  }

  const selectedThread = threads.find(t => t.conversationId === selected);

  function getInitials(name: string) {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
        <p className="text-gray-500 text-sm mt-0.5">Communicate directly with your clients.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" style={{ height: 'calc(100vh - 200px)', minHeight: '500px' }}>
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-full md:w-80 flex-shrink-0 border-r border-gray-100 flex flex-col">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Conversations</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingThreads ? (
                <div className="space-y-0">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="px-4 py-3.5 border-b border-gray-50 space-y-2">
                      <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                      <div className="h-3 w-36 bg-gray-100 rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : threads.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <MessageSquare className="w-10 h-10 text-gray-200 mb-3" />
                  <p className="text-sm font-medium text-gray-500">No conversations yet</p>
                  <p className="text-xs text-gray-400 mt-1">Messages from clients will appear here</p>
                </div>
              ) : (
                threads.map(thread => (
                  <button
                    key={thread.conversationId}
                    onClick={() => selectThread(thread.conversationId)}
                    className={`w-full px-4 py-3.5 text-left transition-colors border-b border-gray-50 hover:bg-gray-50 ${
                      selected === thread.conversationId ? 'bg-pink-50 border-l-2 border-l-pink-500' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-fuchsia-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                          {getInitials(thread.customerName ?? '?')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{thread.customerName || 'Customer'}</p>
                          {(thread.customerPhone || thread.customerEmail) && (
                            <p className="text-[11px] text-gray-400 truncate leading-tight">
                              {thread.customerPhone ?? thread.customerEmail}
                            </p>
                          )}
                          {thread.lastMessage ? (
                            <p className="text-xs text-gray-400 mt-0.5 truncate">{thread.lastMessage}</p>
                          ) : (
                            <p className="text-xs text-gray-400 mt-0.5 italic">No messages yet</p>
                          )}
                        </div>
                      </div>
                      {thread.unreadCount > 0 && (
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-pink-600 text-white text-[10px] font-bold flex items-center justify-center">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {!selected ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <div className="w-16 h-16 rounded-2xl bg-pink-50 flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-pink-400" />
                </div>
                <h3 className="text-base font-semibold text-gray-700">Select a conversation</h3>
                <p className="text-sm text-gray-400 mt-1">Choose a client from the list to view messages</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-fuchsia-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {selectedThread?.customerName ? getInitials(selectedThread.customerName) : <Users className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{selectedThread?.customerName || 'Customer'}</p>
                    {(selectedThread?.customerPhone || selectedThread?.customerEmail) && (
                      <p className="text-xs text-gray-400">{selectedThread.customerPhone ?? selectedThread.customerEmail}</p>
                    )}
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
                  {loadingMessages ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <p className="text-sm text-gray-400">No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.isFromVendor ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                          msg.isFromVendor
                            ? 'bg-rose-100 text-gray-900 rounded-br-sm border border-rose-200'
                            : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100 shadow-sm'
                        }`}>
                          <p className="leading-relaxed">{msg.content}</p>
                          <div className={`flex items-center gap-1 mt-1 ${msg.isFromVendor ? 'justify-end' : 'justify-start'}`}>
                            <p className="text-[10px] text-gray-400">
                              {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            {msg.isFromVendor && !msg.id.startsWith('temp-') && (
                              msg.isRead
                                ? <CheckCheck className="w-3 h-3 text-pink-500" />
                                : <Check className="w-3 h-3 text-gray-400" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form onSubmit={sendMessage} className="px-4 py-3 border-t border-gray-100 flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={newMsg}
                    onChange={e => setNewMsg(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={!newMsg.trim() || sending}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-fuchsia-600 hover:from-pink-600 hover:to-fuchsia-700 disabled:opacity-50 flex items-center justify-center transition-all shadow-md shadow-pink-500/20"
                  >
                    {sending ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
