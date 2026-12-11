import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Send, ArrowLeft, ArrowDown, VolumeX, WifiOff } from 'lucide-react';
import { api } from '../api';
import { formatRelativeTime } from '../i18n';

export default function ChatThread({ thread, user, onBack, onThreadUpdated, onToast, t }) {
  const [messages, setMessages] = useState([]);
  const [threadMeta, setThreadMeta] = useState(thread);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [showJumpLatest, setShowJumpLatest] = useState(false);

  const feedRef = useRef(null);
  const messagesRef = useRef([]);
  messagesRef.current = messages;
  const nearBottomRef = useRef(true);

  const scrollToBottom = useCallback(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
      setShowJumpLatest(false);
      nearBottomRef.current = true;
    }
  }, []);

  // Initial load + mark read
  useEffect(() => {
    if (!thread?.id) return;
    let active = true;
    setMessages([]);
    setThreadMeta(thread);

    api
      .getChatMessages(thread.id)
      .then((res) => {
        if (!active) return;
        setMessages(res.messages || []);
        if (res.chat) setThreadMeta(res.chat);
        setTimeout(scrollToBottom, 50);
        return api.markChatRead(thread.id);
      })
      .then(() => {
        if (active && onThreadUpdated) onThreadUpdated();
      })
      .catch((err) => {
        if (active) onToast(err.message, 'error');
      });

    return () => {
      active = false;
    };
  }, [thread?.id]);

  // 2500ms polling while open & visible (CMI-04, CMI-05, FR-CHAT-11)
  useEffect(() => {
    if (!thread?.id) return;
    let active = true;
    let pollInFlight = false;

    const pollOnce = async () => {
      if (!active || document.hidden || pollInFlight) return;
      pollInFlight = true;
      const list = messagesRef.current;
      const newest = list[list.length - 1];
      const since = newest
        ? new Date(new Date(newest.createdAt).getTime() - 1000).toISOString()
        : undefined;

      try {
        const res = await api.getChatMessages(thread.id, since);
        if (!active) return;
        setReconnecting(false);
        if (res.chat) setThreadMeta(res.chat);
        const incoming = res.messages || [];
        if (incoming.length > 0) {
          let added = false;
          setMessages((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            const next = [...prev];
            for (const m of incoming) {
              if (!seen.has(m.id)) {
                next.push(m);
                seen.add(m.id);
                added = true;
              }
            }
            return added ? next : prev;
          });
          if (added) {
            api.markChatRead(thread.id).then(() => active && onThreadUpdated && onThreadUpdated()).catch(() => {});
            if (nearBottomRef.current) {
              setTimeout(scrollToBottom, 40);
            } else {
              setShowJumpLatest(true);
            }
          }
        }
      } catch {
        if (active) setReconnecting(true);
      } finally {
        pollInFlight = false;
      }
    };

    const interval = setInterval(pollOnce, 2500);
    const onVisibility = () => {
      if (!document.hidden) pollOnce();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [thread?.id, scrollToBottom]);

  const handleScroll = () => {
    if (!feedRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = feedRef.current;
    const atBottom = scrollHeight - scrollTop - clientHeight < 48;
    nearBottomRef.current = atBottom;
    if (atBottom) setShowJumpLatest(false);
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || sending) return;
    if (trimmed.length > 500) {
      onToast('Message must be 500 characters or fewer.', 'error');
      return;
    }

    const tempId = `temp-${Date.now()}`;
    const optimistic = {
      id: tempId,
      senderId: user.id,
      senderName: user.name,
      senderRole: threadMeta.sellerId === user.id ? 'seller' : 'buyer',
      body: trimmed,
      createdAt: new Date().toISOString(),
      sending: true
    };

    setMessages((prev) => [...prev, optimistic]);
    setBody('');
    setSending(true);
    setTimeout(scrollToBottom, 30);

    try {
      const res = await api.sendChatMessage(thread.id, trimmed);
      setMessages((prev) => prev.map((m) => (m.id === tempId ? res.message : m)));
      if (onThreadUpdated) onThreadUpdated();
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setBody(trimmed);
      onToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const isSeller = threadMeta?.sellerId === user?.id;
  const mutedForSeller = isSeller && threadMeta?.isSellerMuted;
  const latestContext =
    Array.isArray(threadMeta?.itemContext) && threadMeta.itemContext.length > 0
      ? threadMeta.itemContext[threadMeta.itemContext.length - 1].items || []
      : [];
  const quickReplies = t?.chatQuickReplies || [
    'Still available?',
    'On my way to Anjung Siswa',
    'Can you hold 1 for me?'
  ];

  // Group messages with day separators (FR-CHAT-08)
  let lastDay = '';

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Pinned Mini-Header (FR-CHAT-07) */}
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to threads"
              className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-extrabold text-ink">{threadMeta?.stallName}</div>
            <div className="text-[11px] text-slate-500">
              {isSeller
                ? `${threadMeta?.buyerName} (${threadMeta?.buyerHandle})`
                : `${threadMeta?.sellerName} (${threadMeta?.sellerHandle})`}
            </div>
          </div>
          {reconnecting && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              <WifiOff className="h-3 w-3" /> {t?.chatReconnecting || 'Reconnecting…'}
            </span>
          )}
        </div>

        {latestContext.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {latestContext.map((ci, idx) => (
              <span
                key={`${ci.itemId}-${idx}`}
                className="inline-flex items-center rounded-full bg-lagoon-50 px-2.5 py-0.5 text-[11px] font-bold text-lagoon-800"
              >
                {ci.name} ×{ci.qty}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Message Feed (FR-CHAT-08) */}
      <div ref={feedRef} onScroll={handleScroll} className="relative flex-1 space-y-2.5 overflow-y-auto bg-slate-50/60 p-4">
        {messages.map((msg) => {
          const mine = msg.senderId === user?.id;
          const dayLabel = new Date(msg.createdAt).toLocaleDateString();
          const showDay = dayLabel !== lastDay;
          lastDay = dayLabel;

          return (
            <React.Fragment key={msg.id}>
              {showDay && (
                <div className="my-2 flex justify-center">
                  <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {dayLabel}
                  </span>
                </div>
              )}
              <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${
                    mine
                      ? 'rounded-br-sm bg-lagoon-600 text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-ink'
                  } ${msg.sending ? 'opacity-70' : ''}`}
                >
                  <div className="whitespace-pre-wrap break-words">{msg.body}</div>
                  <div
                    className={`mt-1 text-right font-mono text-[10px] ${
                      mine ? 'text-lagoon-100' : 'text-slate-400'
                    }`}
                  >
                    {msg.sending ? 'Sending...' : formatRelativeTime(msg.createdAt)}
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {showJumpLatest && (
          <button
            type="button"
            onClick={scrollToBottom}
            className="sticky bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-white shadow-lg"
          >
            <ArrowDown className="h-3 w-3" /> {t?.chatJumpLatest || 'Jump to latest'}
          </button>
        )}
      </div>

      {/* Mute Banner (FR-CHAT-14) */}
      {mutedForSeller && (
        <div className="flex items-center gap-2 border-t border-purple-200 bg-purple-50 px-4 py-2 text-xs font-semibold text-purple-900">
          <VolumeX className="h-4 w-4 shrink-0 text-purple-700" />
          <span>{t?.chatMutedBanner || 'Your stall is muted. You cannot reply until a moderator restores it.'}</span>
        </div>
      )}

      {/* Quick-Reply Chips + Composer (FR-CHAT-09, FR-CHAT-10) */}
      <form onSubmit={handleSend} className="border-t border-slate-200 bg-white p-3">
        {!mutedForSeller && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {quickReplies.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setBody(chip)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-lagoon-300 hover:bg-lagoon-50"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            maxLength={500}
            disabled={mutedForSeller}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={t?.chatPlaceholder || 'Type a message (Enter to send)...'}
            className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-lagoon-600 focus:outline-none disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={mutedForSeller || !body.trim() || sending}
            className="inline-flex h-9 items-center gap-1 rounded-xl bg-lagoon-600 px-3.5 text-xs font-bold text-white hover:bg-lagoon-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{t?.chatSend || 'Send'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
