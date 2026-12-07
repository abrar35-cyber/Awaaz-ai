export type Lang = "en" | "ur";
export type Task = { id: string; title: string; priority: "low" | "medium" | "high"; completed: boolean; due_at: string | null; created_at: string };
export type Note = { id: string; title: string; content: string; created_at: string };
export type Reminder = { id: string; title: string; remind_at: string; completed: boolean; created_at: string };
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type AssistantAction =
  | { type: "create_task"; title: string; priority?: "low" | "medium" | "high"; due_at?: string | null }
  | { type: "save_note"; title: string; content: string }
  | { type: "create_reminder"; title: string; remind_at: string }
  | { type: "none" };
