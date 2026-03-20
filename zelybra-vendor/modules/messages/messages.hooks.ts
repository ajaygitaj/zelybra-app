'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchMessageThreads, fetchMessageThread } from './messages.api';

export const messageKeys = {
  all: ['vendor', 'conversations'] as const,
  thread: (conversationId: string) => ['vendor', 'conversations', conversationId] as const,
};

export function useVendorThreads() {
  return useQuery({
    queryKey: messageKeys.all,
    queryFn: fetchMessageThreads,
    staleTime: 10 * 1000,
    refetchInterval: 3000,
    select: (data) => (Array.isArray(data) ? data : []),
  });
}

export function useVendorThread(conversationId: string | null) {
  return useQuery({
    queryKey: messageKeys.thread(conversationId ?? ''),
    queryFn: () => fetchMessageThread(conversationId!),
    enabled: !!conversationId,
    staleTime: 5 * 1000,
    refetchInterval: !!conversationId ? 2000 : false,
    select: (data) => (Array.isArray(data) ? data : []),
  });
}
