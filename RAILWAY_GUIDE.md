# 🚂 Railway.app - Complete Deployment Guide

Railway is one of the easiest and fastest ways to deploy your game! Here's everything you need to know.

## 🌟 Why Railway?

**Best Features:**
- ✅ **Super fast deployment** - Your app goes live in seconds
- ✅ **Free tier** - $5 free credit every month (plenty for small games)
- ✅ **Zero configuration** - Auto-detects Node.js, installs dependencies automatically
- ✅ **Automatic HTTPS** - Your site gets SSL certificate for free
- ✅ **Custom domains** - Add your own domain name easily
- ✅ **Real-time logs** - See what's happening with your server
- ✅ **GitHub integration** - Auto-deploys when you push code
- ✅ **Environment variables** - Easy configuration
- ✅ **No credit card required** for free tier

**Perfect for:**
- Multiplayer games (like yours!)
- Web apps that need a server
- Projects that need WebSocket support
- Quick prototypes and demos

---

## 💰 Pricing

**Free Tier:**
- $5 credit per month (free forever)
- ~500 hours of runtime (enough for 24/7 small game)
- Perfect for testing and small projects

**Paid Plans:**
- Start at $5/month for more resources
- Pay only for what you use
- Scales automatically

**For your game:** The free tier is perfect! Your game will run 24/7 without issues.

---

## 🚀 Step-by-Step: Deploy Your Game

### Step 1: Create Railway Account

1. Go to **https://railway.app**
2. Click **"Start a New Project"** or **"Login"**
3. Sign up with:
   - **GitHub** (recommended - easiest)
   - **Email** (also works)
4. Verify your email if needed

### Step 2: Create New Project

1. Click **"New Project"** button
2. Choose one of these options:

   **Option A: Deploy from GitHub (Recommended)**
   - Click **"Deploy from GitHub repo"**
   - Authorize Railway to access your GitHub
   - Select your repository (or create one first)
   - Railway will auto-detect it's a Node.js project

   **Option B: Deploy from Local Files** (Advanced - CLI needed)
   - Click **"Empty Project"**
   - Install Railway CLI: `npm i -g @railway/cli` (see INSTALL_RAILWAY_CLI.md)
   - Open PowerShell/Command Prompt
   - Run: `railway login`
   - Run: `railway init`
   - Run: `railway up`
   
   **Note:** Option A (GitHub) is much easier and doesn't require CLI!

### Step 3: Configure Your Project

Railway usually auto-detects everything, but verify:

1. **Settings Tab:**
   - **Root Directory:** Leave blank (or `./` if needed)
   - **Build Command:** `npm install` (auto-detected)
   - **Start Command:** `npm start` (auto-detected)
   - **Watch Paths:** Leave default

2. **Variables Tab:**
   - Railway automatically sets `PORT` environment variable
   - Your `server.js` already uses `process.env.PORT || 3000` ✅
   - No additional variables needed!

### Step 4: Deploy!

1. Railway automatically starts deploying
2. Watch the **Deploy Logs** tab - you'll see:
   ```
   Installing dependencies...
   Building...
   Starting server...
   ```
3. Wait 30-60 seconds
4. Your game is live! 🎉

### Step 5: Get Your URL

1. Click the **"Settings"** tab
2. Scroll to **"Domains"** section
3. Click **"Generate Domain"**
4. Railway gives you a URL like: `your-game-production.up.railway.app`
5. **Copy this URL** - this is your game's address!

### Step 6: Share & Play!

- Open your Railway URL in a browser
- Share with friends
- Multiple players can join instantly!

---

## 🔄 Updating Your Game

**If you used GitHub:**
1. Make changes to your code
2. Push to GitHub: `git push`
3. Railway **automatically redeploys** (magic! ✨)

**If you deployed manually:**
1. Make changes
2. Run: `railway up`
3. Done!

---

## 🎯 Railway Dashboard Features

### **Deployments Tab**
- See all your deployments
- View logs for each deployment
- Rollback to previous versions if needed

### **Metrics Tab**
- CPU usage
- Memory usage
- Network traffic
- Request count

### **Logs Tab**
- Real-time server logs
- See player connections
- Debug issues easily
- Filter by time/level

### **Settings Tab**
- Change project name
- Configure build/start commands
- Set environment variables
- Manage domains

---

## 🌐 Custom Domain (Optional)

Want `yourgame.com` instead of `your-game.up.railway.app`?

1. **Settings** → **Domains**
2. Click **"Custom Domain"**
3. Enter your domain name
4. Railway gives you DNS records to add
5. Add them to your domain registrar
6. Wait 5-10 minutes for DNS propagation
7. Done! Your custom domain works!

---

## 🔧 Troubleshooting

### **Deployment Fails?**

**Check:**
1. **Logs Tab** - See the error message
2. Common issues:
   - Missing `package.json` → Make sure it exists
   - Wrong start command → Should be `npm start`
   - Port issues → Railway sets PORT automatically (you're good!)

### **Game Won't Connect?**

**Check:**
1. **Logs Tab** - Look for WebSocket errors
2. Make sure server started successfully
3. Check browser console (F12) for connection errors
4. Verify Railway URL is correct

### **Players Can't See Each Other?**

**Check:**
1. Both players on same Railway URL
2. Server logs show both players connected
3. Browser console shows "Connected to multiplayer server"

### **Out of Credits?**

**Free tier limits:**
- $5/month credit
- Usually enough for 24/7 small game
- Check **Usage** tab to see remaining credit

**Solutions:**
- Upgrade to paid plan ($5/month)
- Or wait for next month's free credit

---

## 📊 Monitoring Your Game

### **Check if Server is Running:**
1. Go to **Metrics** tab
2. See CPU/Memory usage
3. If flatlined = server stopped (check logs)

### **See Player Activity:**
1. Go to **Logs** tab
2. Filter for "Player connected"
3. See real-time player joins/leaves

### **Debug Issues:**
1. **Logs** tab shows all console.log() output
2. See errors in red
3. Filter by time to find specific issues

---

## 🎮 Railway vs Other Platforms

| Feature | Railway | Render | Heroku |
|---------|---------|--------|--------|
| **Free Tier** | ✅ $5/month | ✅ Free | ❌ Limited |
| **Auto-Deploy** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Speed** | ⚡ Very Fast | 🐢 Slower | 🐢 Slow |
| **WebSocket** | ✅ Full Support | ✅ Full Support | ✅ Full Support |
| **Custom Domain** | ✅ Free | ✅ Free | ✅ Free |
| **Ease of Use** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |

**Railway wins for:** Speed, ease of use, free tier value

---

## 💡 Pro Tips

1. **Use GitHub Integration**
   - Easiest way to deploy
   - Auto-updates on every push
   - Version control built-in

2. **Monitor Logs**
   - Check logs regularly
   - Catch issues early
   - See player activity

3. **Set Up Alerts** (Optional)
   - Get notified if server crashes
   - Monitor uptime
   - Stay on top of issues

4. **Use Environment Variables**
   - Store secrets securely
   - Different configs for dev/prod
   - Easy to change without redeploying

5. **Keep Free Tier**
   - Your game likely fits in free tier
   - Only upgrade if you need more resources
   - Monitor usage in dashboard

---

## 🎯 Quick Checklist

Before deploying:
- ✅ `package.json` exists with `express` and `ws`
- ✅ `server.js` uses `process.env.PORT`
- ✅ `npm start` command works locally
- ✅ All files committed to git (if using GitHub)

After deploying:
- ✅ Test the Railway URL works
- ✅ Check logs for errors
- ✅ Test multiplayer with 2 browsers
- ✅ Share URL with friends!

---

## 🚀 Ready to Deploy?

1. **Sign up:** https://railway.app
2. **New Project** → **Deploy from GitHub**
3. **Select your repo**
4. **Wait 60 seconds**
5. **Get your URL**
6. **Play!**

**That's it!** Railway handles everything else. Your game will be live in under 2 minutes! 🎮

---

## 📚 Additional Resources

- **Railway Docs:** https://docs.railway.app
- **Railway Discord:** https://discord.gg/railway (great community!)
- **Railway Status:** https://status.railway.app

**Need help?** Railway has excellent support and an active Discord community!

---

**Happy deploying!** 🚂✨

