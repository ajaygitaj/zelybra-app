'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchUserConversations,
  fetchUserConversation,
  sendUserMessage,
  startConversation,
} from '@/lib/messages-client';

export const userConversationKeys = {
  all: ['user', 'conversations'] as const,
  thread: (id: string) => ['user', 'conversations', id] as const,
};

export function useUserConversations(enabled = true) {
  return useQuery({
    queryKey: userConversationKeys.all,
    queryFn: fetchUserConversations,
    staleTime: 10 * 1000,
    refetchInterval: enabled ? 3000 : false,
    enabled,
    retry: false,
    select: (data) => (Array.isArray(data) ? data : []),
  });
}

export function useUserConversation(conversationId: string | null) {
  return useQuery({
    queryKey: userConversationKeys.thread(conversationId ?? ''),
    queryFn: () => fetchUserConversation(conversationId!),
    enabled: !!conversationId,
    staleTime: 5 * 1000,
    refetchInterval: !!conversationId ? 2000 : false,
    select: (data) => (Array.isArray(data) ? data : []),
  });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vendorProfileId: string) => startConversation(vendorProfileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userConversationKeys.all });
    },
  });
}

export function useSendUserMessage(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => sendUserMessage(conversationId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userConversationKeys.thread(conversationId) });
      queryClient.invalidateQueries({ queryKey: userConversationKeys.all });
    },
  });
}
