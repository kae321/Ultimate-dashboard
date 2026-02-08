import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Target,
  Rocket,
  BarChart3,
  Clock,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getDashboardOverview, getSystemState, updateSystemMode } from '@/lib/api';
import { toast } from 'sonner';
import { ResponsiveRadar } from '@nivo/radar';
import { ResponsiveLine } from '@nivo/line';

// Mini Radar for quick overview
const MiniRadar = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveRadar
      data={data}
      keys={['value']}
      indexBy="metric"
      maxValue={100}
      margin={{ top: 20, right: 40, bottom: 20, left: 40 }}
      curve="linearClosed"
      borderWidth={2}
      borderColor="#00fff9"
      gridLevels={4}
      gridShape="circular"
      gridLabelOffset={12}
      enableDots={true}
      dotSize={6}
      dotColor="#030308"
      dotBorderWidth={2}
      dotBorderColor="#00fff9"
      colors={['#00fff9']}
      fillOpacity={0.2}
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 9 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
      }}
    />
  );
};

// Trend Sparkline
const TrendSparkline = ({ data, color = '#00fff9' }) => {
  const chartData = [{
    id: 'trend',
    data: data.map((value, index) => ({ x: index, y: value }))
  }];

  return (
    <ResponsiveLine
      data={chartData}
      margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
      xScale={{ type: 'point' }}
      yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
      curve="monotoneX"
      axisBottom={null}
      axisLeft={null}
      enableGridX={false}
      enableGridY={false}
      colors={[color]}
      lineWidth={2}
      pointSize={0}
      enableArea={true}
      areaOpacity={0.15}
      isInteractive={false}
    />
  );
};

const StatCard = ({ title, value, subtitle, trend, status, icon: Icon, onClick, sparklineData }) => {
  const getStatusClass = () => {
    switch (status) {
      case 'critical': return 'border-pink-500/50 neon-glow-pink';
      case 'warning': return 'border-amber-500/30';
      case 'success': return 'border-cyan-500/30';
      default: return 'border-zinc-800';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -2 }}
      onClick={onClick}
      className={cn(
        "glass-card p-4 cursor-pointer relative overflow-hidden",
        getStatusClass()
      )}
      data-testid={`stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Sparkline Background */}
      {sparklineData && (
        <div className="absolute inset-0 opacity-30">
          <TrendSparkline 
            data={sparklineData} 
            color={status === 'critical' ? '#ec4899' : status === 'warning' ? '#f59e0b' : '#00fff9'} 
          />
        </div>
      )}

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">{title}</span>
          {Icon && <Icon size={14} className={cn(
            status === 'critical' ? 'text-pink-400' :
            status === 'warning' ? 'text-amber-400' :
            'text-cyan-400'
          )} />}
        </div>
        <div className="flex items-end justify-between">
          <div>
            <span className={cn(
              "font-mono text-2xl font-bold block",
              status === 'critical' ? 'text-pink-400' :
              status === 'warning' ? 'text-amber-400' :
              'text-foreground'
            )}>
              {value}
            </span>
            {subtitle && (
              <span className="text-xs text-zinc-500 mt-1 block">{subtitle}</span>
            )}
          </div>
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-1 text-xs font-mono",
              trend >= 0 ? 'text-cyan-400' : 'text-pink-400'
            )}>
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(trend).toFixed(1)}%
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const DeviationAlert = ({ message, severity, timestamp }) => (
  <div className={cn(
    "flex items-start gap-3 p-3 border-l-2 glass-card",
    severity === 'critical' ? 'border-pink-500 bg-pink-500/5' :
    severity === 'warning' ? 'border-amber-500 bg-amber-500/5' :
    'border-zinc-700'
  )}>
    <AlertTriangle size={14} className={cn(
      severity === 'critical' ? 'text-pink-400' :
      severity === 'warning' ? 'text-amber-400' :
      'text-zinc-500'
    )} />
    <div className="flex-1">
      <p className="text-xs text-zinc-300">{message}</p>
      <span className="text-[10px] text-zinc-600 mt-1 block">{timestamp}</span>
    </div>
  </div>
);

const Overview = () => {
  const [overview, setOverview] = useState(null);
  const [systemState, setSystemState] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [overviewRes, stateRes] = await Promise.all([
        getDashboardOverview(),
        getSystemState()
      ]);
      setOverview(overviewRes.data);
      setSystemState(stateRes.data);
    } catch (error) {
      console.error('Failed to fetch overview:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleMode = async () => {
    if (!systemState) return;
    
    const nextMode = systemState.mode === 'simulation' ? 'live' : 
                     systemState.mode === 'live' ? 'brutal' : 'simulation';
    
    try {
      await updateSystemMode(nextMode);
      toast.success(`System mode changed to ${nextMode.toUpperCase()}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update system mode');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING SYSTEM DATA...</div>
      </div>
    );
  }

  const netWorthTrend = overview?.total_assets > 0 
    ? ((overview.net_worth / overview.total_assets) * 100 - 100)
    : 0;

  // Radar data for system health
  const radarData = [
    { metric: 'Finance', value: overview?.net_worth > 0 ? Math.min((overview.net_worth / 100000) * 100, 100) : 50 },
    { metric: 'Habits', value: overview?.habits_streak_avg ? Math.min(overview.habits_streak_avg * 10, 100) : 30 },
    { metric: 'Work', value: overview?.work_kpi_score || 50 },
    { metric: 'Projects', value: overview?.tasks_overdue === 0 ? 80 : 40 },
    { metric: 'Startups', value: overview?.startups_needing_attention === 0 ? 70 : 30 },
  ];

  // Sparkline mock data
  const financeSparkline = [70, 75, 72, 78, 85, 82, 90];
  const habitsSparkline = [50, 55, 48, 60, 65, 58, 70];
  const workSparkline = [60, 65, 70, 68, 75, 80, 85];

  return (
    <div className="space-y-6" data-testid="overview-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-cyan">
            COMMAND CENTER
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            System status overview • Critical metrics only
          </p>
        </div>
        
        {/* Mode Toggle */}
        <button
          onClick={toggleMode}
          data-testid="mode-toggle"
          className={cn(
            "px-6 py-2 font-heading text-sm tracking-widest uppercase glass-card transition-all",
            systemState?.mode === 'brutal' && "border-pink-500/50 neon-glow-pink text-pink-400",
            systemState?.mode === 'live' && "border-cyan-500/50 neon-glow-cyan text-cyan-400",
            systemState?.mode === 'simulation' && "border-zinc-700/50 text-zinc-400"
          )}
        >
          <Zap size={14} className="inline mr-2" />
          {systemState?.mode || 'SIMULATION'} MODE
        </button>
      </div>

      {/* Time Pressure Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={cn(
          "p-4 glass-card flex items-center justify-between",
          overview?.hours_remaining_today < 4 ? "border-pink-500/30 neon-glow-pink" :
          overview?.hours_remaining_today < 8 ? "border-amber-500/30" :
          "border-cyan-500/30"
        )}
      >
        <div className="flex items-center gap-4">
          <Clock size={24} className={cn(
            overview?.hours_remaining_today < 4 ? "text-pink-400" :
            overview?.hours_remaining_today < 8 ? "text-amber-400" :
            "text-cyan-400"
          )} />
          <div>
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block">
              HOURS REMAINING TODAY
            </span>
            <span className={cn(
              "font-mono text-4xl font-bold",
              overview?.hours_remaining_today < 4 ? "text-pink-400 neon-text-pink" :
              overview?.hours_remaining_today < 8 ? "text-amber-400" :
              "text-cyan-400 neon-text-cyan"
            )}>
              {overview?.hours_remaining_today?.toFixed(0) || 0}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block">
            TASKS PENDING
          </span>
          <span className="font-mono text-2xl text-zinc-300">
            {overview?.tasks_today || 0}
          </span>
        </div>
      </motion.div>

      {/* Critical Metrics Grid */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="NET WORTH"
          value={`$${(overview?.net_worth || 0).toLocaleString()}`}
          subtitle={`Assets: $${(overview?.total_assets || 0).toLocaleString()}`}
          trend={netWorthTrend}
          icon={TrendingUp}
          sparklineData={financeSparkline}
        />
        <StatCard
          title="HABITS AT RISK"
          value={overview?.habits_at_risk || 0}
          subtitle={`Avg Streak: ${(overview?.habits_streak_avg || 0).toFixed(1)} days`}
          status={overview?.habits_at_risk > 2 ? 'critical' : overview?.habits_at_risk > 0 ? 'warning' : 'success'}
          icon={Target}
          sparklineData={habitsSparkline}
        />
        <StatCard
          title="STARTUPS"
          value={overview?.active_startups || 0}
          subtitle={`${overview?.startups_needing_attention || 0} need attention`}
          status={overview?.startups_needing_attention > 0 ? 'warning' : undefined}
          icon={Rocket}
        />
        <StatCard
          title="WORK KPI SCORE"
          value={`${(overview?.work_kpi_score || 0).toFixed(0)}%`}
          status={overview?.work_kpi_score < 50 ? 'critical' : overview?.work_kpi_score < 75 ? 'warning' : 'success'}
          icon={BarChart3}
          sparklineData={workSparkline}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* System Health Radar */}
        <div className="glass-card p-4">
          <h2 className="font-heading text-sm tracking-widest uppercase text-cyan-400 mb-4">
            SYSTEM HEALTH
          </h2>
          <div className="h-64">
            <MiniRadar data={radarData} />
          </div>
        </div>

        {/* Deviations */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={14} className="text-pink-400" />
            <h2 className="font-heading text-sm tracking-widest uppercase text-zinc-400">
              DEVIATIONS
            </h2>
            {overview?.critical_deviations > 0 && (
              <span className="ml-auto px-2 py-0.5 bg-pink-500/20 text-pink-400 text-[10px] font-mono">
                {overview.critical_deviations} CRITICAL
              </span>
            )}
          </div>
          <div className="space-y-2">
            {overview?.tasks_overdue > 0 && (
              <DeviationAlert
                message={`${overview.tasks_overdue} tasks are overdue and require immediate attention`}
                severity="critical"
                timestamp="Active"
              />
            )}
            {overview?.habits_at_risk > 0 && (
              <DeviationAlert
                message={`${overview.habits_at_risk} habits are at risk of breaking streak`}
                severity="warning"
                timestamp="Active"
              />
            )}
            {overview?.startups_needing_attention > 0 && (
              <DeviationAlert
                message={`${overview.startups_needing_attention} startups awaiting GO/NO-GO decision`}
                severity="warning"
                timestamp="Pending"
              />
            )}
            {overview?.critical_deviations === 0 && overview?.tasks_overdue === 0 && (
              <div className="text-center py-8 text-zinc-600 text-xs">
                No active deviations
              </div>
            )}
          </div>
        </div>

        {/* System Status */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={14} className="text-cyan-400" />
            <h2 className="font-heading text-sm tracking-widest uppercase text-zinc-400">
              SYSTEM STATUS
            </h2>
          </div>
          <div className="space-y-4">
            {/* Mode */}
            <div className="flex items-center justify-between py-2 border-b border-zinc-900">
              <span className="text-xs text-zinc-500">OPERATION MODE</span>
              <span className={cn(
                "font-mono text-sm uppercase",
                systemState?.mode === 'brutal' ? 'text-pink-400 neon-text-pink' :
                systemState?.mode === 'live' ? 'text-cyan-400 neon-text-cyan' :
                'text-zinc-400'
              )}>
                {systemState?.mode || 'SIMULATION'}
              </span>
            </div>
            {/* Distress */}
            <div className="flex items-center justify-between py-2 border-b border-zinc-900">
              <span className="text-xs text-zinc-500">DISTRESS LEVEL</span>
              <span className={cn(
                "font-mono text-sm uppercase",
                systemState?.distress_level?.includes('3') || systemState?.distress_level?.includes('4') 
                  ? 'text-pink-400' :
                systemState?.distress_level?.includes('1') || systemState?.distress_level?.includes('2')
                  ? 'text-amber-400' :
                'text-zinc-400'
              )}>
                {systemState?.distress_level?.replace('level_', 'L') || 'L0'}
              </span>
            </div>
            {/* Brutal Mode */}
            <div className="flex items-center justify-between py-2 border-b border-zinc-900">
              <span className="text-xs text-zinc-500">BRUTAL MODE</span>
              <span className={cn(
                "font-mono text-sm uppercase",
                systemState?.brutal_mode_active ? 'text-pink-400' : 'text-zinc-600'
              )}>
                {systemState?.brutal_mode_active ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>
            {/* Pending Decisions */}
            <div className="flex items-center justify-between py-2">
              <span className="text-xs text-zinc-500">PENDING COUNCIL</span>
              <span className={cn(
                "font-mono text-sm",
                overview?.pending_council_decisions > 0 ? 'text-amber-400' : 'text-zinc-400'
              )}>
                {overview?.pending_council_decisions || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Simulation Mode Warning */}
      {systemState?.mode === 'simulation' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 glass-card border-zinc-700/50 flex items-center gap-4"
        >
          <AlertCircle size={18} className="text-zinc-500" />
          <div className="flex-1">
            <span className="text-xs text-zinc-400 block">
              [SIMULATION MODE] Actions are not affecting real systems. 
              Complete validation before activating LIVE MODE.
            </span>
          </div>
          <span className="text-[10px] font-mono text-zinc-600">
            {systemState?.simulation_hours_completed?.toFixed(1) || 0}h completed
          </span>
        </motion.div>
      )}
    </div>
  );
};

export default Overview;
