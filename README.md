# FinMatrix — UML Diagram Reference

Interactive Use Case, Class, and Activity diagrams for all 28 FinMatrix features.

---

## 🚀 Deploy to Vercel (Step-by-Step)

### Prerequisites
- A **GitHub** account → https://github.com (free)
- A **Vercel** account → https://vercel.com (free, sign up with GitHub)

---

### Step 1: Push to GitHub

1. Go to https://github.com/new
2. Repository name: `finmatrix-diagrams`
3. Keep it **Private** (your team only) or Public
4. Click **"Create repository"**
5. Now upload the project files. You have two options:

**Option A — Upload via GitHub website (easiest, no Git needed):**
1. On your new repo page, click **"uploading an existing file"**
2. Drag & drop ALL files/folders from this project into the upload area:
   - `package.json`
   - `vite.config.js`
   - `index.html`
   - `src/` folder (contains `main.jsx` and `App.jsx`)
3. Click **"Commit changes"**

**Option B — Using Git from terminal:**
```bash
cd finmatrix-diagrams
git init
git add .
git commit -m "Initial commit - FinMatrix UML Diagrams"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/finmatrix-diagrams.git
git push -u origin main
```

---

### Step 2: Deploy on Vercel

1. Go to https://vercel.com/new
2. Click **"Import"** next to your `finmatrix-diagrams` repo
3. Vercel auto-detects it's a Vite project — **no settings to change**
4. Click **"Deploy"**
5. Wait ~30 seconds... ✅ Done!

You'll get a URL like: `https://finmatrix-diagrams.vercel.app`

---

### Step 3: Share with Team

- Copy the Vercel URL and send it to your teammates
- They can open it in any browser — no installation needed
- **To restrict access:** In Vercel Dashboard → Project Settings → "Password Protection" (free on Vercel Pro, or use GitHub private repo + Vercel team)

---

## 🔄 Making Changes

1. Edit files in GitHub (or push changes via Git)
2. Vercel **auto-deploys** on every push — no manual steps needed
3. Your team always sees the latest version

---

## 🖥️ Run Locally (Optional)

```bash
npm install
npm run dev
```
Opens at http://localhost:5173

---

## 📁 Project Structure

```
finmatrix-diagrams/
├── index.html          ← HTML entry point
├── package.json        ← Dependencies
├── vite.config.js      ← Build config
├── README.md           ← This file
└── src/
    ├── main.jsx        ← React entry
    └── App.jsx         ← All 28 feature diagrams
```
# FinMatrix-Diagrams
