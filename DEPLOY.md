# 🌐 Deploy Your Game to the Web

Make your grappling hook game playable online! Here are the easiest ways to deploy:

## 🚀 Option 1: Render (Easiest & Free)

**Best for:** Quick deployment, free tier available

1. **Create account:** Go to https://render.com and sign up (free)

2. **Create new Web Service:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repo (or upload files)
   - Settings:
     - **Name:** `gamr-game` (or any name)
     - **Environment:** `Node`
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Port:** `3000` (or leave default)

3. **Deploy:** Click "Create Web Service"
   - Wait 2-3 minutes for deployment
   - Your game will be live at: `https://your-app-name.onrender.com`

4. **Share the URL** with friends!

---

## 🚀 Option 2: Railway (Simple & Fast) ⭐ RECOMMENDED

**Best for:** Easy deployment, good free tier, fastest setup

**See RAILWAY_GUIDE.md for complete detailed guide!**

**Quick Steps:**
1. **Create account:** Go to https://railway.app and sign up (GitHub recommended)

2. **New Project:**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Select your repository

3. **Auto-Configuration:**
   - Railway auto-detects Node.js ✅
   - Auto-detects `npm start` ✅
   - Auto-sets PORT ✅
   - **No configuration needed!**

4. **Deploy:**
   - Railway automatically deploys (30-60 seconds)
   - Click "Settings" → "Generate Domain"
   - Get your URL: `https://your-app.up.railway.app`

5. **Done!** Share URL and play!

**Why Railway?**
- ⚡ Fastest deployment (under 1 minute)
- 💰 $5 free credit/month (plenty for your game)
- 🎯 Zero configuration needed
- 🔄 Auto-deploys on git push
- 📊 Great dashboard with logs/metrics

---

## 🚀 Option 3: Heroku (Classic Choice)

**Best for:** Well-established platform (limited free tier)

1. **Install Heroku CLI:** https://devcenter.heroku.com/articles/heroku-cli

2. **Login:**
   ```bash
   heroku login
   ```

3. **Create app:**
   ```bash
   heroku create your-game-name
   ```

4. **Deploy:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

5. **Open:**
   ```bash
   heroku open
   ```

---

## 🚀 Option 4: Fly.io (Great Performance)

**Best for:** Global edge deployment

1. **Install Fly CLI:** https://fly.io/docs/getting-started/installing-flyctl/

2. **Login:**
   ```bash
   fly auth login
   ```

3. **Launch:**
   ```bash
   fly launch
   ```
   - Follow prompts
   - Deploys automatically

---

## 🚀 Option 5: Vercel (For Static + Serverless)

**Best for:** Fast static hosting (requires serverless function)

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel
   ```

3. **Note:** May need to configure WebSocket support

---

## 📝 Quick Setup Checklist

Before deploying, make sure:

- ✅ `package.json` has `express` and `ws` dependencies
- ✅ `server.js` serves static files
- ✅ `game.js` auto-detects server URL
- ✅ All files are committed to git (if using GitHub)

---

## 🎮 After Deployment

1. **Test locally first:**
   ```bash
   npm install
   npm start
   ```
   Open http://localhost:3000

2. **Share your URL** with friends!

3. **Multiple players** can join by opening the same URL

---

## 💡 Pro Tips

- **Render/Railway:** Best for beginners, free tiers available
- **Custom Domain:** Most platforms let you add your own domain
- **Environment Variables:** Use `process.env.PORT` (already configured)
- **Monitoring:** Check platform dashboard for logs and errors

---

## 🐛 Troubleshooting

**Game doesn't connect?**
- Check server logs in platform dashboard
- Make sure WebSocket is enabled
- Verify port is correct (usually auto-detected)

**Can't see other players?**
- Open browser console (F12) to check for errors
- Make sure both players are on the same server URL

**Server crashes?**
- Check logs for errors
- Make sure all dependencies are in `package.json`

---

**Need help?** Check the platform's documentation or support!

