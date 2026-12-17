import { useState, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useTasks } from '@/context/TaskContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { motion } from 'framer-motion';
import {
  User, Moon, Sun, Bell, Download, Upload, Trash2, Info,
  Shield, Palette, Globe, ChevronRight, Camera, LogOut, Check,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { exportTasks, importTasks, clearAllTasks } = useTasks();
  const { user, updateProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saved, setSaved] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    weekly: false,
    mentions: true,
  });
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Please choose an image smaller than 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatar(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    updateProfile({ name: profileName.trim(), email: profileEmail.trim(), avatar });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const data = exportTasks();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (Array.isArray(data)) {
            importTasks(data);
            alert('Tasks imported successfully!');
          }
        } catch {
          alert('Invalid file format.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleReset = () => {
    clearAllTasks();
    setShowResetConfirm(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'theme', label: 'Theme', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data', icon: Shield },
    { id: 'about', label: 'About', icon: Info },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Manage your account and preferences
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <Card padding="sm" className="lg:w-56 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    activeTab === tab.id
                      ? 'bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                  )}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  {activeTab === tab.id && (
                    <ChevronRight size={14} className="ml-auto text-primary-400" />
                  )}
                </button>
              );
            })}
          </nav>
        </Card>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {/* Profile */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profile Settings</h2>
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative group">
                    <Avatar name={profileName || 'User'} avatar={avatar} size="xl" />
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute inset-0 rounded-xl bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Camera size={20} className="text-white" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                    <Button variant="outline" size="sm" onClick={() => avatarInputRef.current?.click()}>
                      Change Avatar
                    </Button>
                    {avatar && (
                      <button
                        onClick={() => setAvatar('')}
                        className="block text-xs text-red-500 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
                <div className="space-y-4 max-w-md">
                  <Input
                    label="Full Name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    icon={<User size={16} />}
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    icon={<Globe size={16} />}
                  />
                  <div className="flex items-center gap-3">
                    <Button onClick={handleSaveProfile} icon={saved ? <Check size={16} /> : undefined}>
                      {saved ? 'Saved!' : 'Save Changes'}
                    </Button>
                    <Button variant="ghost" onClick={logout} icon={<LogOut size={16} />}>
                      Sign Out
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Theme */}
          {activeTab === 'theme' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Appearance</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                    <div className="flex items-center gap-3">
                      {theme === 'dark' ? <Moon size={20} className="text-primary-600" /> : <Sun size={20} className="text-amber-500" />}
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Dark Mode</p>
                        <p className="text-xs text-gray-400">Toggle between light and dark themes</p>
                      </div>
                    </div>
                    <button
                      onClick={toggleTheme}
                      className={cn(
                        'relative w-12 h-6 rounded-full transition-colors',
                        theme === 'dark' ? 'bg-primary-600' : 'bg-gray-300'
                      )}
                    >
                      <div className={cn(
                        'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform',
                        theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5'
                      )} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400">Theme preference is saved locally.</p>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notification Preferences</h2>
                <div className="space-y-3">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Receive email updates about your tasks' },
                    { key: 'push', label: 'Push Notifications', desc: 'Get push notifications in your browser' },
                    { key: 'weekly', label: 'Weekly Report', desc: 'Receive a weekly productivity summary' },
                    { key: 'mentions', label: 'Mentions', desc: 'Get notified when you are mentioned' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                        <p className="text-xs text-gray-400">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                        className={cn(
                          'relative w-10 h-5 rounded-full transition-colors',
                          notifications[item.key as keyof typeof notifications] ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
                        )}
                      >
                        <div className={cn(
                          'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform',
                          notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-0.5'
                        )} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {/* Data */}
          {activeTab === 'data' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Management</h2>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Download size={20} className="text-primary-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Export Data</p>
                          <p className="text-xs text-gray-400">Download all your tasks as JSON</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleExport}>
                        Export
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Upload size={20} className="text-blue-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Import Data</p>
                          <p className="text-xs text-gray-400">Import tasks from a JSON file</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleImport}>
                        Import
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Trash2 size={20} className="text-red-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Reset All Data</p>
                          <p className="text-xs text-gray-400">Permanently delete all tasks and activity</p>
                        </div>
                      </div>
                      {showResetConfirm ? (
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setShowResetConfirm(false)}>Cancel</Button>
                          <Button variant="danger" size="sm" onClick={handleReset}>Confirm Reset</Button>
                        </div>
                      ) : (
                        <Button variant="danger" size="sm" onClick={() => setShowResetConfirm(true)}>
                          Reset
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* About */}
          {activeTab === 'about' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">About AI Todo Pro</h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-950/30 dark:to-accent-950/30">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center shadow-lg">
                      <Info size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white">AI Todo Pro v1.0</h3>
                      <p className="text-sm text-gray-500">Premium AI-Powered Productivity Suite</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                    <p>
                      AI Todo Pro is a modern productivity application designed to help you manage tasks,
                      track goals, and boost productivity with the power of AI.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                        <p className="font-medium text-gray-900 dark:text-white">React 19</p>
                        <p className="text-xs">Frontend Framework</p>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                        <p className="font-medium text-gray-900 dark:text-white">Vite</p>
                        <p className="text-xs">Build Tool</p>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                        <p className="font-medium text-gray-900 dark:text-white">Tailwind CSS</p>
                        <p className="text-xs">Styling</p>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                        <p className="font-medium text-gray-900 dark:text-white">Framer Motion</p>
                        <p className="text-xs">Animations</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      Built with ❤️ using modern web technologies. Data is stored locally in your browser.
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
