import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  DollarSign,
  Target,
  Rocket,
  BarChart3,
  FolderKanban,
  Bot,
  Lightbulb,
  Settings,
  ScrollText,
  AlertTriangle,
  Zap,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getSystemState, getDashboardOverview } from '@/lib/api';

const navItems = [
  { path: '/', label: 'COMMAND', icon: LayoutDashboard },
  { path: '/finance', label: 'FINANCE', icon: DollarSign },
  { path: '/habits', label: 'HABITS', icon: Target },
  { path: '/startups', label: 'STARTUPS', icon: Rocket },
  { path: '/work', label: 'WORK KPIs', icon: BarChart3 },
  { path: '/projects', label: 'PROJECTS', icon: FolderKanban },
  { path: '/clones', label: 'CLONES', icon: Bot },
  { path: '/recommendations', label: 'INTEL', icon: Lightbulb },
  { path: '/council', label: 'COUNCIL', icon: ScrollText },
  { path: '/settings', label: 'SETTINGS', icon: Settings },
];

const Shell = ({ children }) => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [systemState, setSystemState] = useState(null);
  const [overview, setOverview] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [stateRes, overviewRes] = await Promise.all([
          getSystemState(),
          getDashboardOverview()
        ]);
        setSystemState(stateRes.data);
        setOverview(overviewRes.data);
      } catch (error) {
        console.error('Failed to fetch system state:', error);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hoursRemaining = overview?.hours_remaining_today || 0;
  const systemMode = systemState?.mode || 'simulation';
  const distressLevel = systemState?.distress_level || 'level_0';

  const getModeColor = () => {
    switch (systemMode) {
      case 'brutal': return 'text-failure';
      case 'live': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getDistressWidth = () => {
    const levels = { level_0: '0%', level_1: '25%', level_2: '50%', level_3: '75%', level_4: '100%' };
    return levels[distressLevel] || '0%';
  };

  const getDistressColor = () => {
    if (distressLevel === 'level_3' || distressLevel === 'level_4') return 'bg-failure';
    if (distressLevel === 'level_1' || distressLevel === 'level_2') return 'bg-warning';
    return 'bg-muted-foreground';
  };

  return (
    <div className="flex h-screen bg-void overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 220 }}
        className="h-full bg-obsidian border-r border-zinc-900 flex flex-col relative z-20"
      >
        {/* Logo */}
        <div className="h-14 border-b border-zinc-900 flex items-center px-4 justify-between">
          {!collapsed && (
            <span className="font-heading font-black text-lg tracking-wider text-terminal terminal-text">
              LIFE OS
            </span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-zinc-800 transition-colors"
            data-testid="sidebar-toggle"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase()}`}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 mx-2 mb-1 transition-all duration-150",
                  "hover:bg-zinc-800/50 group",
                  isActive && "bg-zinc-800 border-l-2 border-terminal"
                )}
              >
                <Icon
                  size={18}
                  className={cn(
                    "transition-colors",
                    isActive ? "text-terminal" : "text-zinc-500 group-hover:text-zinc-300"
                  )}
                />
                {!collapsed && (
                  <span
                    className={cn(
                      "font-heading text-xs tracking-widest uppercase transition-colors",
                      isActive ? "text-foreground" : "text-zinc-500 group-hover:text-zinc-300"
                    )}
                  >
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* System Status */}
        {!collapsed && (
          <div className="p-4 border-t border-zinc-900 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-zinc-600">MODE</span>
              <span className={cn("font-mono text-xs uppercase", getModeColor())}>
                {systemMode}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">
                DISTRESS
              </span>
              <div className="h-1 bg-zinc-900 overflow-hidden">
                <div
                  className={cn("h-full transition-all duration-500", getDistressColor())}
                  style={{ width: getDistressWidth() }}
                />
              </div>
            </div>
          </div>
        )}
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 bg-obsidian border-b border-zinc-900 flex items-center justify-between px-6">
          {/* Left: Time Pressure */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-terminal" />
              <span className="font-mono text-sm text-zinc-400">
                {currentTime.toLocaleTimeString('en-US', { hour12: false })}
              </span>
            </div>
            <div className="h-4 w-px bg-zinc-800" />
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-zinc-600">
                HOURS LEFT
              </span>
              <span className={cn(
                "font-mono text-lg font-bold",
                hoursRemaining < 4 ? "text-failure" : hoursRemaining < 8 ? "text-warning" : "text-terminal"
              )}>
                {hoursRemaining.toFixed(0)}H
              </span>
            </div>
          </div>

          {/* Right: Alerts & Mode */}
          <div className="flex items-center gap-4">
            {/* Critical Deviations */}
            {overview?.critical_deviations > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 bg-failure/10 border border-failure/30">
                <AlertTriangle size={14} className="text-failure" />
                <span className="font-mono text-xs text-failure">
                  {overview.critical_deviations} CRITICAL
                </span>
              </div>
            )}

            {/* Pending Decisions */}
            {overview?.pending_council_decisions > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 bg-warning/10 border border-warning/30">
                <ScrollText size={14} className="text-warning" />
                <span className="font-mono text-xs text-warning">
                  {overview.pending_council_decisions} PENDING
                </span>
              </div>
            )}

            {/* Mode Indicator */}
            <div className={cn(
              "px-4 py-1.5 border font-heading text-xs tracking-widest uppercase",
              systemMode === 'brutal' && "border-failure bg-failure/10 text-failure animate-pulse",
              systemMode === 'live' && "border-success bg-success/10 text-success",
              systemMode === 'simulation' && "border-zinc-700 text-zinc-500"
            )}>
              <Zap size={12} className="inline mr-2" />
              {systemMode}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 grid-bg">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Shell;
