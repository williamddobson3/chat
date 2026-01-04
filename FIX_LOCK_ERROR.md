# Fix "Unable to acquire lock" Error

If you see this error:
```
⨯ Unable to acquire lock at D:\tasks\chat-app\.next\dev\lock
```

## Quick Fix:

**Option 1: Kill Node processes (PowerShell)**
```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

**Option 2: Delete lock file manually**
```powershell
Remove-Item .next\dev\lock -Force
```

**Option 3: Delete entire .next folder**
```powershell
Remove-Item .next -Recurse -Force
```

Then run:
```bash
npm run dev
```

## Alternative: Use Task Manager
1. Open Task Manager (Ctrl+Shift+Esc)
2. Find "Node.js" processes
3. End all Node.js processes
4. Run `npm run dev` again

