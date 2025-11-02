# VPS Relay Setup Guide for SmartKot

## Overview
This guide helps you set up a cloud VPS (Virtual Private Server) running SRS (Simple Realtime Server) to relay RTSP streams from your cameras. This completely bypasses ISP port blocking since your camera makes an **outbound** connection to the VPS.

**Architecture:**
```
Camera (Local) → Pushes RTSP → VPS (Cloud) → Converts to HLS → SmartKot (Replit)
```

**Cost:** ~$5-10/month for unlimited cameras

---

## Step 1: Choose a VPS Provider

### Recommended Providers:

| Provider | Cost | Setup Difficulty | Best For |
|----------|------|------------------|----------|
| **DigitalOcean** | $6/mo | Easy | Beginners |
| **Vultr** | $5/mo | Easy | Budget |
| **AWS Lightsail** | $5/mo | Medium | AWS ecosystem |
| **Linode (Akamai)** | $5/mo | Easy | Performance |

**Recommendation:** Start with **DigitalOcean** - they have great documentation and simple UI.

### Minimum Specs Needed:
- **RAM:** 1GB (supports 10-20 camera streams)
- **CPU:** 1 core
- **Storage:** 25GB SSD
- **Bandwidth:** 1TB/month
- **Location:** Choose closest to Kenya (Amsterdam, Frankfurt, or London)

---

## Step 2: Create Your VPS

### DigitalOcean Example:

1. **Sign up:** https://digitalocean.com
2. **Create Droplet:**
   - Image: **Ubuntu 22.04 LTS**
   - Plan: **Basic - $6/mo** (1GB RAM, 1 CPU)
   - Datacenter: **Amsterdam** or **Frankfurt**
   - Authentication: **SSH Key** (recommended) or **Password**
3. **Click "Create Droplet"**
4. **Note your IP address** (e.g., `167.99.123.45`)

---

## Step 3: Connect to Your VPS

### From Mac Terminal:

```bash
ssh root@YOUR_VPS_IP
```

Replace `YOUR_VPS_IP` with the IP from Step 2.

If using password, enter it when prompted.

---

## Step 4: Install SRS (Simple Realtime Server)

### Run these commands on your VPS:

```bash
# Update system
apt update && apt upgrade -y

# Install dependencies
apt install -y build-essential libssl-dev git

# Download SRS
cd /opt
git clone https://github.com/ossrs/srs.git
cd srs/trunk

# Compile SRS (takes 5-10 minutes)
./configure
make

# Install FFmpeg for stream conversion
apt install -y ffmpeg
```

---

## Step 5: Configure SRS for RTSP Push

Create SRS configuration file:

```bash
nano /opt/srs/trunk/conf/smartkot.conf
```

Paste this configuration:

```nginx
listen              1935;
max_connections     1000;
daemon              on;
pid                 /var/run/srs.pid;

http_server {
    enabled         on;
    listen          8080;
    dir             ./objs/nginx/html;
}

http_api {
    enabled         on;
    listen          1985;
}

stats {
    network         0;
}

vhost __defaultVhost__ {
    # RTSP server to receive camera push
    rtc {
        enabled     off;
    }
    
    http_remux {
        enabled     on;
        mount       [vhost]/[app]/[stream].m3u8;
    }
    
    hls {
        enabled         on;
        hls_path        ./objs/nginx/html;
        hls_fragment    2;
        hls_window      10;
        hls_cleanup     on;
        hls_dispose     0;
    }
}

# Stream caster for RTSP push
stream_caster {
    enabled         on;
    caster          rtsp;
    output          rtmp://127.0.0.1/live/[stream];
    listen          8554;
    rtp_port_min    57200;
    rtp_port_max    57300;
}
```

Save and exit (Ctrl+X, Y, Enter)

---

## Step 6: Configure Firewall

### Open required ports:

```bash
# Allow SSH (don't lock yourself out!)
ufw allow 22/tcp

# Allow RTSP push from cameras
ufw allow 8554/tcp
ufw allow 57200:57300/udp

# Allow HLS streaming
ufw allow 8080/tcp

# Allow API
ufw allow 1985/tcp

# Enable firewall
ufw enable
```

---

## Step 7: Start SRS

```bash
# Start SRS with our config
cd /opt/srs/trunk
./objs/srs -c conf/smartkot.conf

# Check if running
ps aux | grep srs
```

You should see SRS process running.

### Make SRS auto-start on reboot:

```bash
cat > /etc/systemd/system/srs.service << 'EOF'
[Unit]
Description=SRS Media Server
After=network.target

[Service]
Type=forking
ExecStart=/opt/srs/trunk/objs/srs -c /opt/srs/trunk/conf/smartkot.conf
ExecReload=/bin/kill -HUP $MAINPID
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
systemctl enable srs
systemctl start srs
systemctl status srs
```

---

## Step 8: Test VPS Setup

### Check SRS is running:

1. **Open in browser:** `http://YOUR_VPS_IP:8080`
   - You should see SRS welcome page

2. **Check API:** `http://YOUR_VPS_IP:1985/api/v1/versions`
   - Should return JSON with SRS version info

---

## Step 9: Get Your VPS URLs

Once your VPS is running, you'll use these URLs:

### For Camera Configuration:
```
RTSP Push URL: rtsp://YOUR_VPS_IP:8554/live/CAMERA_NAME
```

Example for Court 1 camera:
```
rtsp://167.99.123.45:8554/live/court01
```

### For SmartKot to Play Stream:
```
HLS Stream URL: http://YOUR_VPS_IP:8080/live/CAMERA_NAME.m3u8
```

Example:
```
http://167.99.123.45:8080/live/court01.m3u8
```

---

## Step 10: Security Hardening (Optional but Recommended)

### Add Basic Authentication:

```bash
# Install nginx for reverse proxy with auth
apt install -y nginx apache2-utils

# Create password file
htpasswd -c /etc/nginx/.htpasswd admin
```

### Configure nginx proxy:

```bash
nano /etc/nginx/sites-available/srs
```

```nginx
server {
    listen 80;
    server_name YOUR_VPS_IP;

    location / {
        auth_basic "Restricted";
        auth_basic_user_file /etc/nginx/.htpasswd;
        proxy_pass http://localhost:8080;
    }
}
```

```bash
ln -s /etc/nginx/sites-available/srs /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
```

---

## Troubleshooting

### SRS won't start:
```bash
# Check logs
tail -f /var/log/syslog | grep srs

# Check config syntax
./objs/srs -t -c conf/smartkot.conf
```

### Can't connect to VPS:
```bash
# Check if SRS is listening
netstat -tulpn | grep srs

# Check firewall
ufw status
```

### Stream not appearing:
```bash
# Check SRS streams
curl http://localhost:1985/api/v1/streams/

# Check HLS files being created
ls -la /opt/srs/trunk/objs/nginx/html/
```

---

## Next Steps

Once your VPS is set up and running:

1. ✅ Note your VPS IP address
2. ✅ Configure your Uniview camera to push RTSP to VPS (see CAMERA_PUSH_CONFIG.md)
3. ✅ Add VPS URL to SmartKot camera configuration
4. ✅ Watch your stream live!

---

## Cost Optimization

### For Production (Multiple Courts):
- **1 camera:** $5/mo VPS
- **5-10 cameras:** $10/mo VPS (2GB RAM)
- **20+ cameras:** $20/mo VPS (4GB RAM)

**Much cheaper than business internet at KES 5,000-15,000/month!**

---

## Support

If you encounter issues:
- SRS Documentation: https://ossrs.io/lts/en-us/docs/v5/doc/introduction
- Check SRS logs: `tail -f /var/log/syslog | grep srs`
- Restart SRS: `systemctl restart srs`
