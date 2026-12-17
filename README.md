# 🚀 AI Todo Pro

A premium, AI-powered todo & productivity web application built with **React 19**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Recharts**.

![Tech](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Tech](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)
![Tech](https://img.shields.io/badge/TailwindCSS-4-38B2AC?logo=tailwindcss)

---

## ✨ Features

- 🔐 **Authentication** — Sign up / sign in flow (stored locally, ready for Firebase/Supabase)
- 👤 **Profile** — Editable name, email & avatar upload (reflects app-wide)
- 📊 **Dashboard** — Stats, weekly charts, today's tasks, activity feed, AI suggestions
- ✅ **Tasks** — Full CRUD, search, filter, sort, list/grid views
- 🎯 **Goals** — Circular progress, milestones, color picker
- 📈 **Analytics** — Bar, area & pie charts (Recharts)
- 🤖 **AI Assistant** — Chat interface with prompt suggestions
- 📅 **Calendar** — Preview + "Coming Soon" roadmap
- ⚙️ **Settings** — Theme, notifications, export/import data, reset
- 🌙 **Dark Mode** + fully responsive + smooth animations

---

## 🛠️ Getting Started (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open the printed URL (usually `http://localhost:5173`) in your browser.

---

## 📦 Build for Production

```bash
npm run build
```

The optimized site is generated in the **`dist/`** folder. Preview it locally with:

```bash
npm run preview
```

---

## 🌍 Deployment

This app uses **HashRouter**, so it works on any static host **without extra server config**.

### Option 1 — Netlify (easiest)
1. Push your code to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site → Import from Git**.
3. Build command: `npm run build` · Publish directory: `dist`
4. Click **Deploy**. Done! (`netlify.toml` is already configured.)

**Or drag & drop:** run `npm run build`, then drag the `dist` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

### Option 2 — Vercel
1. Push to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import your repo.
3. Vercel auto-detects Vite. Click **Deploy**. (`vercel.json` is already configured.)

### Option 3 — GitHub Pages
```bash
npm run build
npx gh-pages -d dist
```
Then enable Pages in your repo settings. (HashRouter handles routing.)

---

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/        # Button, Card, Modal, Input, Select, Badge, Avatar
│   └── layout/    # Sidebar, Header, Layout
├── context/       # Auth, Theme, Task, Goal, AI providers
├── data/          # Sample data & types
├── pages/         # Dashboard, Tasks, Goals, Analytics, AIAssistant, Calendar, Settings, Auth
├── utils/         # cn (classnames), greeting helpers
├── App.tsx        # Routes + providers
└── main.tsx       # Entry point
```

---

## 🔮 Roadmap / Next Steps

- Connect **Firebase/Supabase** for real auth & cloud sync (swap the functions in `context/AuthContext.tsx` and `context/TaskContext.tsx`)
- Integrate **OpenAI/Gemini** in `context/AIContext.tsx` for real AI responses
- Full interactive **Calendar** with drag-and-drop scheduling

---

Built with ❤️ using modern web technologies. Data is stored locally in your browser.
