export interface MessageThread {
  bookingId: string;
  userName: string;
  eventDate: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
}
