# 📦 How to Install Node.js (Includes npm)

## Quick Answer

1. **Download Node.js:** https://nodejs.org/
2. **Download the LTS version** (recommended)
3. **Run the installer** (`.msi` file)
4. **Follow the installation wizard** (just click "Next" through everything)
5. **Restart your computer** (or close/reopen PowerShell)
6. **Verify it worked:** Open PowerShell and run `node --version`

---

## Step-by-Step Instructions

### Step 1: Download Node.js

1. Go to **https://nodejs.org/**
2. You'll see two big green buttons:
   - **LTS** (Long Term Support) - **Download this one!** ✅
   - Current (newer, but less stable)
3. Click the **LTS** button
4. It will download a file like `node-v20.x.x-x64.msi`

### Step 2: Install Node.js

1. **Find the downloaded file** (usually in Downloads folder)
2. **Double-click** the `.msi` file
3. **Click "Next"** through the installation wizard:
   - Accept the license agreement
   - Choose installation location (default is fine)
   - Select components (default is fine - includes npm)
   - Click "Install"
4. **Wait for installation** (1-2 minutes)
5. **Click "Finish"**

### Step 3: Restart Your Computer

**Important:** You need to restart so Windows recognizes the new commands.

- Save any open work
- Restart your computer
- OR at minimum, close and reopen PowerShell

### Step 4: Verify Installation

1. **Open PowerShell** (Windows Key + X → Terminal)
2. **Run these commands:**

```powershell
node --version
```

Should show: `v20.x.x` (or similar)

```powershell
npm --version
```

**If npm gives an execution policy error:**
- See **FIX_POWERSHELL_NPM.md** for the fix
- OR use Command Prompt instead (npm works there!)

**If both show version numbers, you're good!** ✅

---

## After Installing Node.js

Now you can:

1. **Install Railway CLI:**
   ```powershell
   npm i -g @railway/cli
   ```

2. **Install your game dependencies:**
   ```powershell
   cd C:\Users\zaned\gamr
   npm install
   ```

3. **Run your game locally:**
   ```powershell
   npm start
   ```

---

## Troubleshooting

### Still Getting "npm is not recognized" After Install?

**Try these fixes:**

1. **Restart your computer** (most important!)

2. **Close and reopen PowerShell**

3. **Check if Node.js is in PATH:**
   - Press `Windows Key + R`
   - Type `sysdm.cpl` and press Enter
   - Click "Environment Variables"
   - Under "System variables", find "Path"
   - Make sure it includes:
     - `C:\Program Files\nodejs\`
   - If not, add it manually

4. **Reinstall Node.js:**
   - Uninstall from Control Panel → Programs
   - Download and install again
   - Restart computer

### "Access Denied" When Installing Packages?

**Run PowerShell as Administrator:**
1. Right-click PowerShell
2. Select "Run as Administrator"
3. Try the command again

---

## What is Node.js?

**Node.js** = JavaScript runtime (lets you run JavaScript on your computer)
**npm** = Node Package Manager (comes with Node.js, lets you install packages)

**Think of it like:**
- Node.js = The engine
- npm = The tool to get parts for the engine

---

## Quick Checklist

- [ ] Downloaded Node.js LTS from nodejs.org
- [ ] Installed the .msi file
- [ ] Restarted computer (or closed/reopened PowerShell)
- [ ] Verified with `node --version`
- [ ] Verified with `npm --version`
- [ ] Both show version numbers ✅

---

## Next Steps

Once Node.js is installed:

1. **Install game dependencies:**
   ```powershell
   cd C:\Users\zaned\gamr
   npm install
   ```

2. **Test your game locally:**
   ```powershell
   npm start
   ```
   Then open http://localhost:3000

3. **Deploy to Railway** (no CLI needed - use GitHub!)

---

**Need help?** Node.js has great docs: https://nodejs.org/en/docs/


