import { useState } from 'react';
import { useStore } from '../lib/store';
import { Plus, Trash2, Edit2, Video, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Dialog } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { api } from '../lib/api';
import { toast } from 'sonner';

export function CameraConfig() {
  const cameras = useStore((state) => state.cameras);
  const addCamera = useStore((state) => state.addCamera);
  const deleteCamera = useStore((state) => state.deleteCamera);
  const updateCamera = useStore((state) => state.updateCamera);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [testingCameraIds, setTestingCameraIds] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    name: '',
    rtspUrl: '',
    location: '',
    description: '',
    streamMode: 'vps' as 'local' | 'vps',
    vpsStreamUrl: '',
    vpsPushEndpoint: '',
    resolution: '1920x1080',
    fps: 30,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      rtspUrl: '',
      location: '',
      description: '',
      streamMode: 'vps' as 'local' | 'vps',
      vpsStreamUrl: '',
      vpsPushEndpoint: '',
      resolution: '1920x1080',
      fps: 30,
    });
    setVerificationResult(null);
  };

  const handleVerifyStream = async () => {
    if (!formData.rtspUrl) {
      toast.error('Please enter an RTSP URL first');
      return false;
    }

    setIsVerifying(true);
    setVerificationResult(null);
    
    try {
      const result = await api.verifyCamera(formData.rtspUrl);
      setVerificationResult(result);
      
      if (result.success) {
        toast.success('Camera connection verified!', {
          description: `${result.streamInfo.video.width}x${result.streamInfo.video.height} @ ${result.streamInfo.video.fps} FPS`,
        });
        return true;
      } else {
        toast.error(result.error, {
          description: result.details,
        });
        return false;
      }
    } catch (error) {
      toast.error('Verification failed', {
        description: 'Unable to connect to camera. Check your network and RTSP URL.',
      });
      setVerificationResult({ success: false, error: 'Network error' });
      return false;
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAddCamera = async () => {
    if (!formData.name || !formData.rtspUrl || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (formData.streamMode === 'vps' && !formData.vpsStreamUrl) {
      toast.error('VPS Stream URL is required for VPS mode');
      return;
    }

    await addCamera({
      name: formData.name,
      rtspUrl: formData.rtspUrl,
      location: formData.location,
      description: formData.description,
      streamMode: formData.streamMode,
      vpsStreamUrl: formData.vpsStreamUrl || undefined,
      vpsPushEndpoint: formData.vpsPushEndpoint || undefined,
      resolution: formData.resolution,
      fps: formData.fps,
      status: 'offline',
    });

    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleEditCamera = async () => {
    if (!editingCamera) return;

    await updateCamera(editingCamera.id, {
      name: formData.name,
      rtspUrl: formData.rtspUrl,
      location: formData.location,
      description: formData.description,
      streamMode: formData.streamMode,
      vpsStreamUrl: formData.vpsStreamUrl || undefined,
      vpsPushEndpoint: formData.vpsPushEndpoint || undefined,
      resolution: formData.resolution,
      fps: formData.fps,
    });

    setIsEditDialogOpen(false);
    setEditingCamera(null);
    resetForm();
  };

  const openEditDialog = (camera: any) => {
    setEditingCamera(camera);
    setFormData({
      name: camera.name,
      rtspUrl: camera.rtspUrl,
      location: camera.location,
      description: camera.description || '',
      streamMode: camera.streamMode || 'vps',
      vpsStreamUrl: camera.vpsStreamUrl || '',
      vpsPushEndpoint: camera.vpsPushEndpoint || '',
      resolution: camera.resolution || '1920x1080',
      fps: camera.fps || 30,
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteCamera = async (id: string) => {
    if (confirm('Are you sure you want to delete this camera?')) {
      await deleteCamera(id);
    }
  };

  const handleTestCamera = async (camera: any) => {
    setTestingCameraIds(prev => {
      const next = new Set(prev);
      next.add(camera.id);
      return next;
    });
    
    try {
      const result = await api.verifyCamera(camera.rtspUrl);
      
      if (result.success) {
        toast.success(`${camera.name} - Connection verified!`, {
          description: `${result.streamInfo.video.width}x${result.streamInfo.video.height} @ ${result.streamInfo.video.fps} FPS`,
        });
      } else {
        toast.error(`${camera.name} - ${result.error}`, {
          description: result.details,
        });
      }
    } catch (error) {
      toast.error(`${camera.name} - Verification failed`, {
        description: 'Unable to connect to camera. Check your network and RTSP URL.',
      });
    } finally {
      setTestingCameraIds(prev => {
        const next = new Set(prev);
        next.delete(camera.id);
        return next;
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'offline':
        return <XCircle className="w-5 h-5 text-gray-400" />;
      case 'recording':
        return <div className="w-5 h-5 rounded-full bg-red-600 animate-pulse" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900">Camera Configuration</h2>
          <p className="text-gray-500">Manage your RTSP camera connections</p>
        </div>
        <button
          onClick={() => setIsAddDialogOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Add Camera
        </button>
      </div>

      {/* Camera List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {cameras.length === 0 ? (
          <div className="p-12 text-center">
            <Video className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-gray-900 mb-2">No cameras configured</h3>
            <p className="text-gray-500 mb-4">Add your first camera to start monitoring</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {cameras.map((camera) => (
              <div key={camera.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                      <Video className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-gray-900">{camera.name}</h3>
                        {getStatusIcon(camera.status)}
                        <span className="text-gray-500 text-sm capitalize">{camera.status}</span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p className="text-gray-600">
                          <span className="text-gray-400">Location:</span> {camera.location}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-400">RTSP:</span>{' '}
                          <code className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                            {camera.rtspUrl.replace(/:[^:@]+@/, ':****@')}
                          </code>
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-400">Resolution:</span> {camera.resolution} @ {camera.fps}fps
                        </p>
                        <p className="text-gray-500 text-sm">{camera.description}</p>
                        <p className="text-gray-400 text-xs">
                          Added: {new Date(camera.addedAt).toLocaleDateString()} • Last seen:{' '}
                          {new Date(camera.lastSeen).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTestCamera(camera)}
                      disabled={testingCameraIds.has(camera.id)}
                      className="px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      title="Test camera connection"
                    >
                      {testingCameraIds.has(camera.id) ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Test
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => openEditDialog(camera)}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                      title="Edit camera"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCamera(camera.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete camera"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Camera Dialog */}
      {isAddDialogOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-gray-900">Add New Camera</h3>
              <p className="text-gray-500 text-sm">Connect a new RTSP camera to the system</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <Label htmlFor="name">Camera Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Court 1 - Main View"
                />
              </div>

              <div>
                <Label htmlFor="rtspUrl">RTSP URL *</Label>
                <div className="flex gap-2">
                  <Input
                    id="rtspUrl"
                    value={formData.rtspUrl}
                    onChange={(e) => {
                      setFormData({ ...formData, rtspUrl: e.target.value });
                      setVerificationResult(null);
                    }}
                    placeholder="rtsp://username:password@192.168.1.100:554/stream1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleVerifyStream}
                    disabled={isVerifying || !formData.rtspUrl}
                    className="shrink-0"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      'Test Connection'
                    )}
                  </Button>
                </div>
                <p className="text-gray-500 text-xs mt-1">
                  Format: rtsp://username:password@ip:port/stream
                </p>
                
                {verificationResult && (
                  <div className={`mt-2 p-3 rounded-lg border ${
                    verificationResult.success 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-start gap-2">
                      {verificationResult.success ? (
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                      )}
                      <div className="text-sm flex-1">
                        {verificationResult.success ? (
                          <>
                            <p className="font-medium text-green-900">Connection verified!</p>
                            <p className="text-green-700 mt-1">
                              Video: {verificationResult.streamInfo.video.width}x{verificationResult.streamInfo.video.height} 
                              {' '}{verificationResult.streamInfo.video.codec} 
                              {' '}@ {verificationResult.streamInfo.video.fps}
                            </p>
                            {verificationResult.streamInfo.audio && (
                              <p className="text-green-700">
                                Audio: {verificationResult.streamInfo.audio.codec}
                                {' '}({verificationResult.streamInfo.audio.channels} channels)
                              </p>
                            )}
                          </>
                        ) : (
                          <>
                            <p className="font-medium text-red-900">{verificationResult.error}</p>
                            {verificationResult.details && (
                              <p className="text-red-700 mt-1">{verificationResult.details}</p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Court 1, Clubhouse, Entrance"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Additional details about this camera"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="streamMode">Stream Mode *</Label>
                <select
                  id="streamMode"
                  value={formData.streamMode}
                  onChange={(e) => setFormData({ ...formData, streamMode: e.target.value as 'local' | 'vps' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="vps">VPS Relay (Recommended)</option>
                  <option value="local">Local Processing</option>
                </select>
                <p className="text-gray-500 text-xs mt-1">
                  VPS Relay bypasses ISP port blocking. Camera pushes to cloud VPS, SmartKot pulls from VPS.
                </p>
              </div>

              {formData.streamMode === 'vps' && (
                <>
                  <div>
                    <Label htmlFor="vpsStreamUrl">VPS Stream URL *</Label>
                    <Input
                      id="vpsStreamUrl"
                      value={formData.vpsStreamUrl}
                      onChange={(e) => setFormData({ ...formData, vpsStreamUrl: e.target.value })}
                      placeholder="http://146.190.230.202:8080/live/court01.m3u8"
                    />
                    <p className="text-gray-500 text-xs mt-1">
                      HLS URL where SmartKot will pull the stream (e.g., http://VPS_IP:8080/live/CAMERA_NAME.m3u8)
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="vpsPushEndpoint">VPS Push Endpoint (Optional)</Label>
                    <Input
                      id="vpsPushEndpoint"
                      value={formData.vpsPushEndpoint}
                      onChange={(e) => setFormData({ ...formData, vpsPushEndpoint: e.target.value })}
                      placeholder="rtmp://146.190.230.202:1935/live/court01"
                    />
                    <p className="text-gray-500 text-xs mt-1">
                      RTMP endpoint where camera pushes stream (for documentation purposes)
                    </p>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="resolution">Resolution</Label>
                  <select
                    id="resolution"
                    value={formData.resolution}
                    onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="1920x1080">1920x1080 (1080p)</option>
                    <option value="1280x720">1280x720 (720p)</option>
                    <option value="3840x2160">3840x2160 (4K)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="fps">Frame Rate (FPS)</Label>
                  <Input
                    id="fps"
                    type="number"
                    value={formData.fps}
                    onChange={(e) => setFormData({ ...formData, fps: parseInt(e.target.value) || 30 })}
                    min="1"
                    max="60"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAddCamera} disabled={isVerifying}>
                {isVerifying ? 'Verifying Stream...' : 'Add Camera'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Camera Dialog */}
      {isEditDialogOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-gray-900">Edit Camera</h3>
              <p className="text-gray-500 text-sm">Update camera configuration</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <Label htmlFor="edit-name">Camera Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-rtspUrl">RTSP URL *</Label>
                <Input
                  id="edit-rtspUrl"
                  value={formData.rtspUrl}
                  onChange={(e) => setFormData({ ...formData, rtspUrl: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-location">Location *</Label>
                <Input
                  id="edit-location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="edit-streamMode">Stream Mode *</Label>
                <select
                  id="edit-streamMode"
                  value={formData.streamMode}
                  onChange={(e) => setFormData({ ...formData, streamMode: e.target.value as 'local' | 'vps' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="vps">VPS Relay (Recommended)</option>
                  <option value="local">Local Processing</option>
                </select>
                <p className="text-gray-500 text-xs mt-1">
                  VPS Relay bypasses ISP port blocking. Camera pushes to cloud VPS, SmartKot pulls from VPS.
                </p>
              </div>

              {formData.streamMode === 'vps' && (
                <>
                  <div>
                    <Label htmlFor="edit-vpsStreamUrl">VPS Stream URL *</Label>
                    <Input
                      id="edit-vpsStreamUrl"
                      value={formData.vpsStreamUrl}
                      onChange={(e) => setFormData({ ...formData, vpsStreamUrl: e.target.value })}
                      placeholder="http://146.190.230.202:8080/live/court01.m3u8"
                    />
                    <p className="text-gray-500 text-xs mt-1">
                      HLS URL where SmartKot will pull the stream (e.g., http://VPS_IP:8080/live/CAMERA_NAME.m3u8)
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-vpsPushEndpoint">VPS Push Endpoint (Optional)</Label>
                    <Input
                      id="edit-vpsPushEndpoint"
                      value={formData.vpsPushEndpoint}
                      onChange={(e) => setFormData({ ...formData, vpsPushEndpoint: e.target.value })}
                      placeholder="rtmp://146.190.230.202:1935/live/court01"
                    />
                    <p className="text-gray-500 text-xs mt-1">
                      RTMP endpoint where camera pushes stream (for documentation purposes)
                    </p>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-resolution">Resolution</Label>
                  <select
                    id="edit-resolution"
                    value={formData.resolution}
                    onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="1920x1080">1920x1080 (1080p)</option>
                    <option value="1280x720">1280x720 (720p)</option>
                    <option value="3840x2160">3840x2160 (4K)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="edit-fps">Frame Rate (FPS)</Label>
                  <Input
                    id="edit-fps"
                    type="number"
                    value={formData.fps}
                    onChange={(e) => setFormData({ ...formData, fps: parseInt(e.target.value) })}
                    min="1"
                    max="60"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditingCamera(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleEditCamera}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
