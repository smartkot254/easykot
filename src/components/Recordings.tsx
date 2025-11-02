import { useState } from 'react';
import { useStore } from '../lib/store';
import { Download, Share2, Trash2, Play, Search, Filter, Calendar } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { VideoPlayer } from './VideoPlayer';

export function Recordings() {
  const recordings = useStore((state) => state.recordings);
  const deleteRecording = useStore((state) => state.deleteRecording);
  const generateShareLink = useStore((state) => state.generateShareLink);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamera, setSelectedCamera] = useState<string>('all');
  const [selectedRecording, setSelectedRecording] = useState<string | null>(null);

  const cameras = Array.from(new Set(recordings.map((r) => r.cameraName)));

  const filteredRecordings = recordings.filter((recording) => {
    const matchesSearch = recording.cameraName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCamera = selectedCamera === 'all' || recording.cameraName === selectedCamera;
    return matchesSearch && matchesCamera;
  });

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleShare = (recordingId: string) => {
    const shareLink = generateShareLink(recordingId);
    navigator.clipboard.writeText(shareLink);
    alert(`Share link copied to clipboard:\n${shareLink}`);
  };

  const handleDownload = (recording: any) => {
    alert(`Downloading: ${recording.filePath}\nThis would trigger a file download in production.`);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this recording? This action cannot be undone.')) {
      deleteRecording(id);
      if (selectedRecording === id) {
        setSelectedRecording(null);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-gray-900">Recordings</h2>
        <p className="text-gray-500">View, download, and share recorded footage</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recordings..."
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCamera}
              onChange={(e) => setSelectedCamera(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
            >
              <option value="all">All Cameras</option>
              {cameras.map((camera) => (
                <option key={camera} value={camera}>
                  {camera}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Recording List */}
      {selectedRecording ? (
        // Video Player View
        <div className="space-y-4">
          <Button variant="outline" onClick={() => setSelectedRecording(null)}>
            ← Back to List
          </Button>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="aspect-video bg-gray-900">
              {(() => {
                const recording = recordings.find((r) => r.id === selectedRecording);
                if (!recording) return null;
                const backendUrl = import.meta.env.VITE_BACKEND_URL || (import.meta.env.PROD ? '' : 'http://localhost:3001');
                return (
                  <video
                    controls
                    className="w-full h-full"
                    src={`${backendUrl}${recording.filePath}`}
                  >
                    Your browser does not support the video tag.
                  </video>
                );
              })()}
            </div>
            <div className="p-6">
              {(() => {
                const recording = recordings.find((r) => r.id === selectedRecording);
                if (!recording) return null;
                return (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-gray-900">{recording.cameraName}</h3>
                      <p className="text-gray-500">
                        {new Date(recording.startTime).toLocaleString()} - {new Date(recording.endTime).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => handleDownload(recording)}>
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="outline" onClick={() => handleShare(recording.id)}>
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      ) : (
        // Grid View
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRecordings.map((recording) => (
            <div key={recording.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden group">
              <div className="relative">
                <img
                  src={recording.thumbnail}
                  alt={recording.cameraName}
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => setSelectedRecording(recording.id)}
                    className="p-4 bg-white rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <Play className="w-6 h-6 text-gray-900" />
                  </button>
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/75 text-white text-xs rounded">
                  {formatDuration(recording.duration)}
                </div>
              </div>
              <div className="p-4">
                <h4 className="text-gray-900 mb-1">{recording.cameraName}</h4>
                <p className="text-gray-500 text-sm mb-3">
                  {new Date(recording.startTime).toLocaleDateString()} at{' '}
                  {new Date(recording.startTime).toLocaleTimeString()}
                </p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{formatBytes(recording.fileSize)}</span>
                  {recording.shareToken && (
                    <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded text-xs">Shared</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDownload(recording)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleShare(recording.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                    title="Share"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(recording.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredRecordings.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-gray-900 mb-2">No recordings found</h3>
          <p className="text-gray-500">
            {searchQuery || selectedCamera !== 'all'
              ? 'Try adjusting your filters'
              : 'Start recording from the dashboard to see recordings here'}
          </p>
        </div>
      )}
    </div>
  );
}
