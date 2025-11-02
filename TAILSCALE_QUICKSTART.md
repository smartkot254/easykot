# Tailscale Quick Start - 5 Steps to Connect Your Camera

Follow these steps in order:

## ✅ Step 1: Get Tailscale Auth Key (2 minutes)

1. Go to: https://login.tailscale.com/admin/settings/keys
2. Click "Generate auth key"
3. Check ✅ "Reusable" and ✅ "Ephemeral"
4. Copy the key (starts with `tskey-auth-...`)

## ✅ Step 2: Add Key to Replit (1 minute)

1. In Replit: Click 🔒 **Tools** → **Secrets**
2. Click "New Secret"
3. Key: `TAILSCALE_AUTH_KEY`
4. Value: Paste your auth key
5. Click "Add Secret"

## ✅ Step 3: Install Tailscale on Mac (3 minutes)

1. Download: https://tailscale.com/download/mac
2. Install and launch Tailscale
3. Click menu bar icon → "Log in"
4. In Terminal, get your IP:
   ```bash
   tailscale ip -4
   ```
5. **Save this IP** (e.g., `100.64.1.5`) ← You'll need it!

## ✅ Step 4: Start Tailscale on Replit (1 minute)

In Replit terminal:
```bash
bash scripts/start-tailscale.sh
```

You should see: `✅ Tailscale status` and your Replit IP.

## ✅ Step 5: Enable Subnet Routing (2 minutes)

On your Mac:
```bash
sudo tailscale up --advertise-routes=192.168.3.0/24 --accept-routes
```

Then approve the route:
1. Go to: https://login.tailscale.com/admin/machines
2. Find your Mac → Click "..." → "Edit route settings"
3. ✅ Check the box for `192.168.3.0/24`
4. Click "Save"

---

## 🎯 Add Camera to SmartKot

Now use your **Mac's Tailscale IP** in the camera URL:

```
rtsp://admin:SmartKOT@2025@100.64.1.5:554/streaming
         (replace with your Mac's Tailscale IP) ↑
```

1. Open SmartKot
2. Go to "Cameras" → "Add Camera"
3. Enter the RTSP URL above (with YOUR Mac's Tailscale IP)
4. Click "Test Connection" → Should work! ✅
5. Click "Add Camera"
6. Go to Dashboard → Click "Preview" → Live stream! 🎉

---

**Need detailed help?** See [TAILSCALE_SETUP_GUIDE.md](./TAILSCALE_SETUP_GUIDE.md)

**Total time: ~10 minutes** ⏱️
