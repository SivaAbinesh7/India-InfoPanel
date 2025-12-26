import { useState } from "react";
import { Cloud, MapPin, Settings as SettingsIcon, Bell, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Settings() {
  const [theme, setTheme] = useState("dark");
  const [notifications, setNotifications] = useState(true);
  const [defaultCity, setDefaultCity] = useState("New Delhi");
  const [refreshInterval, setRefreshInterval] = useState("10");

  return (
    <div className="min-h-screen bg-slate-950 text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 backdrop-blur-sm">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3">
            <SettingsIcon className="h-6 w-6 text-blue-400" />
            <h1 className="text-2xl font-bold">Settings</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1">
        <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
          {/* Theme Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              {theme === "dark" ? (
                <Moon className="h-5 w-5 text-blue-400" />
              ) : (
                <Sun className="h-5 w-5 text-yellow-400" />
              )}
              <h2 className="text-lg font-bold">Appearance</h2>
            </div>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={theme === "dark"}
                  onChange={(e) => setTheme(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-slate-200">Dark Theme</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={theme === "light"}
                  onChange={(e) => setTheme(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-slate-200">Light Theme</span>
              </label>
            </div>
          </div>

          {/* Location Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="h-5 w-5 text-blue-400" />
              <h2 className="text-lg font-bold">Default City</h2>
            </div>
            
            <div>
              <label className="text-sm text-slate-400 mb-2 block">Select your default city</label>
              <select
                value={defaultCity}
                onChange={(e) => setDefaultCity(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option>New Delhi</option>
                <option>Mumbai</option>
                <option>Bengaluru</option>
                <option>Chennai</option>
                <option>Kolkata</option>
                <option>Hyderabad</option>
                <option>Pune</option>
              </select>
              <p className="text-xs text-slate-500 mt-2">This city will be shown when you open the dashboard</p>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="h-5 w-5 text-blue-400" />
              <h2 className="text-lg font-bold">Notifications</h2>
            </div>
            
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors">
              <span className="text-slate-200">Enable Emergency Alerts</span>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="w-5 h-5 rounded"
              />
            </label>
            <p className="text-sm text-slate-400">Get notified about weather warnings and emergency alerts for your selected city</p>
          </div>

          {/* Refresh Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Cloud className="h-5 w-5 text-blue-400" />
              <h2 className="text-lg font-bold">Data Refresh</h2>
            </div>
            
            <div>
              <label className="text-sm text-slate-400 mb-2 block">Refresh interval (minutes)</label>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="5">Every 5 minutes</option>
                <option value="10">Every 10 minutes</option>
                <option value="30">Every 30 minutes</option>
                <option value="60">Every hour</option>
              </select>
              <p className="text-xs text-slate-500 mt-2">How often weather and news data should be updated</p>
            </div>
          </div>

          {/* About Section */}
          <div className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl p-6 space-y-2">
            <h3 className="font-bold text-blue-300">Indian Horizon</h3>
            <p className="text-sm text-slate-400">Weather & News Dashboard for Indian Cities</p>
            <p className="text-xs text-slate-500 mt-4">Version 1.0.0</p>
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-3">
            <Button variant="outline">Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">Save Changes</Button>
          </div>
        </div>
      </main>
    </div>
  );
}
