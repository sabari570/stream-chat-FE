export type SignupPayload = { username: string; email: string; password: string };
export type LoginPayload = { username: string; password: string };

// ########################
//   AUTH TYPES
// ########################
export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  is_online: boolean;
  last_seen: string | null;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
  };
}

// ########################
//   CONVERSATION TYPES
// ########################
export interface Participant {
  id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  is_online: boolean;
  last_seen: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total_pages: number;
  total_count: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface Conversation {
  id: number;
  participant1: Participant;
  participant2: Participant;
  other_participant: Participant;
  created_at: string;
  updated_at: string;
  last_message: string | null;
  last_message_at: string | null;
  last_message_by: number | null;
  is_active: boolean;
  unread_count: number;
}

export interface ConversationResponse {
  conversations: Conversation[];
  pagination: Pagination;
}

export interface SearchUsersResponse {
  users: User[];
  pagination: Pagination;
}

// ########################
//   MESSAGE TYPES
// ########################
export interface Message {
  id: number;
  conversation_id: number;
  sender: User;
  recipient: User;
  content: string;
  message_type: "TEXT" | "IMAGE" | "FILE" | "AUDIO";
  created_at: string;
  updated_at: string;
  status: "SENT" | "DELIVERED" | "READ";
  file_key?: string | null;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  audio_duration?: number | null;
  reply_to?: Message | null;
  temp_id?: string;
  deleted?: boolean;
}

export interface MessagePagination {
  current_page: number;
  page_size: number;
  total_pages: number;
  total_messages: number;
  has_older: boolean;
  has_newer: boolean;
}

export interface MessagesResponse {
  messages: Message[];
  conversation_id: number;
  pagination: MessagePagination;
}

// ########################
//   USER TYPING TYPES
// ########################
export interface TypingUser{
  user_id: number;
  username: string;
  timestamp: string;
}

// ########################
//   USER RECORDING TYPES
// ########################
export interface RecordingUser {
    user_id: number;
    username: string;
    timestamp: string;
}