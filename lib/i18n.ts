import type { Lang } from "./types";

const words = {
  en: {
    dashboard: "Dashboard", assistant: "AI Assistant", tasks: "My Tasks", notes: "My Notes",
    reminders: "Reminders", planner: "Daily Planner", settings: "Settings", signOut: "Sign out",
    hello: "Your personal assistant, always ready.", subtitle: "Speak naturally. Get things done.",
    speak: "Tap the microphone and speak in Urdu", listening: "Listening… speak now",
    assistantReply: "Your assistant will always reply in Urdu.", placeholder: "Type your message…",
    send: "Send", today: "Today's overview", totalTasks: "Total tasks", remindersCount: "Reminders",
    notesCount: "Notes", todaysTasks: "Today's tasks", upcoming: "Upcoming reminders",
    quickActions: "Quick actions", addTask: "Add task", saveNote: "Save note", addReminder: "Add reminder",
    recentActivity: "Recent activity", priority: "Priority", due: "Due date", complete: "Complete",
    pending: "Pending", completed: "Completed", newTask: "New task", taskTitle: "What do you need to do?",
    save: "Save", cancel: "Cancel", noTasks: "No tasks yet. Ask Awaaz to create one.",
    noNotes: "Your saved notes will appear here.", noReminders: "No reminders yet.",
    signIn: "Sign in to Awaaz AI", email: "Email address", password: "Password",
    createAccount: "Create account", login: "Sign in", authHint: "Your personal workspace is private.",
    language: "Application language", english: "English", urdu: "اردو", theme: "Appearance",
    dark: "Dark", light: "Light", voiceStatus: "Voice status", voiceHelp: "Urdu speech support depends on your browser and device. You can always type in Urdu.",
    delete: "Delete", noteTitle: "Note title", noteContent: "Write your note…", reminderTitle: "Reminder title",
    reminderTime: "Reminder date and time", taskCreated: "Task created.", noteSaved: "Note saved.",
    reminderCreated: "Reminder created.", micUnsupported: "Speech recognition is not available in this browser. Please type your message.",
    aiError: "I couldn't reach the AI service. Please try again in a moment.", confirmAction: "Confirm this action",
    confirm: "Confirm", dismiss: "Dismiss", plannerTitle: "Your day, organised.", emptyPlanner: "Your schedule will appear here.",
    welcomeBack: "Welcome back", signUpHint: "Create an account to keep your tasks and notes private across devices.",
    logout: "Log out", online: "Ready to help", thinking: "Thinking…", powered: "Powered by Groq · GPT-OSS 120B",
    chatIntro: "Assalam-o-Alaikum. Main Awaaz hoon. Aap mujh se Urdu mein baat kar sakte hain.",
    account: "Account", privateNote: "Your data is protected by your account and database access policies."
  },
  ur: {
    dashboard: "ڈیش بورڈ", assistant: "اے آئی معاون", tasks: "میرے کام", notes: "میرے نوٹس",
    reminders: "یاد دہانیاں", planner: "روزانہ منصوبہ", settings: "ترتیبات", signOut: "سائن آؤٹ",
    hello: "آپ کا ذاتی معاون، ہر وقت حاضر۔", subtitle: "قدرتی انداز میں بات کریں اور کام مکمل کریں۔",
    speak: "مائیکروفون دبائیں اور اردو میں بات کریں", listening: "سن رہا ہوں… بولیے",
    assistantReply: "آپ کا معاون ہمیشہ اردو میں جواب دے گا۔", placeholder: "اپنا پیغام لکھیں…",
    send: "بھیجیں", today: "آج کی صورتحال", totalTasks: "کل کام", remindersCount: "یاد دہانیاں",
    notesCount: "نوٹس", todaysTasks: "آج کے کام", upcoming: "آنے والی یاد دہانیاں",
    quickActions: "فوری اقدامات", addTask: "کام شامل کریں", saveNote: "نوٹ محفوظ کریں", addReminder: "یاد دہانی شامل کریں",
    recentActivity: "حالیہ سرگرمی", priority: "ترجیح", due: "آخری تاریخ", complete: "مکمل کریں",
    pending: "باقی", completed: "مکمل", newTask: "نیا کام", taskTitle: "آپ کو کیا کرنا ہے؟",
    save: "محفوظ کریں", cancel: "منسوخ", noTasks: "ابھی کوئی کام موجود نہیں۔", noNotes: "آپ کے محفوظ کردہ نوٹس یہاں نظر آئیں گے۔",
    noReminders: "ابھی کوئی یاد دہانی موجود نہیں۔", signIn: "Awaaz AI میں سائن اِن کریں", email: "ای میل",
    password: "پاس ورڈ", createAccount: "اکاؤنٹ بنائیں", login: "سائن اِن", authHint: "آپ کی ذاتی جگہ محفوظ ہے۔",
    language: "ایپلیکیشن کی زبان", english: "English", urdu: "اردو", theme: "ظاہری انداز",
    dark: "ڈارک", light: "لائٹ", voiceStatus: "آواز کی سہولت", voiceHelp: "اردو آواز کی سہولت آپ کے براؤزر اور ڈیوائس پر منحصر ہے۔ آپ اردو میں لکھ بھی سکتے ہیں۔",
    delete: "حذف کریں", noteTitle: "نوٹ کا عنوان", noteContent: "اپنا نوٹ لکھیں…", reminderTitle: "یاد دہانی کا عنوان",
    reminderTime: "یاد دہانی کی تاریخ اور وقت", taskCreated: "کام شامل کر دیا گیا۔", noteSaved: "نوٹ محفوظ کر لیا گیا۔",
    reminderCreated: "یاد دہانی شامل کر دی گئی۔", micUnsupported: "اس براؤزر میں آواز کی شناخت دستیاب نہیں۔ براہِ کرم اپنا پیغام لکھیں۔",
    aiError: "اے آئی سروس سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔", confirmAction: "اس اقدام کی تصدیق کریں",
    confirm: "تصدیق کریں", dismiss: "منسوخ کریں", plannerTitle: "اپنے دن کو منظم بنائیں۔", emptyPlanner: "آپ کا شیڈول یہاں نظر آئے گا۔",
    welcomeBack: "خوش آمدید", signUpHint: "اپنے کام اور نوٹس مختلف ڈیوائسز پر محفوظ رکھنے کے لیے اکاؤنٹ بنائیں۔",
    logout: "لاگ آؤٹ", online: "مدد کے لیے تیار", thinking: "سوچ رہا ہوں…", powered: "Groq · GPT-OSS 120B",
    chatIntro: "السلام علیکم! میں آواز ہوں۔ آپ مجھ سے اردو میں بات کر سکتے ہیں۔",
    account: "اکاؤنٹ", privateNote: "آپ کا ڈیٹا آپ کے اکاؤنٹ اور ڈیٹا بیس کی حفاظتی پالیسیوں کے تحت محفوظ ہے۔"
  }
} as const;

export function t(lang: Lang, key: keyof typeof words.en): string {
  return words[lang][key] || words.en[key];
}
