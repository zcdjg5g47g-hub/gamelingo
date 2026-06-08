# GameLingo Deployment Guide

## Overview

GameLingo has **two parts** that need deploying:

| Part | What it does | Where to deploy |
|------|-------------|-----------------|
| **Static PWA** | The UI — Home, Translation, History, Settings screens | **Vercel** (free) |
| **WebSocket Proxy** | Relays audio ↔ ElevenLabs with your API key | **Railway** or **Fly.io** (free) |

---

## Step 1: Deploy the PWA to Vercel

### Option A: Quick Deploy (no repo needed)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/gamelingo)

### Option B: Manual
1. Push this project to a GitHub repo
2. Go to [vercel.com](https://vercel.com) and click **Add New → Project**
3. Import your GameLingo repo
4. Vercel auto-detects Vite — just click **Deploy**
5. Set environment variable: `VITE_WS_URL` = `wss://your-proxy-url.com` (after Step 2)
6. Done! You'll get a `https://gamelingo-xxx.vercel.app` URL

---

## Step 2: Deploy the WebSocket Proxy

### On Railway (easiest):
1. Create a free account at [railway.app](https://railway.app)
2. Click **New Project → Deploy from GitHub**
3. Select the `server/` subfolder of your repo (or a separate repo)
4. Add environment variable: `ELEVENLABS_API_KEY` = `your_key_here`
5. Railway auto-detects Node.js and runs `npm start`
6. You'll get a `https://gamelingo-proxy.up.railway.app` URL

### On Fly.io:
```bash
fly launch --name gamelingo-proxy
fly secrets set ELEVENLABS_API_KEY=your_key_here
fly deploy
```

---

## Step 3: Connect them

Once both are deployed, update the PWA's environment variable:

**In Vercel dashboard → your project → Settings → Environment Variables:**
```
VITE_WS_URL = wss://your-railway-app.up.railway.app
```

Then **redeploy** the Vercel project (Settings → Deployments → redeploy latest).

---

## Where to put your ElevenLabs API Key

| Where | How |
|-------|-----|
| **Proxy server env var** | `ELEVENLABS_API_KEY=sk_abc123...` (in Railway/Fly.io dashboard) |
| **NEVER in the PWA code** | The PWA never sees your key — it goes through the proxy |

---

## Testing on Your Phone

1. Open the Vercel URL on your phone
2. Tap "Start Translation"
3. Grant microphone permission
4. Place your phone near your TV/monitor/game console
5. Game dialogue will appear as subtitles!

---

## Development (local)

```bash
# Terminal 1: Start the proxy
cd server
ELEVENLABS_API_KEY=sk_xxx npm start

# Terminal 2: Start the PWA
cd ..
VITE_WS_URL=ws://localhost:3001 npm run dev
```
