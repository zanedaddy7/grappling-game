# 🚂 How to Install Railway CLI

## Quick Answer

Open PowerShell or Command Prompt and run:
```bash
npm i -g @railway/cli
```

---

## Step-by-Step Instructions

### Option 1: Using PowerShell (Recommended)

1. **Open PowerShell:**
   - Press `Windows Key + X`
   - Click "Windows PowerShell" or "Terminal"
   - OR search "PowerShell" in Start menu

2. **Navigate to your project folder (optional):**
   ```powershell
   cd C:\Users\zaned\gamr
   ```

3. **Install Railway CLI:**
   ```powershell
   npm i -g @railway/cli
   ```

4. **Wait for installation** (takes 10-30 seconds)

5. **Verify it worked:**
   ```powershell
   railway --version
   ```
   Should show version number like `v2.x.x`

---

### Option 2: Using Command Prompt

1. **Open Command Prompt:**
   - Press `Windows Key + R`
   - Type `cmd` and press Enter
   - OR search "Command Prompt" in Start menu

2. **Install Railway CLI:**
   ```bash
   npm i -g @railway/cli
   ```

3. **Verify:**
   ```bash
   railway --version
   ```

---

## What Does This Command Do?

- `npm` - Node Package Manager (comes with Node.js)
- `i` - Short for "install"
- `-g` - "global" flag (installs for entire system, not just this project)
- `@railway/cli` - The Railway command-line tool package

**Result:** You can now use `railway` command from anywhere!

---

## Troubleshooting

### "npm is not recognized"

**Problem:** Node.js isn't installed or not in PATH.

**Solution:**
1. **Install Node.js from https://nodejs.org/**
2. **Download LTS version** (the big green button)
3. **Run the installer** (.msi file)
4. **Restart your computer** (IMPORTANT!)
5. **Verify:** Open PowerShell and run `node --version`
6. **See INSTALL_NODEJS.md for detailed instructions**

### "Permission Denied" Error

**Problem:** Need administrator privileges.

**Solution:**
1. Right-click PowerShell/Command Prompt
2. Select "Run as Administrator"
3. Try the command again

### "Command not found" after installation

**Problem:** PATH not updated.

**Solution:**
1. Close and reopen terminal
2. OR restart your computer
3. Try `railway --version` again

---

## Do You Even Need the CLI?

**Short answer: NO!** You can use Railway without the CLI.

### Option A: Use GitHub (Easiest - No CLI needed!)

1. Push your code to GitHub
2. Go to railway.app
3. Click "Deploy from GitHub repo"
4. Select your repo
5. Done! No CLI needed.

**This is the recommended way!** ✅

### Option B: Use CLI (If you want)

Only use CLI if you want to:
- Deploy without GitHub
- Manage projects from command line
- Use Railway's local development features

---

## After Installing CLI

If you installed the CLI, here's how to use it:

### 1. Login to Railway:
```bash
railway login
```
Opens browser to authenticate.

### 2. Initialize Project:
```bash
cd C:\Users\zaned\gamr
railway init
```

### 3. Deploy:
```bash
railway up
```

---

## Recommendation

**For your game, I recommend using GitHub integration instead:**

1. **Create GitHub repo** (if you haven't):
   - Go to https://github.com
   - Click "New repository"
   - Upload your files
   - Push to GitHub

2. **Deploy on Railway:**
   - Go to railway.app
   - Click "Deploy from GitHub repo"
   - Select your repo
   - Railway handles everything!

**No CLI installation needed!** 🎉

---

## Quick Reference

| Task | Command |
|------|---------|
| Install CLI | `npm i -g @railway/cli` |
| Check version | `railway --version` |
| Login | `railway login` |
| Initialize | `railway init` |
| Deploy | `railway up` |
| View logs | `railway logs` |
| Open dashboard | `railway open` |

---

**Need help?** Railway has great docs: https://docs.railway.app

