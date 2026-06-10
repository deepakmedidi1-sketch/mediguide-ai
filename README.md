# MediGuide AI – Responsible Medical Assistant Bot

**MediGuide AI** is a production-quality, responsive web application built to serve as an AI-powered medical assistant. It provides educational and preliminary health guidance while prioritizing patient safety, privacy, uncertainty handling, and emergency red-flag overrides.

This application is designed for healthcare AI evaluations, demonstrating responsible AI, multimodal capabilities (Gemini 2.5 Pro & Vision), in-memory privacy preservation, and modern visual design.

---

## ✨ Key Features

1. **AI Medical Chat Assistant**: 
   - Interactive chat discussing symptoms or answering medication/health questions in patient-friendly terms.
   - Expression of uncertainty and automatic injection of medical safety disclaimers.
   - Clickable follow-up suggestion bubbles.
2. **Medical Report Analysis**:
   - In-memory PDF parser and image reader for blood tests, prescriptions, and lab reports.
   - Highlights abnormal values, explains terminology, and summarizes findings.
3. **Medical Image Analysis**:
   - Utilizes Gemini Vision (multimodal) to describe visible symptoms (e.g. rashes, eye conditions) without claiming certainty or diagnosing.
4. **Emergency Red-Flag Interception**:
   - Scans user inputs locally for emergency terms (chest pain, breathing distress, stroke symptoms, bleeding, anaphylaxis, suicidal thoughts).
   - Instantly halts standard AI generation to display a prominent Emergency Alert Card and direct instructions to call local emergency services.
5. **Real-time Risk Assessment**:
   - Dynamic right panel indicating Low, Medium, High, or Emergency risk.
   - Interactive dial displaying AI confidence score based on input completeness.
6. **Privacy-First Design**:
   - Files are parsed on-the-fly in RAM and are **never saved to disk**, ensuring client privacy.

---

## 🛠️ Tech Stack
* **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, Framer Motion, Lucide React.
* **Backend**: Node.js, Express, Multer (in-memory uploads), pdf-parse, `@google/genai` (Google SDK).
* **AI Models**: Google Gemini 2.5 Pro & Gemini 2.5 Flash (fallback).

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** (LTS v24 recommended)
- **Gemini API Key** (Get one at [Google AI Studio](https://aistudio.google.com/))

### Configuration
1. In the **`backend`** folder, copy `.env.example` to `.env`:
   ```bash
   PORT=5000
   GEMINI_API_KEY=your_actual_api_key_here
   ```
2. In the **`frontend`** folder, copy `.env.example` to `.env`:
   ```bash
   VITE_API_URL=http://localhost:5000/api
   ```

### Installation & Run
From the root workspace directory, run:
```bash
# Install all dependencies for both frontend and backend
npm run install-all

# Start both servers concurrently
npm run dev
```
* The **Frontend** will be active at [http://localhost:5173/](http://localhost:5173/)
* The **Backend** will be active at [http://localhost:5000/](http://localhost:5000/)

---

## 🌐 Production Deployment Guide

We recommend deploying the frontend and backend separately to ensure optimal performance, security, and uptime.

### Frontend Deployment (Netlify)
1. Link your repository to **Netlify**.
2. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
3. Configure environment variables in Netlify Settings:
   - `VITE_API_URL` = `https://your-backend-render-url.com/api`
4. Netlify will automatically use the `netlify.toml` file to route single-page app routes.

---

### Backend Deployment (Render or Railway)
We recommend **Render** or **Railway** because they host persistent Node.js server containers, natively support multipart file upload buffers (via Multer), and do not impose short execution timeouts.

#### Option A: Render (Easiest Free Tier)
1. Create a new **Web Service** on Render and link your repository.
2. Configure build settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm run build`
   - **Start Command**: `node dist/server.js`
3. Add environment variables in Render Dashboard:
   - `PORT` = `5000`
   - `GEMINI_API_KEY` = `your_gemini_api_key`
4. Render will deploy your API and provide a public URL (e.g., `https://mediguide-api.onrender.com`). Use this URL with `/api` appended for your frontend's `VITE_API_URL`.

#### Option B: Railway (Fastest Setup)
1. Create a new project on Railway and link your repository.
2. Select the `backend` folder as the deploy target.
3. Configure variables:
   - `PORT` = `5000`
   - `GEMINI_API_KEY` = `your_gemini_api_key`
4. Railway will automatically detect the `package.json` file, run the build script, and start the Express server.

*Note: Netlify Functions (serverless) are not recommended for the backend due to execution timeout limits on free tiers (often 10s), which can cause longer medical report parse and vision queries to fail.*
