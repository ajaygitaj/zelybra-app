'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useUserConversations } from '@/hooks/useMessages';

interface Props {
  user: { id: string } | null;
  onOpenMessages: () => void;
}

export default function FloatingChatButton({ user, onOpenMessages }: Props) {
  const { data: threads = [] } = useUserConversations(!!user);
  const [dismissed, setDismissed] = useState(false);
  const prevUnreadRef = useRef(0);

  const totalUnread = (threads as Array<{ unreadCount?: number }>).reduce(
    (sum, t) => sum + (t.unreadCount ?? 0),
    0,
  );

  // Reappear when a new unread message arrives while dismissed
  useEffect(() => {
    if (dismissed && totalUnread > prevUnreadRef.current) {
      setDismissed(false);
    }
    prevUnreadRef.current = totalUnread;
  }, [totalUnread, dismissed]);

  if (!user || dismissed) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50">
      {/* Close button */}
      <button
        onClick={() => setDismissed(true)}
        aria-label="Close chat button"
        className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-gray-600 text-white flex items-center justify-center hover:bg-gray-800 transition-colors z-10 shadow"
      >
        <X className="w-3 h-3" />
      </button>

      {/* Main button */}
      <button
        onClick={onOpenMessages}
        aria-label={`Messages${totalUnread > 0 ? ` (${totalUnread} unread)` : ''}`}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 shadow-lg shadow-pink-500/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
      >
        <MessageCircle className="w-6 h-6 text-white" />
        {totalUnread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}
      </button>
    </div>
  );
}
