# VPS Direct Pull Setup Guide - SmartKot Video System

## Overview
This guide shows you how to configure your VPS to pull RTSP streams directly from your Uniview camera, eliminating the need for a Mac relay. The VPS will pull the stream from your camera's public IP address.

**Architecture:**
```
Camera (192.168.3.101) → Internet → VPS (146.190.230.202) → SmartKot
      ↑ RTSP push                    ↑ HLS pull
```

---

## Prerequisites

- Uniview camera: `IPC2124LE-ADF28KMC-WL`
- Camera local IP: `192.168.3.101`
- Camera credentials: `admin:SmartKOT&2025`
- VPS IP: `146.190.230.202`
- VPS running SRS Docker container

---

## Part 1: Router Port Forwarding Setup

### Step 1: Find Your Public IP Address

Visit this website from any device on your home network:
```
https://whatismyipaddress.com/
```

**Write down your public IP address** (example: `203.45.67.89`)

---

### Step 2: Access Your Router Admin Panel

1. **Find your router's gateway IP:**
   - Open Terminal (Mac) or Command Prompt (Windows)
   - Run:
     ```bash
     # Mac/Linux:
     netstat -nr | grep default
     
     # Windows:
     ipconfig | findstr "Default Gateway"
     ```
   - You'll see something like `192.168.3.1` or `192.168.1.1`

2. **Login to your router:**
   - Open a web browser
   - Go to: `http://192.168.3.1` (use your actual gateway IP)
   - Login with your router credentials (usually on a sticker on the router)

---

### Step 3: Configure Port Forwarding

**What to configure:**
- **External Port:** `554` (RTSP standard port)
- **Internal IP:** `192.168.3.101` (your camera)
- **Internal Port:** `554`
- **Protocol:** `TCP` or `Both (TCP/UDP)`

**Common Router Interfaces:**

#### **TP-Link Routers:**
1. Go to **Advanced** → **NAT Forwarding** → **Port Forwarding**
2. Click **Add**
3. Fill in:
   - Service Name: `Camera RTSP`
   - External Port: `554`
   - Internal IP: `192.168.3.101`
   - Internal Port: `554`
   - Protocol: `TCP`
4. Click **Save**

#### **Netgear Routers:**
1. Go to **Advanced** → **Advanced Setup** → **Port Forwarding / Port Triggering**
2. Select **Port Forwarding**
3. Click **Add Custom Service**
4. Fill in:
   - Service Name: `Camera RTSP`
   - External Starting Port: `554`
   - External Ending Port: `554`
   - Internal IP: `192.168.3.101`
   - Internal Starting Port: `554`
   - Internal Ending Port: `554`
   - Protocol: `TCP`
5. Click **Apply**

#### **Asus Routers:**
1. Go to **WAN** → **Virtual Server / Port Forwarding**
2. Enable **Port Forwarding**: Yes
3. Add new rule:
   - Service Name: `Camera RTSP`
   - Port Range: `554`
   - Local IP: `192.168.3.101`
   - Local Port: `554`
   - Protocol: `TCP`
4. Click **Add** and **Apply**

---

### Step 4: Test Port Forwarding

From a device **outside your home network** (use your phone with WiFi OFF):

1. **Install VLC Player** on your phone
2. Open VLC
3. Go to **Open Network Stream**
4. Enter:
   ```
   rtsp://admin:SmartKOT&2025@YOUR_PUBLIC_IP:554/Streaming/Channels/101
   ```
   Replace `YOUR_PUBLIC_IP` with the IP from Step 1

If you see your camera feed, port forwarding is working!

---

## Part 2: VPS SRS Configuration

### Step 1: SSH into Your VPS

```bash
ssh root@146.190.230.202
```

---

### Step 2: Create SRS Configuration File

Create or edit the SRS configuration:

```bash
nano /root/srs.conf
```

Add this configuration:

```nginx
# SRS Configuration for SmartKot Video System

listen              1935;
max_connections     1000;
daemon              on;
srs_log_tank        file;
srs_log_file        /var/log/srs.log;

# HTTP API for management
http_api {
    enabled         on;
    listen          1985;
}

# HTTP Server for HLS delivery
http_server {
    enabled         on;
    listen          8080;
    dir             /usr/local/srs/objs/nginx/html;
}

# Statistics
stats {
    network         0;
}

# Virtual host for pulling camera streams
vhost __defaultVhost__ {
    # Enable HLS
    hls {
        enabled         on;
        hls_path        /usr/local/srs/objs/nginx/html;
        hls_fragment    10;
        hls_window      60;
    }
    
    # Enable HTTP FLV
    http_remux {
        enabled     on;
        mount       [vhost]/[app]/[stream].flv;
    }
}

# Ingest camera streams (pull from camera public IP)
ingest camera_court01 {
    enabled      on;
    input {
        type    stream;
        # Replace YOUR_PUBLIC_IP with your actual public IP from Part 1, Step 1
        url     rtsp://admin:SmartKOT&2025@YOUR_PUBLIC_IP:554/Streaming/Channels/101;
    }
    ffmpeg      /usr/bin/ffmpeg;
    engine {
        enabled          on;
        output           rtmp://127.0.0.1:1935/live/court01;
    }
}
```

**Important:** Replace `YOUR_PUBLIC_IP` with your actual public IP address!

Save and exit (Ctrl+O, Enter, Ctrl+X)

---

### Step 3: Start SRS with New Configuration

```bash
# Stop existing SRS container
docker stop srs
docker rm srs

# Start SRS with new config
docker run -d \
  --name srs \
  --restart always \
  -p 1935:1935 \
  -p 1985:1985 \
  -p 8080:8080 \
  -p 5000:5000 \
  -v /root/srs.conf:/usr/local/srs/conf/srs.conf \
  -v /var/log:/var/log \
  ossrs/srs:5
```

---

### Step 4: Verify SRS is Running

```bash
# Check SRS logs
docker logs -f srs

# You should see:
# [INFO] ingest camera_court01 is pulling from rtsp://...
# [INFO] HLS: create playlist for live/court01
```

Press `Ctrl+C` to exit logs

---

### Step 5: Test HLS Stream

Open your web browser and go to:
```
http://146.190.230.202:8080/live/court01.m3u8
```

You should see the HLS playlist file content or be able to play it in VLC.

---

## Part 3: Add Camera to SmartKot Dashboard

### Step 1: Access SmartKot

Open your SmartKot application in your browser.

---

### Step 2: Add New Camera

1. Click **"Add Camera"** button
2. Fill in the form:

   **Basic Info:**
   - **Camera Name:** `Court 01`
   - **Location:** `Main Court` (or any location you prefer)

   **Stream Configuration:**
   - **Stream Mode:** `VPS Relay` (select from dropdown)
   - **VPS HLS URL:** `http://146.190.230.202:8080/live/court01.m3u8`
   - **RTSP URL:** `rtsp://admin:SmartKOT&2025@YOUR_PUBLIC_IP:554/Streaming/Channels/101`
     (Replace YOUR_PUBLIC_IP with your actual public IP)

3. Click **"Test Connection"** to verify the stream
4. If test passes, click **"Save"**

---

### Step 3: View Live Stream

1. Find your camera in the dashboard
2. Click the **Play** button or camera card
3. You should see the live video feed!

---

## Part 4: Adding More Cameras

To add additional cameras on your network:

### Step 1: Add Port Forwarding Rules

For each camera, add a new port forwarding rule:
- Camera 2: External port `555` → Internal `192.168.3.102:554`
- Camera 3: External port `556` → Internal `192.168.3.103:554`

---

### Step 2: Update SRS Configuration

Edit `/root/srs.conf` and add new ingest blocks:

```nginx
ingest camera_court02 {
    enabled      on;
    input {
        type    stream;
        url     rtsp://admin:SmartKOT&2025@YOUR_PUBLIC_IP:555/Streaming/Channels/101;
    }
    ffmpeg      /usr/bin/ffmpeg;
    engine {
        enabled          on;
        output           rtmp://127.0.0.1:1935/live/court02;
    }
}

ingest camera_court03 {
    enabled      on;
    input {
        type    stream;
        url     rtsp://admin:SmartKOT&2025@YOUR_PUBLIC_IP:556/Streaming/Channels/101;
    }
    ffmpeg      /usr/bin/ffmpeg;
    engine {
        enabled          on;
        output           rtmp://127.0.0.1:1935/live/court03;
    }
}
```

---

### Step 3: Restart SRS

```bash
docker restart srs
```

---

### Step 4: Add to SmartKot

Add each camera with its respective HLS URL:
- Court 02: `http://146.190.230.202:8080/live/court02.m3u8`
- Court 03: `http://146.190.230.202:8080/live/court03.m3u8`

---

## Troubleshooting

### Camera not reachable from VPS

**Test from VPS:**
```bash
# Test RTSP connection
ffprobe -rtsp_transport tcp rtsp://admin:SmartKOT&2025@YOUR_PUBLIC_IP:554/Streaming/Channels/101
```

**Common issues:**
- Port forwarding not configured correctly
- ISP blocking port 554 (some ISPs block this)
- Firewall on router blocking external access

**Solutions:**
- Use different external port (e.g., 8554 → 554)
- Check router firewall settings
- Contact ISP if port is blocked

---

### HLS stream not playing

**Check SRS logs:**
```bash
docker logs srs | grep ERROR
```

**Common issues:**
- FFmpeg not installed in SRS container
- Camera credentials incorrect
- Stream format not supported

**Solutions:**
- Ensure SRS container has FFmpeg: `docker exec srs which ffmpeg`
- Verify camera credentials
- Check camera supports H.264 codec

---

### VPS running out of bandwidth

**Optimize stream quality:**

Update SRS ingest to transcode:
```nginx
engine {
    enabled          on;
    vcodec           libx264;
    vbitrate         1000;
    vfps             15;
    output           rtmp://127.0.0.1:1935/live/court01;
}
```

This reduces bandwidth by lowering bitrate and frame rate.

---

## Security Recommendations

### 1. Change Default Camera Password
Login to camera web interface and change from `SmartKOT&2025` to something more secure.

### 2. Use HTTPS for VPS
Install SSL certificate on VPS to serve HLS over HTTPS.

### 3. Enable VPS Firewall
```bash
# Only allow necessary ports
ufw allow 22/tcp    # SSH
ufw allow 1935/tcp  # RTMP
ufw allow 8080/tcp  # HLS
ufw enable
```

### 4. Restrict Access by IP
Configure SRS to only accept connections from SmartKot Replit IP.

---

## Performance Optimization

### For Multiple Cameras (4+)

**Increase VPS resources:**
- Minimum: 2 CPU cores, 4GB RAM
- Recommended: 4 CPU cores, 8GB RAM

**Optimize SRS settings:**
```nginx
max_connections     2000;
gop_cache           on;
queue_length        10;
```

---

## Summary

You've now set up:
✅ Router port forwarding (Camera → Internet)
✅ VPS SRS pulling and converting RTSP → HLS
✅ SmartKot dashboard displaying live streams

**No Mac relay needed!** The VPS pulls directly from your camera's public IP.

---

## Need Help?

Common commands:
```bash
# Check SRS status
docker ps | grep srs

# View SRS logs
docker logs -f srs

# Restart SRS
docker restart srs

# Test stream from VPS
curl http://localhost:8080/live/court01.m3u8
```

Your camera feed should now be accessible 24/7 through SmartKot!
