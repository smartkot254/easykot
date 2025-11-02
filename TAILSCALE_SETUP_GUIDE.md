# Tailscale VPN Setup Guide for SmartKot

This guide will help you connect your Uniview camera (on your local network) to SmartKot (running on Replit) using Tailscale VPN.

## 🎯 How This Works

```
Your Mac (192.168.3.x network) <--Tailscale VPN--> Replit (SmartKot)
     |
     |-- Camera at 192.168.3.101
```

1. Your Mac and Replit join the **same Tailscale network**
2. Both get **virtual IP addresses** (e.g., 100.x.x.x)
3. Replit accesses your camera **through your Mac** using Tailscale IPs
4. **No port forwarding or router configuration needed!**

---

## 📋 Prerequisites

- A Mac (where your camera is accessible)
- Camera working at `192.168.3.101` on your local network
- Internet connection on both Mac and Replit

---

## Step 1: Create Tailscale Account

1. Go to: **https://login.tailscale.com**
2. Sign up with Google/GitHub/Microsoft account (free)
3. You'll automatically get a default network created

---

## Step 2: Generate Auth Key

1. Go to: **https://login.tailscale.com/admin/settings/keys**
2. Click **"Generate auth key"**
3. Configure:
   - ✅ Check **"Reusable"**
   - ✅ Check **"Ephemeral"** (recommended)
   - ⏰ Expiration: 90 days (or choose longer)
   - 📝 Description: "SmartKot Replit"
4. Click **"Generate key"**
5. Copy the key (starts with `tskey-auth-...`)

**⚠️ IMPORTANT:** Save this key - you'll need it for Replit!

---

## Step 3: Add Auth Key to Replit Secrets

1. In your Replit workspace, click **🔒 Tools** → **Secrets**
2. Click **"New Secret"**
3. Add:
   - **Key:** `TAILSCALE_AUTH_KEY`
   - **Value:** `tskey-auth-xxxxxxxxxxxxxxxxxxxxxxxxx` (paste your auth key)
4. Click **"Add Secret"**

---

## Step 4: Install Tailscale on Your Mac

### Download and Install

1. Go to: **https://tailscale.com/download/mac**
2. Download the macOS app
3. Open the `.dmg` file and install
4. Launch **Tailscale** from Applications

### Connect to Network

1. Tailscale icon appears in menu bar
2. Click the icon → **"Log in"**
3. Authenticate with the same account you used in Step 1
4. Allow permissions when prompted

### Verify Connection

```bash
# Open Terminal and run:
tailscale status
tailscale ip -4
```

You should see your Mac's Tailscale IP (e.g., `100.64.x.x`)

**📝 Save this IP address - you'll need it later!**

---

## Step 5: Start Tailscale on Replit

1. In Replit terminal, run:
   ```bash
   bash scripts/start-tailscale.sh
   ```

2. You should see:
   ```
   🔧 Starting Tailscale daemon in userspace mode...
   🔐 Authenticating with Tailscale...
   ✅ Tailscale status:
   100.x.x.x   smartkot-replit
   
   📡 Your Tailscale IP address: 100.x.x.x
   🎯 Tailscale is ready!
   ```

3. **📝 Save Replit's Tailscale IP** (e.g., `100.x.x.x`)

---

## Step 6: Verify Tailscale Network

### On Tailscale Admin Panel

1. Go to: **https://login.tailscale.com/admin/machines**
2. You should see **TWO devices**:
   - Your Mac (e.g., "Macs-MacBook-Pro")
   - Replit (e.g., "smartkot-replit")
3. Both should show **"Connected"** with green status

### Test Connectivity

**From Replit**, test if it can reach your Mac:

```bash
# Use Tailscale's built-in ping (works in userspace mode)
tailscale ping <YOUR_MAC_TAILSCALE_IP>
```

Example:
```bash
tailscale ping 100.64.1.5
```

You should see:
```
pong from mac-hostname (100.64.1.5) via DERP(region) in 25ms
```

---

## Step 7: Enable Subnet Routing on Your Mac

Your Mac needs to **share access** to the `192.168.3.0/24` network with Replit.

### Enable Routing

```bash
# On your Mac, run:
sudo tailscale up --advertise-routes=192.168.3.0/24 --accept-routes
```

### Approve in Admin Panel

1. Go to: **https://login.tailscale.com/admin/machines**
2. Find your Mac device
3. Click the **"..."** menu → **"Edit route settings"**
4. Find `192.168.3.0/24` under **"Subnet routes"**
5. ✅ **Enable the checkbox** to approve the route
6. Click **"Save"**

---

## Step 8: Configure SmartKot to Use Camera

Now Replit can access your camera through the Tailscale network!

### Camera RTSP URL Format

Instead of using the local IP `192.168.3.101`, you'll use your **Mac's Tailscale IP**:

```
rtsp://admin:SmartKOT@2025@<YOUR_MAC_TAILSCALE_IP>:554/streaming
```

**Example:**
```
rtsp://admin:SmartKOT@2025@100.64.1.5:554/streaming
```

### Add Camera in SmartKot

1. Open SmartKot in browser
2. Go to **"Cameras"** page
3. Click **"Add Camera"**
4. Enter:
   - **Name:** Uniview Camera
   - **RTSP URL:** `rtsp://admin:SmartKOT@2025@<YOUR_MAC_TAILSCALE_IP>:554/streaming`
   - **Location:** Your location
5. Click **"Test Connection"** (should succeed ✅)
6. Click **"Add Camera"**

---

## Step 9: Test Live Streaming

1. Go to **Dashboard**
2. Find your camera card
3. Click **"Preview"**
4. Live stream should start playing! 🎉

---

## 🔧 Troubleshooting

### Issue: "Tailscale authentication failed"

**Fix:**
1. Check `TAILSCALE_AUTH_KEY` is correctly set in Replit Secrets
2. Generate a new auth key if expired
3. Make sure auth key has "Reusable" checked

### Issue: "Cannot ping Mac from Replit"

**Fix:**
1. Verify Mac's Tailscale is running (check menu bar icon)
2. Check both devices show "Connected" in admin panel
3. Try restarting Tailscale on Mac
4. Make sure firewall isn't blocking Tailscale

### Issue: "Subnet route not working"

**Fix:**
1. Verify you ran `--advertise-routes=192.168.3.0/24` on Mac
2. Check route is **approved** in Tailscale admin panel
3. On Replit, run:
   ```bash
   tailscale up --accept-routes
   ```

### Issue: "Camera connection timeout"

**Fix:**
1. Verify camera is accessible from Mac:
   ```bash
   ping 192.168.3.101
   ```
2. Check RTSP URL format is correct
3. Verify subnet routing is enabled and approved
4. Test with VLC on Mac first to confirm camera works

### Issue: "Tailscale daemon won't start"

**Fix:**
1. Kill any existing tailscaled processes:
   ```bash
   pkill tailscaled
   ```
2. Remove old state file:
   ```bash
   rm -rf /tmp/tailscale
   ```
3. Re-run the startup script

---

## 🎯 Quick Reference

### Useful Commands

**Check Tailscale status:**
```bash
tailscale status
```

**Get your Tailscale IP:**
```bash
tailscale ip -4
```

**Ping another device:**
```bash
tailscale ping <device-name-or-ip>
```

**Restart Tailscale on Replit:**
```bash
pkill tailscaled
bash scripts/start-tailscale.sh
```

### Important URLs

- **Admin Panel:** https://login.tailscale.com/admin/machines
- **Auth Keys:** https://login.tailscale.com/admin/settings/keys
- **Download:** https://tailscale.com/download

---

## 🚀 Next Steps

Once Tailscale is working:

1. ✅ Add your camera in SmartKot
2. ✅ Test live preview
3. ✅ Try recording functionality
4. ✅ Deploy SmartKot to Replit Reserved VM for 24/7 operation

---

## 💡 Benefits of This Setup

- ✅ **No port forwarding** - Works through NAT/firewalls
- ✅ **Secure** - End-to-end encrypted WireGuard VPN
- ✅ **Easy setup** - No router configuration needed
- ✅ **Reliable** - Automatic reconnection if connection drops
- ✅ **Free** - Tailscale free tier supports up to 100 devices

---

Need help? Check the [Tailscale documentation](https://tailscale.com/kb) or ask for assistance! 🤝
