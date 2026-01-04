# 🔧 Fix PowerShell Execution Policy for npm

## The Problem

PowerShell is blocking npm because script execution is disabled. This is a Windows security feature.

## Quick Fix (Recommended)

### Option 1: Run PowerShell as Administrator (Easiest)

1. **Close current PowerShell**

2. **Open PowerShell as Administrator:**
   - Press `Windows Key + X`
   - Click **"Windows PowerShell (Admin)"** or **"Terminal (Admin)"**
   - OR right-click PowerShell → "Run as Administrator"

3. **Run this command:**
   ```powershell
   Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

4. **Type `Y` and press Enter** when asked

5. **Close and reopen PowerShell** (normal, not admin)

6. **Test:**
   ```powershell
   npm --version
   ```

**This should work now!** ✅

---

## Alternative: Use Command Prompt Instead

If you don't want to change PowerShell settings:

1. **Open Command Prompt** (not PowerShell):
   - Press `Windows Key + R`
   - Type `cmd` and press Enter

2. **Use npm in Command Prompt:**
   ```cmd
   npm --version
   npm install
   npm start
   ```

**npm works fine in Command Prompt!** No execution policy issues.

---

## What Each Execution Policy Means

- **Restricted** - No scripts allowed (your current setting)
- **RemoteSigned** - Local scripts OK, downloaded scripts need signature ✅ **Recommended**
- **Unrestricted** - All scripts allowed (less secure)

**RemoteSigned is safe** - it allows npm to work but still protects you from malicious scripts.

---

## Step-by-Step: Fix Execution Policy

### Method 1: Current User Only (Safest)

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Pros:**
- Only affects your user account
- Safe and recommended
- No admin needed after first run

### Method 2: System-Wide (Requires Admin)

1. **Open PowerShell as Administrator**

2. **Run:**
   ```powershell
   Set-ExecutionPolicy RemoteSigned
   ```

**Pros:**
- Works for all users
- One-time setup

**Cons:**
- Requires admin rights
- Affects all users on computer

---

## Verify It Worked

After changing the policy, test:

```powershell
npm --version
```

Should show version number like `10.x.x` ✅

---

## If Still Not Working

### Check Current Policy:
```powershell
Get-ExecutionPolicy
```

### Check Policy for Current User:
```powershell
Get-ExecutionPolicy -Scope CurrentUser
```

### Try Bypass (Temporary):
```powershell
Set-ExecutionPolicy Bypass -Scope Process
```

This only affects current PowerShell session.

---

## Quick Reference

| Command | What It Does |
|---------|-------------|
| `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` | Fix npm (recommended) |
| `Get-ExecutionPolicy` | Check current policy |
| `Set-ExecutionPolicy Bypass -Scope Process` | Temporary fix (current session only) |

---

## Recommendation

**Use Command Prompt for npm** - it's simpler and avoids PowerShell issues entirely!

Or fix PowerShell once with:
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then npm will work forever! 🎉

