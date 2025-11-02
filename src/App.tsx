import { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { CameraConfig } from './components/CameraConfig';
import { Recordings } from './components/Recordings';
import { Settings } from './components/Settings';
import { Video, Settings as SettingsIcon, Database, LayoutDashboard, LogOut } from 'lucide-react';
import { Toaster } from 'sonner';
import { useStore } from './lib/store';
import { api } from './lib/api';
import { toast } from 'sonner';

interface AppProps {
  onLogout: () => void;
}

export default function App({ onLogout }: AppProps) {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'cameras' | 'recordings' | 'settings'>('dashboard');
  const loadCameras = useStore((state) => state.loadCameras);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    loadCameras();
    const email = localStorage.getItem('user_email') || '';
    setUserEmail(email);
  }, [loadCameras]);

  const handleLogout = async () => {
    try {
      await api.logout();
      toast.success('Logged out successfully');
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">SmartKot</h1>
                <p className="text-gray-500 text-sm">Video Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-gray-500">Logged in as</div>
                <div className="text-sm font-medium text-gray-900">{userEmail}</div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200">
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'dashboard'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setCurrentPage('cameras')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'cameras'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Video className="w-5 h-5" />
              <span>Cameras</span>
            </button>
            <button
              onClick={() => setCurrentPage('recordings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'recordings'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Database className="w-5 h-5" />
              <span>Recordings</span>
            </button>
            <button
              onClick={() => setCurrentPage('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'settings'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <SettingsIcon className="w-5 h-5" />
              <span>Settings</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {currentPage === 'dashboard' && <Dashboard onNavigate={setCurrentPage} />}
          {currentPage === 'cameras' && <CameraConfig />}
          {currentPage === 'recordings' && <Recordings />}
          {currentPage === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  );
}
