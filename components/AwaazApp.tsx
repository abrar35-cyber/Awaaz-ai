
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  Activity, AudioLines, Bell, CalendarDays, Check, CheckCheck, ChevronDown,
  CircleHelp, FileText, Globe2, LayoutDashboard, ListTodo, LogOut, Menu,
  Mic, MicOff, Moon, Plus, Send, Settings, Sparkles, Sun, Trash2, Volume2, X
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { t } from "@/lib/i18n";
import type { AssistantAction, ChatMessage, Lang, Note, Reminder, Task } from "@/lib/types";

type Tab = "dashboard" | "assistant" | "tasks" | "notes" | "reminders" | "planner" | "settings";

type SpeechRecognitionResultLike = ArrayLike<{ transcript?: string }>;
type SpeechRecognitionEventLike = {
  results?: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

type DashboardProps = {
  tr: (key: Parameters<typeof t>[1]) => string;
  tasks: Task[];
  notes: Note[];
  reminders: Reminder[];
  pending: Task[];
  completed: number;
  setTab: (tab: Tab) => void;
};

type StatProps = {
  icon: ReactNode;
  label: string;
  value: number;
  detail: string;
  color: "blue" | "orange" | "purple" | "green";
};

type DataListProps = {
  title: string;
  subtitle: string;
  empty: string;
  hasItems: boolean;
  children: ReactNode;
};

const nav: { id: Tab; icon: typeof LayoutDashboard; key: Parameters<typeof t>[1] }[] = [
  { id: "dashboard", icon: LayoutDashboard, key: "dashboard" },
  { id: "assistant", icon: AudioLines, key: "assistant" },
  { id: "tasks", icon: ListTodo, key: "tasks" },
  { id: "notes", icon: FileText, key: "notes" },
  { id: "reminders", icon: Bell, key: "reminders" },
  { id: "planner", icon: CalendarDays, key: "planner" },
  { id: "settings", icon: Settings, key: "settings" }
];

export default function AwaazApp() {
  const [lang, setLang] = useState<Lang>("en");
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [pendingAction, setPendingAction] = useState<AssistantAction | null>(null);
  const [toast, setToast] = useState("");
  const [showMobileNav, setShowMobileNav] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const supabase = useMemo(() => {
    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);

  const tr = (key: Parameters<typeof t>[1]) => t(lang, key);
  const isUrdu = lang === "ur";

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    );

    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!session || !supabase) return;
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  async function loadData() {
    if (!supabase) return;

    const [taskRes, noteRes, reminderRes] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("notes").select("*").order("created_at", { ascending: false }),
      supabase.from("reminders").select("*").order("remind_at", { ascending: true })
    ]);

    if (!taskRes.error) setTasks(taskRes.data || []);
    if (!noteRes.error) setNotes(noteRes.data || []);
    if (!reminderRes.error) setReminders(reminderRes.data || []);
  }

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError("");

    if (!supabase) {
      setAuthError("Add Supabase environment variables and run the SQL setup first.");
      return;
    }

    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      setAuthError(result.error.message);
    } else if (authMode === "signup" && !result.data.session) {
      setAuthError("Check your email to confirm your account, then sign in.");
    }
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setSession(null);
    setTasks([]);
    setNotes([]);
    setReminders([]);
  }

  async function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const next: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed }
    ];

    setMessages(next);
    setInput("");
    setBusy(true);
    setTab("assistant");

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token || ""}`
        },
        body: JSON.stringify({ messages: next })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || tr("aiError"));
      }

      setMessages([
        ...next,
        { role: "assistant", content: data.reply }
      ]);

      const action = data.action as AssistantAction;

      if (action && action.type && action.type !== "none") {
        setPendingAction(action);
      }

      speak(data.reply);
    } catch (err) {
      setMessages([
        ...next,
        {
          role: "assistant",
          content: "معذرت، اس وقت آپ کے پیغام کا جواب نہیں مل سکا۔ براہِ کرم دوبارہ کوشش کریں۔"
        }
      ]);

      setToast(err instanceof Error ? err.message : tr("aiError"));
    } finally {
      setBusy(false);
    }
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ur-PK";
    utterance.rate = 0.94;

    const voices = window.speechSynthesis.getVoices();
    const urduVoice = voices.find(v =>
      v.lang.toLowerCase().startsWith("ur")
    );

    if (urduVoice) utterance.voice = urduVoice;

    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    const w = window as SpeechWindow;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!Recognition) {
      setToast(tr("micUnsupported"));
      return;
    }

    const recognition = new Recognition();

    recognition.lang = "ur-PK";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onerror = () => {
      setListening(false);
      setToast(tr("micUnsupported"));
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";

      if (transcript) {
        void sendMessage(transcript);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  async function confirmAction() {
    if (!pendingAction || !supabase || !session) return;

    let actionError: string | null = null;

    if (pendingAction.type === "create_task") {
      const { error } = await supabase.from("tasks").insert({
        user_id: session.user.id,
        title: pendingAction.title,
        priority: pendingAction.priority || "medium",
        due_at: pendingAction.due_at || null
      });

      actionError = error?.message ?? null;

      if (!actionError) {
        setToast(tr("taskCreated"));
      }
    } else if (pendingAction.type === "save_note") {
      const { error } = await supabase.from("notes").insert({
        user_id: session.user.id,
        title: pendingAction.title,
        content: pendingAction.content
      });

      actionError = error?.message ?? null;

      if (!actionError) {
        setToast(tr("noteSaved"));
      }
    } else if (pendingAction.type === "create_reminder") {
      const { error } = await supabase.from("reminders").insert({
        user_id: session.user.id,
        title: pendingAction.title,
        remind_at: pendingAction.remind_at
      });

      actionError = error?.message ?? null;

      if (!actionError) {
        setToast(tr("reminderCreated"));
      }
    }

    if (actionError) {
      setToast(actionError);
    }

    setPendingAction(null);
    await loadData();
  }

  async function toggleTask(task: Task) {
    if (!supabase) return;

    const { error } = await supabase
      .from("tasks")
      .update({ completed: !task.completed })
      .eq("id", task.id);

    if (error) {
      setToast(error.message);
    } else {
      await loadData();
    }
  }

  async function deleteItem(
    table: "tasks" | "notes" | "reminders",
    id: string
  ) {
    if (!supabase) return;

    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", id);

    if (error) {
      setToast(error.message);
    } else {
      await loadData();
    }
  }

  const completed = tasks.filter(x => x.completed).length;
  const pending = tasks.filter(x => !x.completed);

  const upcoming = reminders.filter(
    x => !x.completed && new Date(x.remind_at).getTime() >= Date.now()
  );

  if (authLoading) {
    return (
      <div className="loading-screen">
        <div className="brand-mark"><Activity /></div>
        <p>Awaaz AI</p>
      </div>
    );
  }

  if (!session) {
    return (
      <main className={`auth-screen ${dark ? "dark" : "light"}`}>
        <div className="auth-card">
          <Brand />

          <div className="auth-heading">
            <span className="eyebrow">YOUR PRIVATE AI COMPANION</span>
            <h1>{tr("signIn")}</h1>
            <p>{tr("authHint")}</p>
          </div>

          {!supabase && (
            <div className="notice">
              Supabase is not configured yet. Add the two Supabase environment
              variables in Vercel and run <code>supabase/schema.sql</code>.
            </div>
          )}

          <form onSubmit={signIn} className="auth-form">
            <label>
              {tr("email")}
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              {tr("password")}
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>

            {authError && <p className="error-text">{authError}</p>}

            <button className="primary-btn full" disabled={!supabase}>
              {authMode === "login" ? tr("login") : tr("createAccount")}
              <span>→</span>
            </button>
          </form>

          <button
            className="text-btn"
            onClick={() => {
              setAuthMode(authMode === "login" ? "signup" : "login");
              setAuthError("");
            }}
          >
            {authMode === "login" ? tr("createAccount") : tr("login")}
          </button>

          <div className="auth-bottom">
            <span>English / اردو</span>
            <button onClick={() => setLang(isUrdu ? "en" : "ur")}>
              {isUrdu ? "English" : "اردو"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`app-shell ${dark ? "dark" : "light"} ${isUrdu ? "urdu-ui" : ""}`}
      dir={isUrdu ? "rtl" : "ltr"}
    >
      <aside className={`sidebar ${showMobileNav ? "open" : ""}`}>
        <div className="brand-wrap">
          <Brand />
          <button
            className="icon-btn mobile-close"
            onClick={() => setShowMobileNav(false)}
          >
            <X />
          </button>
        </div>

        <div className="nav-label">
          {isUrdu ? "ورک اسپیس" : "WORKSPACE"}
        </div>

        <nav>
          {nav.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${tab === item.id ? "active" : ""}`}
                onClick={() => {
                  setTab(item.id);
                  setShowMobileNav(false);
                }}
              >
                <Icon size={19} />
                <span>{tr(item.key)}</span>
                {tab === item.id && <span className="nav-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">
              {(session.user.email || "A")[0].toUpperCase()}
            </div>

            <div className="user-info">
              <b>{session.user.email?.split("@")[0]}</b>
              <span>
                {isUrdu ? "ذاتی اکاؤنٹ" : "Personal workspace"}
              </span>
            </div>

            <button
              className="icon-btn"
              onClick={signOut}
              title={tr("signOut")}
            >
              <LogOut size={17} />
            </button>
          </div>

          <div className="side-foot">
            <span>AWAaz AI · v1.0</span>
            <span className="status-dot" />
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setShowMobileNav(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            <span>Awaaz AI</span>
            <span className="crumb-sep">/</span>
            <b>{tr(nav.find(n => n.id === tab)!.key)}</b>
          </div>

          <div className="top-actions">
            <div className="online-pill">
              <span className="status-dot" />
              {tr("online")}
            </div>

            <button
              className="language-btn"
              onClick={() => setLang(isUrdu ? "en" : "ur")}
            >
              <Globe2 size={16} />
              {isUrdu ? "English" : "اردو"}
              <ChevronDown size={14} />
            </button>

            <button
              className="icon-btn"
              onClick={() => setDark(!dark)}
              title="Toggle theme"
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>

        <div className="content">
          {tab === "dashboard" && (
            <Dashboard
              tr={tr}
              tasks={tasks}
              notes={notes}
              reminders={upcoming}
              pending={pending}
              completed={completed}
              setTab={setTab}
            />
          )}

          {tab === "assistant" && (
            <section className="assistant-layout">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">AWAaz CONVERSATION</span>
                  <h1>{tr("assistant")}</h1>
                  <p>{tr("assistantReply")}</p>
                </div>

                <span className="model-chip">
                  <Sparkles size={14} /> GPT-OSS 120B
                </span>
              </div>

              <div className="chat-card">
                <div className="voice-panel">
                  <div className={`voice-orb ${listening ? "listening" : ""}`}>
                    <div className="orb-ring" />
                    <button
                      onClick={
                        listening
                          ? () => recognitionRef.current?.stop()
                          : startListening
                      }
                      className="mic-button"
                      aria-label="Start Urdu voice input"
                    >
                      {listening ? <MicOff size={28} /> : <Mic size={28} />}
                    </button>
                  </div>

                  <h3>{listening ? tr("listening") : tr("speak")}</h3>
                  <p>{tr("assistantReply")}</p>

                  <div className="voice-wave">
                    {Array.from({ length: 17 }, (_, i) => <i key={i} />)}
                  </div>
                </div>

                <div className="chat-messages">
                  {messages.length === 0 && (
                    <div className="assistant-welcome">
                      <div className="bot-avatar"><AudioLines /></div>
                      <div>
                        <b>Awaaz</b>
                        <p>{tr("chatIntro")}</p>
                      </div>
                    </div>
                  )}

                  {messages.map((m, i) => (
                    <div className={`message-row ${m.role}`} key={i}>
                      <div className={m.role === "assistant" ? "bot-avatar small" : "human-avatar"}>
                        {m.role === "assistant" ? <AudioLines size={16} /> : "A"}
                      </div>

                      <div className="message-bubble">
                        <span className="message-author">
                          {m.role === "assistant"
                            ? "Awaaz"
                            : (isUrdu ? "آپ" : "You")}
                        </span>

                        <p dir="auto">{m.content}</p>

                        {m.role === "assistant" && (
                          <button
                            className="speak-again"
                            onClick={() => speak(m.content)}
                          >
                            <Volume2 size={14} />
                            {isUrdu ? "دوبارہ سنیں" : "Listen again"}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {busy && (
                    <div className="typing">
                      <span /><span /><span /> {tr("thinking")}
                    </div>
                  )}
                </div>

                {pendingAction && (
                  <div className="action-confirm">
                    <div>
                      <b>{tr("confirmAction")}</b>
                      <p dir="auto">{actionSummary(pendingAction)}</p>
                    </div>

                    <button
                      className="primary-btn small-btn"
                      onClick={confirmAction}
                    >
                      {tr("confirm")}
                    </button>

                    <button
                      className="text-btn"
                      onClick={() => setPendingAction(null)}
                    >
                      {tr("dismiss")}
                    </button>
                  </div>
                )}

                <form
                  className="chat-composer"
                  onSubmit={e => {
                    e.preventDefault();
                    void sendMessage();
                  }}
                >
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder={tr("placeholder")}
                  />

                  <button
                    className="send-btn"
                    disabled={!input.trim() || busy}
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>
            </section>
          )}

          {tab === "tasks" && (
            <DataList
              title={tr("tasks")}
              subtitle={tr("taskTitle")}
              empty={tr("noTasks")}
              hasItems={tasks.length > 0}
            >
              <div className="data-list">
                {tasks.map(task => (
                  <div
                    className={`data-row ${task.completed ? "is-done" : ""}`}
                    key={task.id}
                  >
                    <button
                      className="check-btn"
                      onClick={() => toggleTask(task)}
                    >
                      {task.completed ? <CheckCheck /> : <Check />}
                    </button>

                    <div className="data-main">
                      <b>{task.title}</b>
                      <span>
                        {task.due_at
                          ? new Date(task.due_at).toLocaleString()
                          : tr("pending")}
                      </span>
                    </div>

                    <span className={`priority ${task.priority}`}>
                      {task.priority}
                    </span>

                    <button
                      className="icon-btn danger"
                      onClick={() => deleteItem("tasks", task.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </DataList>
          )}

          {tab === "notes" && (
            <DataList
              title={tr("notes")}
              subtitle={tr("noteContent")}
              empty={tr("noNotes")}
              hasItems={notes.length > 0}
            >
              <div className="data-list">
                {notes.map(note => (
                  <div className="note-card" key={note.id}>
                    <div className="note-top">
                      <FileText />
                      <button
                        className="icon-btn danger"
                        onClick={() => deleteItem("notes", note.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <h3>{note.title}</h3>
                    <p>{note.content}</p>
                    <span>{new Date(note.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </DataList>
          )}

          {tab === "reminders" && (
            <DataList
              title={tr("reminders")}
              subtitle={tr("upcoming")}
              empty={tr("noReminders")}
              hasItems={reminders.length > 0}
            >
              <div className="data-list">
                {reminders.map(r => (
                  <div className="data-row" key={r.id}>
                    <div className="reminder-icon"><Bell /></div>

                    <div className="data-main">
                      <b>{r.title}</b>
                      <span>{new Date(r.remind_at).toLocaleString()}</span>
                    </div>

                    <button
                      className="icon-btn danger"
                      onClick={() => deleteItem("reminders", r.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </DataList>
          )}

          {tab === "planner" && (
            <section>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">PERSONAL PRODUCTIVITY</span>
                  <h1>{tr("planner")}</h1>
                  <p>{tr("plannerTitle")}</p>
                </div>
              </div>

              <div className="panel planner-panel">
                <CalendarDays size={30} />

                <h2>
                  {new Date().toLocaleDateString(
                    isUrdu ? "ur-PK" : "en-US",
                    {
                      weekday: "long",
                      month: "long",
                      day: "numeric"
                    }
                  )}
                </h2>

                <p>{tr("emptyPlanner")}</p>

                {[...pending]
                  .sort((a, b) =>
                    (a.due_at || "").localeCompare(b.due_at || "")
                  )
                  .map(task => (
                    <div className="data-row" key={task.id}>
                      <div className="data-main">
                        <b>{task.title}</b>
                        <span>
                          {task.due_at
                            ? new Date(task.due_at).toLocaleString()
                            : tr("pending")}
                        </span>
                      </div>

                      <span className={`priority ${task.priority}`}>
                        {task.priority}
                      </span>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {tab === "settings" && (
            <section>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">PREFERENCES</span>
                  <h1>{tr("settings")}</h1>
                  <p>Personalise your Awaaz AI experience.</p>
                </div>
              </div>

              <div className="settings-grid">
                <div className="setting-card">
                  <Globe2 />
                  <div>
                    <b>{tr("language")}</b>
                    <p>English / اردو</p>
                  </div>
                  <button
                    className="secondary-btn"
                    onClick={() => setLang(isUrdu ? "en" : "ur")}
                  >
                    {isUrdu ? tr("english") : tr("urdu")}
                  </button>
                </div>

                <div className="setting-card">
                  <Sun />
                  <div>
                    <b>{tr("theme")}</b>
                    <p>{dark ? tr("dark") : tr("light")}</p>
                  </div>
                  <button
                    className="secondary-btn"
                    onClick={() => setDark(!dark)}
                  >
                    {dark ? tr("light") : tr("dark")}
                  </button>
                </div>

                <div className="setting-card">
                  <Mic />
                  <div>
                    <b>{tr("voiceStatus")}</b>
                    <p>{tr("voiceHelp")}</p>
                  </div>
                </div>

                <div className="setting-card">
                  <CircleHelp />
                  <div>
                    <b>{tr("account")}</b>
                    <p>{tr("privateNote")}</p>
                  </div>
                </div>

                <button className="secondary-btn" onClick={signOut}>
                  <LogOut size={16} />
                  {tr("logout")}
                </button>
              </div>
            </section>
          )}
        </div>
      </section>

      {toast && (
        <div className="toast">
          <span>{toast}</span>
          <button onClick={() => setToast("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-icon"><AudioLines size={25} /></div>
      <div>
        <b>Awaaz AI</b>
        <span>Your Personal AI Assistant</span>
      </div>
    </div>
  );
}

function Dashboard({
  tr,
  tasks,
  notes,
  reminders,
  pending,
  completed,
  setTab
}: DashboardProps) {
  return (
    <section>
      <div className="hero-heading">
        <div>
          <span className="eyebrow">PERSONAL AI WORKSPACE</span>
          <h1>{tr("hello")}</h1>
          <p>{tr("subtitle")}</p>
        </div>
        <div className="hero-orb"><AudioLines size={38} /></div>
      </div>

      <div className="stats-grid">
        <Stat
          icon={<ListTodo />}
          label={tr("totalTasks")}
          value={tasks.length}
          detail={`${completed} ${tr("completed")}`}
          color="blue"
        />

        <Stat
          icon={<Bell />}
          label={tr("remindersCount")}
          value={reminders.length}
          detail={tr("upcoming")}
          color="orange"
        />

        <Stat
          icon={<FileText />}
          label={tr("notesCount")}
          value={notes.length}
          detail={tr("recentActivity")}
          color="purple"
        />

        <Stat
          icon={<CheckCheck />}
          label={tr("completed")}
          value={completed}
          detail={`${pending.length} ${tr("pending")}`}
          color="green"
        />
      </div>

      <div className="dashboard-grid">
        <div className="panel tasks-panel">
          <div className="panel-heading">
            <div>
              <h2>{tr("todaysTasks")}</h2>
              <p>{tr("recentActivity")}</p>
            </div>

            <button className="link-btn" onClick={() => setTab("tasks")}>
              {tr("tasks")} →
            </button>
          </div>

          {pending.slice(0, 5).map(task => (
            <div className="mini-row" key={task.id}>
              <span className="mini-check" />
              <b>{task.title}</b>
              <span className={`priority ${task.priority}`}>
                {task.priority}
              </span>
            </div>
          ))}

          {pending.length === 0 && (
            <div className="empty-state">{tr("noTasks")}</div>
          )}
        </div>

        <div className="panel reminders-panel">
          <div className="panel-heading">
            <div>
              <h2>{tr("upcoming")}</h2>
              <p>{tr("remindersCount")}</p>
            </div>
            <Bell />
          </div>

          {reminders.slice(0, 4).map(r => (
            <div className="reminder-mini" key={r.id}>
              <div className="reminder-icon"><Bell size={16} /></div>
              <div>
                <b>{r.title}</b>
                <span>{new Date(r.remind_at).toLocaleString()}</span>
              </div>
            </div>
          ))}

          {reminders.length === 0 && (
            <div className="empty-state">{tr("noReminders")}</div>
          )}
        </div>

        <div className="panel quick-panel">
          <h2>{tr("quickActions")}</h2>
          <p>{tr("subtitle")}</p>

          <div className="quick-actions">
            <button onClick={() => setTab("assistant")}>
              <Plus /> {tr("addTask")}
            </button>
            <button onClick={() => setTab("assistant")}>
              <FileText /> {tr("saveNote")}
            </button>
            <button onClick={() => setTab("assistant")}>
              <Bell /> {tr("addReminder")}
            </button>
          </div>
        </div>

        <div className="panel assistant-promo">
          <div className="promo-icon"><AudioLines /></div>
          <div>
            <h2>Awaaz AI</h2>
            <p>{tr("chatIntro")}</p>
            <button
              className="primary-btn"
              onClick={() => setTab("assistant")}
            >
              {tr("assistant")} <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ icon, label, value, detail, color }: StatProps) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}

function DataList({
  title,
  subtitle,
  empty,
  hasItems,
  children
}: DataListProps) {
  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PERSONAL WORKSPACE</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="panel list-panel">
        {!hasItems ? (
          <div className="empty-state large">
            <FileText size={30} />
            <p>{empty}</p>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

function actionSummary(action: AssistantAction) {
  if (action.type === "create_task") {
    return `کام: ${action.title}`;
  }

  if (action.type === "save_note") {
    return `نوٹ: ${action.title}`;
  }

  if (action.type === "create_reminder") {
    return `یاد دہانی: ${action.title} — ${new Date(action.remind_at).toLocaleString()}`;
  }

  return "";
}
