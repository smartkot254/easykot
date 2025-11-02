import { create } from 'zustand';
import { api } from './api';
import { toast } from 'sonner';

export type Camera = {
  id: string;
  name: string;
  rtspUrl: string;
  location: string;
  description?: string;
  streamMode: 'local' | 'vps';
  vpsStreamUrl?: string;
  vpsPushEndpoint?: string;
  status: 'online' | 'offline' | 'recording';
  isRecording: boolean;
  addedAt: string;
  lastSeen: string;
  resolution?: string;
  fps?: number;
  streamUrl?: string;
  isStreaming?: boolean;
  isLoadingStream?: boolean;
  isLoadingRecording?: boolean;
};

export type Recording = {
  id: string;
  cameraId: string;
  cameraName: string;
  startTime: string;
  endTime: string;
  duration: number; // seconds
  fileSize: number; // bytes
  filePath: string;
  thumbnail: string;
  shareToken?: string;
};

type Store = {
  cameras: Camera[];
  recordings: Recording[];
  loadCameras: () => Promise<void>;
  addCamera: (camera: Omit<Camera, 'id' | 'addedAt' | 'lastSeen' | 'streamUrl' | 'isStreaming' | 'isRecording' | 'isLoadingStream' | 'isLoadingRecording'>) => Promise<void>;
  updateCamera: (id: string, updates: Partial<Camera>) => Promise<void>;
  deleteCamera: (id: string) => Promise<void>;
  startStream: (cameraId: string) => Promise<void>;
  stopStream: (cameraId: string) => Promise<void>;
  startRecording: (cameraId: string) => Promise<void>;
  stopRecording: (cameraId: string) => Promise<void>;
  addRecording: (recording: Omit<Recording, 'id'>) => void;
  deleteRecording: (id: string) => void;
  generateShareLink: (recordingId: string) => string;
  loadRecordings: () => Promise<void>;
};

export const useStore = create<Store>((set) => ({
  cameras: [],
  recordings: [],
  
  loadCameras: async () => {
    try {
      const result = await api.getCameras();
      if (result.success && result.cameras) {
        set({ cameras: result.cameras });
        console.log(`Loaded ${result.cameras.length} cameras from backend`);
      } else {
        console.error('Failed to load cameras - API returned unsuccessful response:', result);
      }
    } catch (error) {
      console.error('Failed to load cameras - fetch error:', error);
      toast.error('Failed to load cameras');
    }
  },
  
  addCamera: async (camera) => {
    try {
      const result = await api.createCamera(camera);
      if (result.success && result.camera) {
        set((state) => ({
          cameras: [...state.cameras, result.camera],
        }));
        toast.success('Camera added successfully!');
      } else {
        toast.error(result.error || 'Failed to add camera');
      }
    } catch (error: any) {
      console.error('Failed to add camera:', error);
      toast.error(error.message || 'Failed to add camera');
    }
  },
  
  updateCamera: async (id, updates) => {
    try {
      const result = await api.updateCamera(id, updates);
      if (result.success && result.camera) {
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === id ? result.camera : cam
          ),
        }));
        toast.success('Camera updated successfully!');
      } else {
        toast.error(result.error || 'Failed to update camera');
      }
    } catch (error: any) {
      console.error('Failed to update camera:', error);
      toast.error(error.message || 'Failed to update camera');
    }
  },
  
  deleteCamera: async (id) => {
    try {
      const result = await api.deleteCamera(id);
      if (result.success) {
        set((state) => ({
          cameras: state.cameras.filter((cam) => cam.id !== id),
        }));
        toast.success('Camera deleted successfully!');
      } else {
        toast.error(result.error || 'Failed to delete camera');
      }
    } catch (error: any) {
      console.error('Failed to delete camera:', error);
      toast.error(error.message || 'Failed to delete camera');
    }
  },
  
  startStream: async (cameraId) => {
    set((state) => ({
      cameras: state.cameras.map((cam) =>
        cam.id === cameraId ? { ...cam, isLoadingStream: true } : cam
      ),
    }));

    try {
      const result = await api.startStream(cameraId);
      if (result.success) {
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === cameraId
              ? { ...cam, streamUrl: result.streamUrl, isStreaming: true, status: 'online' as const, isLoadingStream: false }
              : cam
          ),
        }));
        toast.success('Stream started successfully');
      } else {
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === cameraId ? { ...cam, isLoadingStream: false } : cam
          ),
        }));
        toast.error(result.error || 'Failed to start stream');
      }
    } catch (error: any) {
      set((state) => ({
        cameras: state.cameras.map((cam) =>
          cam.id === cameraId ? { ...cam, isLoadingStream: false } : cam
        ),
      }));
      console.error('Failed to start stream:', error);
      toast.error(error.message || 'Failed to start stream. Check console for details.');
    }
  },
  
  stopStream: async (cameraId) => {
    set((state) => ({
      cameras: state.cameras.map((cam) =>
        cam.id === cameraId ? { ...cam, isLoadingStream: true } : cam
      ),
    }));

    try {
      await api.stopStream(cameraId);
      set((state) => ({
        cameras: state.cameras.map((cam) =>
          cam.id === cameraId
            ? { ...cam, streamUrl: undefined, isStreaming: false, isLoadingStream: false }
            : cam
        ),
      }));
      toast.success('Stream stopped');
    } catch (error: any) {
      set((state) => ({
        cameras: state.cameras.map((cam) =>
          cam.id === cameraId ? { ...cam, isLoadingStream: false } : cam
        ),
      }));
      console.error('Failed to stop stream:', error);
      toast.error(error.message || 'Failed to stop stream');
    }
  },
  
  startRecording: async (cameraId) => {
    const camera = useStore.getState().cameras.find(cam => cam.id === cameraId);
    if (!camera) {
      toast.error('Camera not found');
      return;
    }
    
    set((state) => ({
      cameras: state.cameras.map((cam) =>
        cam.id === cameraId ? { ...cam, isLoadingRecording: true } : cam
      ),
    }));

    try {
      const result = await api.startRecording(cameraId, camera.rtspUrl, camera.name);
      if (result.success) {
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === cameraId
              ? { ...cam, isRecording: true, status: 'recording' as const, isLoadingRecording: false }
              : cam
          ),
        }));
        toast.success('Recording started');
      } else {
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === cameraId ? { ...cam, isLoadingRecording: false } : cam
          ),
        }));
        toast.error(result.error || 'Failed to start recording');
      }
    } catch (error: any) {
      set((state) => ({
        cameras: state.cameras.map((cam) =>
          cam.id === cameraId ? { ...cam, isLoadingRecording: false } : cam
        ),
      }));
      console.error('Failed to start recording:', error);
      toast.error(error.message || 'Failed to start recording');
    }
  },
  
  stopRecording: async (cameraId) => {
    set((state) => ({
      cameras: state.cameras.map((cam) =>
        cam.id === cameraId ? { ...cam, isLoadingRecording: true } : cam
      ),
    }));

    try {
      const result = await api.stopRecording(cameraId);
      if (result.success && result.recording) {
        const newRecording: Recording = {
          id: `rec-${Date.now()}`,
          cameraId: result.recording.cameraId,
          cameraName: result.recording.cameraName,
          startTime: result.recording.startTime,
          endTime: result.recording.endTime,
          duration: result.recording.duration,
          fileSize: result.recording.fileSize,
          filePath: result.recording.filePath,
          thumbnail: '',
        };
        
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === cameraId
              ? { ...cam, isRecording: false, status: 'online' as const, isLoadingRecording: false }
              : cam
          ),
          recordings: [newRecording, ...state.recordings],
        }));
        toast.success('Recording stopped and saved');
      } else {
        set((state) => ({
          cameras: state.cameras.map((cam) =>
            cam.id === cameraId ? { ...cam, isLoadingRecording: false } : cam
          ),
        }));
        toast.error(result.error || 'Failed to stop recording');
      }
    } catch (error: any) {
      set((state) => ({
        cameras: state.cameras.map((cam) =>
          cam.id === cameraId ? { ...cam, isLoadingRecording: false } : cam
        ),
      }));
      console.error('Failed to stop recording:', error);
      toast.error(error.message || 'Failed to stop recording');
    }
  },
  
  loadRecordings: async () => {
    try {
      const result = await api.getRecordings();
      if (result.recordings) {
        set({
          recordings: result.recordings.map((rec: any) => ({
            id: `rec-${Date.now()}-${Math.random()}`,
            cameraId: '',
            cameraName: rec.filename,
            startTime: rec.createdAt,
            endTime: rec.createdAt,
            duration: 0,
            fileSize: rec.fileSize,
            filePath: rec.filePath,
            thumbnail: '',
          })),
        });
      }
    } catch (error) {
      console.error('Failed to load recordings:', error);
    }
  },
  
  addRecording: (recording) =>
    set((state) => ({
      recordings: [
        { ...recording, id: `rec-${Date.now()}` },
        ...state.recordings,
      ],
    })),
  
  deleteRecording: (id) =>
    set((state) => ({
      recordings: state.recordings.filter((rec) => rec.id !== id),
    })),
  
  generateShareLink: (recordingId) => {
    const token = Math.random().toString(36).substring(2, 15);
    set((state) => ({
      recordings: state.recordings.map((rec) =>
        rec.id === recordingId ? { ...rec, shareToken: token } : rec
      ),
    }));
    return `${window.location.origin}/share/${token}`;
  },
}));
