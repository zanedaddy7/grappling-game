# 🔧 Fix npm Not Recognized (When node Works)

## Quick Fixes

### Fix 1: Check if npm exists

Run this in PowerShell:
```powershell
where.exe node
```

This shows where Node.js is installed. npm should be in the same folder.

Then check:
```powershell
dir "C:\Program Files\nodejs\npm*"
```

If you see `npm.cmd` or `npm`, npm is installed but not in PATH.

---

### Fix 2: Add npm to PATH Manually

1. **Find Node.js location:**
   ```powershell
   where.exe node
   ```
   Usually: `C:\Program Files\nodejs\`

2. **Add to PATH:**
   - Press `Windows Key + R`
   - Type `sysdm.cpl` and press Enter
   - Click **"Environment Variables"**
   - Under **"System variables"**, find **"Path"**
   - Click **"Edit"**
   - Click **"New"**
   - Add: `C:\Program Files\nodejs\`
   - Click **"OK"** on all windows

3. **Restart PowerShell** (close and reopen)

4. **Test:**
   ```powershell
   npm --version
   ```

---

### Fix 3: Reinstall Node.js

Sometimes npm doesn't install correctly:

1. **Uninstall Node.js:**
   - Control Panel → Programs → Uninstall Node.js

2. **Download fresh installer:**
   - Go to https://nodejs.org/
   - Download LTS version again

3. **Install:**
   - Run installer
   - **Make sure "npm package manager" is checked** ✅
   - Complete installation

4. **Restart computer**

5. **Test:**
   ```powershell
   npm --version
   ```

---

### Fix 4: Use Full Path Temporarily

While fixing PATH, you can use npm directly:

```powershell
& "C:\Program Files\nodejs\npm.cmd" --version
```

Or install packages:
```powershell
& "C:\Program Files\nodejs\npm.cmd" install
```

---

### Fix 5: Check npm.cmd Exists

Run this to see if npm files exist:
```powershell
Test-Path "C:\Program Files\nodejs\npm.cmd"
```

If it returns `False`, npm wasn't installed properly.

---

## Step-by-Step: Find the Problem

### Step 1: Check Node.js Location
```powershell
where.exe node
```

### Step 2: Check if npm Exists There
```powershell
$nodePath = (Get-Command node).Source | Split-Path
dir "$nodePath\npm*"
```

### Step 3: Check PATH
```powershell
$env:Path -split ';' | Select-String nodejs
```

If nothing shows, Node.js folder isn't in PATH.

---

## Most Common Solution

**Usually this fixes it:**

1. **Close all PowerShell/Command Prompt windows**

2. **Restart your computer** (seriously, this fixes 90% of PATH issues)

3. **Open PowerShell as Administrator:**
   - Right-click PowerShell
   - "Run as Administrator"

4. **Test:**
   ```powershell
   npm --version
   ```

---

## Alternative: Use npx Instead

If npm still doesn't work, you can use `npx` (comes with Node.js):

```powershell
npx railway
```

This runs Railway CLI without installing globally.

---

## Still Not Working?

Run these commands and share the output:

```powershell
node --version
where.exe node
Test-Path "C:\Program Files\nodejs\npm.cmd"
$env:Path
```

This will help diagnose the exact issue.

