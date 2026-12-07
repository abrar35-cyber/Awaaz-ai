# Awaaz AI — Your Personal Urdu Voice Assistant

Awaaz AI is a private, web-based personal assistant. Its **AI conversation is Urdu-only (Urdu script, never Roman Urdu)**, while the application interface starts in English and can be switched to Urdu.

## Features

- Urdu-first AI chat powered by Groq `openai/gpt-oss-120b`
- Browser microphone input using Web Speech API (`ur-PK`)
- Urdu spoken responses using browser speech synthesis when an Urdu voice is installed
- English / Urdu application interface toggle (proper Urdu script)
- Private email/password accounts through Supabase Auth
- Personal tasks, notes and reminders stored in Supabase
- AI-proposed actions require user confirmation before saving
- Responsive dashboard, dark/light appearance
- Vercel deployment

## Important zero-cost note

The app itself uses open-source/free-to-use frontend tools and free-tier services where available. **Do not assume GPT-OSS 120B API calls are always free.** Groq publishes per-token pricing and may change free/developer limits or model access. Check your Groq Console billing and model availability before use. Set a spend limit if your account supports it. This project does not activate billing automatically.

Browser speech recognition and speech synthesis are browser/device features. Urdu voice availability varies by browser, OS and installed voices. Text chat remains available if speech recognition or an Urdu voice is unavailable.

## Stack

- Next.js App Router + React + TypeScript
- Groq API, model `openai/gpt-oss-120b`
- Supabase Auth + Postgres with Row Level Security
- Vercel

## Setup (all online)

### 1. Create Supabase project

1. Create a project at https://supabase.com.
2. Open **SQL Editor**.
3. Copy and run the complete `supabase/schema.sql`.
4. In Project Settings > API, copy the Project URL and `anon` / publishable key.
5. In Authentication > Providers, make sure Email is enabled.
6. For a private personal app, turn off public sign-ups after creating your own account. You can create your first account through the app, then disable new sign-ups in Supabase Auth settings.

### 2. Create Groq API key

1. Open https://console.groq.com/keys.
2. Create an API key.
3. Confirm that `openai/gpt-oss-120b` is enabled for your account and check its current price and quota.
4. Keep the key secret. Never paste it into frontend code or commit it to GitHub.

### 3. Upload to GitHub

Upload the contents of this project folder to the root of a new GitHub repository. Do not upload `.env` or `.env.local`. Keep `.env.example` as a template.

### 4. Deploy on Vercel

1. Import the GitHub repository in https://vercel.com/new.
2. Framework preset: Next.js (auto-detected).
3. Add these Environment Variables:
   - `GROQ_API_KEY` = your Groq key
   - `GROQ_MODEL` = `openai/gpt-oss-120b`
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon/publishable key
4. Deploy.
5. After deployment, open the URL and create your account.
6. Disable public sign-ups in Supabase once your personal account is created.

### 5. Redeploy after changing environment variables

In Vercel, open Project > Settings > Environment Variables, save changes, then redeploy the latest deployment.

## Urdu voice notes

- The microphone requests Urdu-Pakistan recognition (`ur-PK`).
- Browser speech recognition is not universally supported and may depend on browser-managed speech services.
- Spoken output uses `SpeechSynthesisUtterance` with `ur-PK`; it selects an installed Urdu voice when available.
- If Urdu speech recognition is unavailable, type your message in Urdu. If no Urdu voice is installed, the assistant's Urdu text reply still works.
- The AI system prompt requires Urdu script responses, not Roman Urdu. Technical product names and code may remain in their original form.

## Security

- Groq API key is used only inside the server-side API route.
- The AI endpoint verifies the signed-in Supabase access token before making a Groq request.
- Supabase anon key is public by design; database access is protected by Row Level Security.
- Each database table has RLS policies that restrict rows to `auth.uid()`.
- Do not add a Supabase service-role key to browser or public environment variables.
- Keep public sign-ups disabled for a single-user private deployment.
- The assistant proposes actions; the user must confirm before the app writes them to the database.

## Current limitations / future enhancements

- The first release does not include background push notifications. Reminders are stored and shown in the app.
- Browser speech recognition may not work in all browsers or may use vendor-managed speech services.
- Add a reminder scheduler / push notification provider only after reviewing its free-tier limits.
- Add an explicit delete-account/data-export flow before opening the app to other users.
- For production multi-user launch, add abuse controls, request limits, audit logging and a privacy policy.

## Project structure

```text
app/
  api/assistant/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  AwaazApp.tsx
lib/
  i18n.ts
  supabase.ts
  types.ts
supabase/
  schema.sql
.env.example
vercel.json
```

## License

MIT — see `LICENSE`.
