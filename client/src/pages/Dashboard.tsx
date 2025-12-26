import { useState } from "react";
import { CitySearch } from "@/components/CitySearch";
import { WeatherCard } from "@/components/WeatherCard";
import { NewsFeed } from "@/components/NewsFeed";
import { EmergencyAlerts } from "@/components/EmergencyAlerts";
import { LiveDetection } from "@/components/LiveDetection";
import { Menu, Settings, MapPin, AlertCircle, Newspaper, Cloud, Zap } from "lucide-react";

export default function Dashboard() {
  const [selectedCity, setSelectedCity] = useState<string>("New Delhi");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState<"dashboard" | "news" | "alerts" | "live" | "settings">("dashboard");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-foreground flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-20" : "w-0"} transition-all duration-300 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col items-center py-8 gap-6 fixed h-screen z-40 overflow-hidden shadow-lg`}>
        {sidebarOpen && (
          <>
            {/* Dashboard Logo */}
            <button
              onClick={() => setActivePage("dashboard")}
              className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all cursor-pointer flex-shrink-0 ${
                activePage === "dashboard"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
              }`}
              type="button"
              title="Dashboard"
            >
              <Cloud className="h-6 w-6" />
            </button>
            
            {/* Navigation */}
            <nav className="space-y-4 flex-1">
              <button
                onClick={() => setActivePage("dashboard")}
                className={`w-12 h-12 rounded-xl transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                  activePage === "dashboard"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                }`}
                type="button"
                title="Weather"
              >
                <Cloud className="h-5 w-5" />
              </button>

              <button
                onClick={() => setActivePage("news")}
                className={`w-12 h-12 rounded-xl transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                  activePage === "news"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                }`}
                type="button"
                title="News"
              >
                <Newspaper className="h-5 w-5" />
              </button>

              <button
                onClick={() => setActivePage("alerts")}
                className={`w-12 h-12 rounded-xl transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                  activePage === "alerts"
                    ? "bg-red-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                }`}
                type="button"
                title="Alerts"
              >
                <AlertCircle className="h-5 w-5" />
              </button>

              <button
                onClick={() => setActivePage("live")}
                className={`w-12 h-12 rounded-xl transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                  activePage === "live"
                    ? "bg-orange-600 text-white animate-pulse"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                }`}
                type="button"
                title="Live Detection"
              >
                <Zap className="h-5 w-5" />
              </button>
            </nav>

            {/* Settings Button */}
            <button 
              onClick={() => setActivePage("settings")}
              className={`w-12 h-12 rounded-xl transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                activePage === "settings"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
              }`}
              type="button"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
          </>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 transition-all duration-300" style={{ marginLeft: sidebarOpen ? "5rem" : "0" }}>
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-sm">
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                type="button"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">My Dashboard</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Weather & News for Indian Cities</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-blue-100 dark:bg-blue-500/20 border border-blue-300 dark:border-blue-500/30">
              <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-900 dark:text-blue-300">India</span>
            </div>
          </div>

          <div className="px-6 pb-4">
            <CitySearch onCitySelect={setSelectedCity} currentCity={selectedCity} />
          </div>
        </header>

        {/* Content Area */}
        <main className="overflow-auto">
          {/* Dashboard Page */}
          {(activePage === "dashboard") && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Weather Section */}
                <div className="lg:col-span-4 space-y-4">
                  <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                    <Cloud className="h-5 w-5 text-blue-400" />
                    Weather
                  </h2>
                  <WeatherCard city={selectedCity} />
                </div>

                {/* News & Alerts Tabs */}
                <div className="lg:col-span-8">
                  <div className="flex gap-2 mb-4 border-b border-slate-300 dark:border-slate-800">
                    <button
                      onClick={() => setActivePage("news")}
                      type="button"
                      className="flex items-center gap-2 px-4 py-3 font-semibold border-b-2 transition-colors text-blue-600 dark:text-blue-400 border-blue-500"
                    >
                      <Newspaper className="h-4 w-4" />
                      News
                    </button>
                    <button
                      onClick={() => setActivePage("alerts")}
                      type="button"
                      className="flex items-center gap-2 px-4 py-3 font-semibold border-b-2 transition-colors text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200"
                    >
                      <AlertCircle className="h-4 w-4" />
                      Emergency Alerts
                    </button>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-200">Latest News</h3>
                    <NewsFeed city={selectedCity} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* News Page */}
          {activePage === "news" && (
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <Newspaper className="h-6 w-6 text-blue-400" />
                  News & Updates for {selectedCity}
                </h2>
                <NewsFeed city={selectedCity} />
              </div>
            </div>
          )}

          {/* Alerts Page */}
          {activePage === "alerts" && (
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <AlertCircle className="h-6 w-6 text-red-400" />
                  Emergency Alerts for {selectedCity}
                </h2>
                <EmergencyAlerts city={selectedCity} />
              </div>
            </div>
          )}

          {/* Live Detection Page */}
          {activePage === "live" && (
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                  <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                    <Zap className="h-6 w-6 text-orange-500" />
                    Live Threat Detection for {selectedCity}
                  </h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-semibold">Real-time AI-powered threat detection and analysis</p>
                <LiveDetection city={selectedCity} />
              </div>
            </div>
          )}

          {/* Settings Page */}
          {activePage === "settings" && (
            <div className="p-6 space-y-6">
              <div className="max-w-2xl mx-auto space-y-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <Settings className="h-6 w-6 text-blue-400" />
                  Settings
                </h2>

                {/* Theme Settings */}
                <div className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Appearance</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                      <input
                        type="radio"
                        name="theme"
                        value="dark"
                        defaultChecked
                        onChange={() => {
                          document.documentElement.classList.add("dark");
                          document.documentElement.classList.remove("light");
                          localStorage.setItem("theme", "dark");
                        }}
                        className="w-4 h-4 cursor-pointer"
                      />
                      <span className="text-slate-900 dark:text-slate-200 font-medium">Dark Theme</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                      <input
                        type="radio"
                        name="theme"
                        value="light"
                        onChange={() => {
                          document.documentElement.classList.remove("dark");
                          document.documentElement.classList.add("light");
                          localStorage.setItem("theme", "light");
                        }}
                        className="w-4 h-4 cursor-pointer"
                      />
                      <span className="text-slate-900 dark:text-slate-200 font-medium">Light Theme</span>
                    </label>
                  </div>
                </div>

                {/* Location Settings */}
                <div className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Default City</h3>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 text-slate-900 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
                  >
                    <option>New Delhi</option>
                    <option>Mumbai</option>
                    <option>Bengaluru</option>
                    <option>Chennai</option>
                    <option>Kolkata</option>
                    <option>Hyderabad</option>
                    <option>Pune</option>
                  </select>
                  <p className="text-xs text-slate-600 dark:text-slate-500 mt-2">This city will be shown when you open the dashboard</p>
                </div>

                {/* Notifications */}
                <div className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Notifications</h3>
                  <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                    <span className="text-slate-900 dark:text-slate-200 font-medium">Enable Live Detection Alerts</span>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-5 h-5 rounded cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                    <span className="text-slate-900 dark:text-slate-200 font-medium">Enable Emergency Alerts</span>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-5 h-5 rounded cursor-pointer"
                    />
                  </label>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Get notified about critical weather and emergency situations</p>
                </div>

                {/* About Section */}
                <div className="bg-gradient-to-r from-blue-100 to-blue-50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-300 dark:border-blue-700 rounded-xl p-6 space-y-2">
                  <h3 className="font-bold text-blue-900 dark:text-blue-300">Indian Horizon</h3>
                  <p className="text-sm text-blue-800 dark:text-blue-200">Weather & News Dashboard with AI-Powered Live Detection</p>
                  <p className="text-xs text-blue-700 dark:text-blue-400 mt-4">Version 2.0.0 - With Live Threat Detection</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
