import { useState } from 'react';
import { Server, HardDrive, Bell, Shield, Database, Zap } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Switch } from './ui/switch';

export function Settings() {
  const [settings, setSettings] = useState({
    // Storage Settings
    storagePath: '/recordings',
    maxStorageGB: 500,
    autoDeleteDays: 30,
    enableCompression: true,

    // Recording Settings
    defaultRecordingQuality: 'high',
    defaultFPS: 30,
    enableAutoRecording: false,

    // Streaming Settings
    streamProtocol: 'hls',
    hlsSegmentDuration: 2,
    enableLowLatency: true,

    // Notification Settings
    enableEmailNotifs: false,
    emailAddress: '',
    notifyOnCameraOffline: true,
    notifyOnStorageFull: true,

    // System Settings
    ffmpegPath: '/usr/bin/ffmpeg',
    maxConcurrentStreams: 10,
    enableLogging: true,
  });

  const handleSave = () => {
    // In production, this would save to backend/config
    alert('Settings saved successfully!');
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-gray-900">System Settings</h2>
        <p className="text-gray-500">Configure SmartKot video system</p>
      </div>

      {/* Storage Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <HardDrive className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-gray-900">Storage Settings</h3>
            <p className="text-gray-500 text-sm">Configure video storage and retention</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="storagePath">Storage Path</Label>
            <Input
              id="storagePath"
              value={settings.storagePath}
              onChange={(e) => setSettings({ ...settings, storagePath: e.target.value })}
            />
            <p className="text-gray-500 text-xs mt-1">Local directory for recorded videos</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="maxStorage">Max Storage (GB)</Label>
              <Input
                id="maxStorage"
                type="number"
                value={settings.maxStorageGB}
                onChange={(e) => setSettings({ ...settings, maxStorageGB: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="autoDelete">Auto-delete After (Days)</Label>
              <Input
                id="autoDelete"
                type="number"
                value={settings.autoDeleteDays}
                onChange={(e) => setSettings({ ...settings, autoDeleteDays: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Enable Video Compression</p>
              <p className="text-gray-500 text-sm">Reduce file sizes (may affect quality)</p>
            </div>
            <Switch
              checked={settings.enableCompression}
              onCheckedChange={(checked) => setSettings({ ...settings, enableCompression: checked })}
            />
          </div>
        </div>
      </div>

      {/* Recording Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <Database className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-gray-900">Recording Settings</h3>
            <p className="text-gray-500 text-sm">Default recording parameters</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quality">Default Quality</Label>
              <select
                id="quality"
                value={settings.defaultRecordingQuality}
                onChange={(e) => setSettings({ ...settings, defaultRecordingQuality: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="high">High (Original)</option>
                <option value="medium">Medium (Compressed)</option>
                <option value="low">Low (Highly Compressed)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="fps">Default FPS</Label>
              <Input
                id="fps"
                type="number"
                value={settings.defaultFPS}
                onChange={(e) => setSettings({ ...settings, defaultFPS: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Auto-start Recording</p>
              <p className="text-gray-500 text-sm">Automatically record all cameras when online</p>
            </div>
            <Switch
              checked={settings.enableAutoRecording}
              onCheckedChange={(checked) => setSettings({ ...settings, enableAutoRecording: checked })}
            />
          </div>
        </div>
      </div>

      {/* Streaming Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-gray-900">Streaming Settings</h3>
            <p className="text-gray-500 text-sm">Configure live stream parameters</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="protocol">Stream Protocol</Label>
              <select
                id="protocol"
                value={settings.streamProtocol}
                onChange={(e) => setSettings({ ...settings, streamProtocol: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="hls">HLS (HTTP Live Streaming)</option>
                <option value="webrtc">WebRTC (Ultra Low Latency)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="segmentDuration">HLS Segment Duration (s)</Label>
              <Input
                id="segmentDuration"
                type="number"
                value={settings.hlsSegmentDuration}
                onChange={(e) => setSettings({ ...settings, hlsSegmentDuration: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Enable Low Latency Mode</p>
              <p className="text-gray-500 text-sm">Optimize for minimal delay (uses more bandwidth)</p>
            </div>
            <Switch
              checked={settings.enableLowLatency}
              onCheckedChange={(checked) => setSettings({ ...settings, enableLowLatency: checked })}
            />
          </div>

          <div>
            <Label htmlFor="maxStreams">Max Concurrent Streams</Label>
            <Input
              id="maxStreams"
              type="number"
              value={settings.maxConcurrentStreams}
              onChange={(e) => setSettings({ ...settings, maxConcurrentStreams: parseInt(e.target.value) })}
            />
            <p className="text-gray-500 text-xs mt-1">Maximum number of simultaneous live streams</p>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Bell className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-gray-900">Notifications</h3>
            <p className="text-gray-500 text-sm">Configure system alerts</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Enable Email Notifications</p>
              <p className="text-gray-500 text-sm">Receive alerts via email</p>
            </div>
            <Switch
              checked={settings.enableEmailNotifs}
              onCheckedChange={(checked) => setSettings({ ...settings, enableEmailNotifs: checked })}
            />
          </div>

          {settings.enableEmailNotifs && (
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={settings.emailAddress}
                onChange={(e) => setSettings({ ...settings, emailAddress: e.target.value })}
                placeholder="admin@example.com"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Camera Offline Alerts</p>
              <p className="text-gray-500 text-sm">Notify when a camera goes offline</p>
            </div>
            <Switch
              checked={settings.notifyOnCameraOffline}
              onCheckedChange={(checked) => setSettings({ ...settings, notifyOnCameraOffline: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Storage Full Alerts</p>
              <p className="text-gray-500 text-sm">Notify when storage reaches capacity</p>
            </div>
            <Switch
              checked={settings.notifyOnStorageFull}
              onCheckedChange={(checked) => setSettings({ ...settings, notifyOnStorageFull: checked })}
            />
          </div>
        </div>
      </div>

      {/* System Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Server className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="text-gray-900">System Settings</h3>
            <p className="text-gray-500 text-sm">Advanced system configuration</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="ffmpegPath">FFmpeg Binary Path</Label>
            <Input
              id="ffmpegPath"
              value={settings.ffmpegPath}
              onChange={(e) => setSettings({ ...settings, ffmpegPath: e.target.value })}
            />
            <p className="text-gray-500 text-xs mt-1">Path to FFmpeg executable</p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900">Enable System Logging</p>
              <p className="text-gray-500 text-sm">Log all system events for debugging</p>
            </div>
            <Switch
              checked={settings.enableLogging}
              onCheckedChange={(checked) => setSettings({ ...settings, enableLogging: checked })}
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline">Reset to Defaults</Button>
        <Button onClick={handleSave}>Save Settings</Button>
      </div>
    </div>
  );
}
