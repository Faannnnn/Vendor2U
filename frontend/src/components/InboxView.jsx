import React, { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { formatRelativeTime } from '../i18n';
import ChatThread from './ChatThread';

export default function InboxView({
  user,
  chats,
  activeChatId,
  onSelectChat,
  onCloseMobileDrawer,
  isMobileDrawer,
  onRefreshChats,
  onToast,
  t
}) {
  const [selectedId, setSelectedId] = useState(activeChatId || null);

  useEffect(() => {
    if (activeChatId) setSelectedId(activeChatId);
  }, [activeChatId]);

  // Escape closes mobile drawer
  useEffect(() => {
    if (!isMobileDrawer) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && onCloseMobileDrawer) onCloseMobileDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileDrawer, onCloseMobileDrawer]);

  if (!user) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <MessageCircle className="mx-auto h-8 w-8 text-lagoon-600" />
        <h3 className="mt-2 text-base font-bold text-ink">Sign in to use In-App Chat</h3>
        <p className="mt-1 text-xs text-slate-500">
          Message UMS student sellers directly without losing enquiries in WhatsApp groups.
        </p>
      </div>
    );
  }

  const activeThread = chats.find((c) => c.id === selectedId) || null;

  const threadListContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <span className="text-sm font-extrabold text-ink">
          {t?.inbox || 'Inbox'} ({chats.length})
        </span>
        {isMobileDrawer && onCloseMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            aria-label="Close inbox"
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {chats.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            {t?.chatEmpty || 'Select a conversation or tap Direct Enquiry on any stall.'}
          </div>
        ) : (
          chats.map((c) => {
            const isSeller = c.sellerId === user.id;
            const counterpartHandle = isSeller ? c.buyerHandle : c.sellerHandle;
            const selected = c.id === selectedId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedId(c.id);
                  if (onSelectChat) onSelectChat(c.id);
                }}
                className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-slate-50 ${
                  selected ? 'bg-lagoon-50/70' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-extrabold text-ink">{c.stallName}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {formatRelativeTime(c.lastMessageAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-medium text-slate-500">{counterpartHandle}</span>
                  {c.unreadCount > 0 && (
                    <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
                      {c.unreadCount}
                    </span>
                  )}
                </div>
                <div className="truncate text-[11px] text-slate-600">
                  {c.lastMessage ? c.lastMessage.body : 'No messages yet'}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  // Mobile slide-over drawer (< 768px) (FR-CHAT-06, UI-15)
  if (isMobileDrawer) {
    return (
      <div className="fixed inset-0 z-[900] flex flex-col justify-end bg-ink/30 md:hidden">
        <div className="flex h-[90vh] max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl">
          <div className="flex justify-center py-1.5">
            <span className="h-1 w-10 rounded-full bg-slate-300" />
          </div>
          <div className="flex-1 overflow-hidden">
            {activeThread ? (
              <ChatThread
                thread={activeThread}
                user={user}
                onBack={() => setSelectedId(null)}
                onThreadUpdated={onRefreshChats}
                onToast={onToast}
                t={t}
              />
            ) : (
              threadListContent
            )}
          </div>
        </div>
      </div>
    );
  }

  // Desktop two-pane console (>= 768px) (FR-CHAT-06)
  return (
    <div className="grid h-[calc(100vh-8.5rem)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-[320px_1fr]">
      <div className="h-full overflow-hidden">{threadListContent}</div>
      <div className="h-full overflow-hidden">
        {activeThread ? (
          <ChatThread
            thread={activeThread}
            user={user}
            onThreadUpdated={onRefreshChats}
            onToast={onToast}
            t={t}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-400">
            <MessageCircle className="h-10 w-10 text-slate-300" />
            <p className="mt-2 text-xs font-medium">{t?.chatEmpty}</p>
          </div>
        )}
      </div>
    </div>
  );
}
