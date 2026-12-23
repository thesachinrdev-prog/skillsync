import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Briefcase,
  ClipboardCheck,
  GitBranch,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  SlidersHorizontal,
  Sun,
  Target,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { api, type WorkspacePayload } from '../../lib/api.ts';
import { SafeAvatar, SkeletonBlock, SkillMarkLogo } from '../Primitives.tsx';
import { useTheme, useToast } from '../Providers.tsx';
import { OverviewView } from './OverviewView.tsx';
import { SkillsView } from './SkillsView.tsx';
import { AssessmentsView } from './AssessmentsView.tsx';
import { CareerMatchingView } from './CareerMatchingView.tsx';
import { SimulatorView } from './SimulatorView.tsx';
import { RoadmapView } from './RoadmapView.tsx';
import { AnalyticsView } from './AnalyticsView.tsx';
import { ProfileSettingsView } from './ProfileSettingsView.tsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'skills', label: 'My Skills', icon: Wrench },
  { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
  { id: 'matching', label: 'Career Matching', icon: Briefcase },
  { id: 'gaps', label: 'Skill Gap Analysis', icon: Target },
  { id: 'simulator', label: 'Career Simulator', icon: SlidersHorizontal },
  { id: 'roadmap', label: 'Learning Roadmap', icon: GitBranch },
  { id: 'analytics', label: 'Progress Analytics', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export function StudentShell({ onLogout }: { onLogout: () => void }) {
  const { darkMode, toggleDarkMode } = useTheme();
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<WorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadWorkspace = useCallback(async () => {
    try {
      const payload = await api.getWorkspace();
      setData(payload);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111113] text-[#1D1D1F] dark:text-[#F5F5F7] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] transition-[width] duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <SkillMarkLogo size={22} />
            {!collapsed && (
              <span className="font-display text-sm font-bold tracking-tight truncate">
                SkillSync AI
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0071E3]/10 text-[#0071E3]'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-[#1D1D1F] dark:hover:text-white'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-black/[0.06] dark:border-white/[0.08] p-3">
          {data && (
            <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : 'px-2 py-1.5'}`}>
              <SafeAvatar src={data.user.avatarUrl} name={data.user.name} size="sm" />
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate">{data.user.name}</p>
                  <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] truncate">
                    {data.user.department}
                  </p>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className={`mt-2 w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#6E6E73] hover:text-[#DC2626] hover:bg-[#DC2626]/[0.05] transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[264px] max-w-[85vw] bg-white dark:bg-[#161618] h-full flex flex-col border-r border-black/[0.08] dark:border-white/[0.1]"
            >
              <div className="flex items-center justify-between px-4 h-16 border-b border-black/[0.06] dark:border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <SkillMarkLogo size={22} />
                  <span className="font-display text-sm font-bold">SkillSync AI</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-[#6E6E73]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-[#0071E3]/10 text-[#0071E3]'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7]/85 dark:bg-[#111113]/85 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-[#1D1D1F] dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#6E6E73] dark:text-[#A1A1A6] truncate">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-[#1D1D1F] dark:text-white truncate">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {data && (
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="inline-flex items-center gap-2 rounded-full pr-1"
              >
                <SafeAvatar src={data.user.avatarUrl} name={data.user.name} size="sm" />
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {loading || !data ? (
            <div className="space-y-6">
              <SkeletonBlock className="h-10 w-72" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <SkeletonBlock className="lg:col-span-4 h-64" />
                <SkeletonBlock className="lg:col-span-8 h-64" />
              </div>
              <SkeletonBlock className="h-72 w-full" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === 'overview' && <OverviewView data={data} onNavigate={handleSelectTab} />}
                {activeTab === 'skills' && <SkillsView data={data} mode="skills" onRefresh={loadWorkspace} />}
                {activeTab === 'gaps' && <SkillsView data={data} mode="gaps" onRefresh={loadWorkspace} />}
                {activeTab === 'assessments' && <AssessmentsView data={data} onRefresh={loadWorkspace} />}
                {activeTab === 'matching' && <CareerMatchingView data={data} onRefresh={loadWorkspace} />}
                {activeTab === 'simulator' && <SimulatorView data={data} onRefresh={loadWorkspace} />}
                {activeTab === 'roadmap' && <RoadmapView data={data} />}
                {activeTab === 'analytics' && <AnalyticsView data={data} />}
                {activeTab === 'profile' && (
                  <ProfileSettingsView data={data} mode="profile" onRefresh={loadWorkspace} onLogout={onLogout} />
                )}
                {activeTab === 'settings' && (
                  <ProfileSettingsView data={data} mode="settings" onRefresh={loadWorkspace} onLogout={onLogout} />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}
