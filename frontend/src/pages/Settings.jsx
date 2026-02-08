import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon,
  Check,
  Webhook,
  Link,
  AlertTriangle,
  Zap,
  Shield,
  Globe,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getWebhooks, getSystemState, updateSystemMode, updateDistressLevel } from '@/lib/api';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

const integrationTypes = [
  { value: 'google_sheets', label: 'Google Sheets', description: 'Hard source of truth', status: 'connected' },
  { value: 'notion', label: 'Notion', description: 'Soft memory / ideation', status: 'connected' },
  { value: 'clickup', label: 'ClickUp', description: 'Execution tracking', status: 'connected' },
  { value: 'google_calendar', label: 'Google Calendar', description: 'Reality / scheduling', status: 'connected' },
  { value: 'google_drive', label: 'Google Drive', description: 'Document storage', status: 'pending' },
  { value: 'n8n', label: 'n8n Workflow', description: 'Automation engine', status: 'connected' },
];

const Settings = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [systemState, setSystemState] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [webhooksRes, stateRes] = await Promise.all([
        getWebhooks(),
        getSystemState()
      ]);
      setWebhooks(webhooksRes.data);
      setSystemState(stateRes.data);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleModeChange = async (mode) => {
    try {
      await updateSystemMode(mode);
      toast.success(`System mode changed to ${mode.toUpperCase()}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update system mode');
    }
  };

  const handleDistressChange = async (level) => {
    try {
      await updateDistressLevel(level);
      toast.success('Distress level updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update distress level');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING CONFIGURATION...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="settings-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-cyan">
            CONFIGURATION
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            System settings • Integrations • Mode control
          </p>
        </div>
      </div>

      {/* System Mode Controls */}
      <div className="glass-card p-6">
        <h2 className="font-heading text-sm tracking-widest uppercase text-cyan-400 mb-4 flex items-center gap-2">
          <Zap size={14} />
          SYSTEM MODE
        </h2>
        
        <div className="grid grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => handleModeChange('simulation')}
            data-testid="mode-simulation"
            className={cn(
              "p-4 glass-card text-left transition-all",
              systemState?.mode === 'simulation'
                ? "border-zinc-500 bg-zinc-800/50"
                : "hover:border-zinc-700"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-zinc-400 block mb-2">
              SIMULATION
            </span>
            <p className="text-[10px] text-zinc-600">
              Test mode. No real system writes.
            </p>
            {systemState?.mode === 'simulation' && (
              <Check size={14} className="text-cyan-400 mt-2" />
            )}
          </button>

          <button
            onClick={() => handleModeChange('live')}
            data-testid="mode-live"
            className={cn(
              "p-4 glass-card text-left transition-all",
              systemState?.mode === 'live'
                ? "border-cyan-500/50 bg-cyan-500/10 neon-glow-cyan"
                : "hover:border-cyan-500/30"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-cyan-400 block mb-2">
              LIVE
            </span>
            <p className="text-[10px] text-zinc-600">
              Active mode. Real execution enabled.
            </p>
            {systemState?.mode === 'live' && (
              <Check size={14} className="text-cyan-400 mt-2" />
            )}
          </button>

          <button
            onClick={() => handleModeChange('brutal')}
            data-testid="mode-brutal"
            className={cn(
              "p-4 glass-card text-left transition-all",
              systemState?.mode === 'brutal'
                ? "border-pink-500/50 bg-pink-500/10 neon-glow-pink"
                : "hover:border-pink-500/30"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-pink-400 block mb-2">
              BRUTAL
            </span>
            <p className="text-[10px] text-zinc-600">
              Maximum pressure enforcement.
            </p>
            {systemState?.mode === 'brutal' && (
              <Check size={14} className="text-pink-400 mt-2" />
            )}
          </button>

          <button
            onClick={() => handleModeChange('stability_hold')}
            data-testid="mode-stability"
            className={cn(
              "p-4 glass-card text-left transition-all",
              systemState?.mode === 'stability_hold'
                ? "border-amber-500/50 bg-amber-500/10"
                : "hover:border-amber-500/30"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-amber-400 block mb-2">
              STABILITY HOLD
            </span>
            <p className="text-[10px] text-zinc-600">
              Reduced pressure. Recovery mode.
            </p>
            {systemState?.mode === 'stability_hold' && (
              <Check size={14} className="text-amber-400 mt-2" />
            )}
          </button>
        </div>

        {/* Distress Level */}
        <div className="pt-4 border-t border-zinc-900">
          <h3 className="font-heading text-xs tracking-widest uppercase text-zinc-500 mb-3 flex items-center gap-2">
            <Shield size={12} />
            DISTRESS LEVEL OVERRIDE
          </h3>
          <div className="flex items-center gap-2">
            {['level_0', 'level_1', 'level_2', 'level_3', 'level_4'].map((level) => (
              <button
                key={level}
                onClick={() => handleDistressChange(level)}
                className={cn(
                  "px-4 py-2 glass-card text-[10px] font-mono uppercase transition-all",
                  systemState?.distress_level === level
                    ? level.includes('3') || level.includes('4')
                      ? "border-pink-500/50 bg-pink-500/20 text-pink-400 neon-glow-pink"
                      : level.includes('1') || level.includes('2')
                        ? "border-amber-500/50 bg-amber-500/20 text-amber-400"
                        : "border-cyan-500/50 bg-cyan-500/20 text-cyan-400"
                    : "text-zinc-600 hover:border-zinc-700"
                )}
              >
                {level.replace('_', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Warning for Brutal Mode */}
        {systemState?.mode === 'brutal' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-3 glass-card border-pink-500/30 flex items-center gap-3 critical-pulse"
          >
            <AlertTriangle size={14} className="text-pink-400" />
            <span className="text-xs text-pink-400">
              BRUTAL MODE ACTIVE • Maximum enforcement enabled • Ethical constraints still apply
            </span>
          </motion.div>
        )}
      </div>

      {/* Integrations Section */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-sm tracking-widest uppercase text-cyan-400 flex items-center gap-2">
            <Globe size={14} />
            INTEGRATIONS (MCP)
          </h2>
          <span className="text-[10px] text-zinc-600">Managed via MCP servers</span>
        </div>

        {/* Integration Grid */}
        <div className="grid grid-cols-3 gap-4">
          {integrationTypes.map((integration) => (
            <div
              key={integration.value}
              className={cn(
                "glass-card p-4 transition-all",
                integration.status === 'connected' ? "border-cyan-500/20" : "border-amber-500/20"
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Webhook size={14} className={integration.status === 'connected' ? 'text-cyan-400' : 'text-amber-400'} />
                  <span className="text-[10px] uppercase tracking-widest text-zinc-500">
                    {integration.label}
                  </span>
                </div>
                <div className={cn(
                  "w-2 h-2",
                  integration.status === 'connected' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(0,255,249,0.5)]' : 'bg-amber-400 animate-pulse'
                )} />
              </div>
              <p className="text-xs text-zinc-600 mb-3">{integration.description}</p>
              <div className="flex items-center justify-between">
                <span className={cn(
                  "text-[10px] uppercase",
                  integration.status === 'connected' ? 'text-cyan-400' : 'text-amber-400'
                )}>
                  {integration.status}
                </span>
                <Switch
                  checked={integration.status === 'connected'}
                  className="data-[state=checked]:bg-cyan-500"
                  disabled
                />
              </div>
            </div>
          ))}
        </div>

        {/* Integration Info */}
        <div className="mt-6 p-4 bg-zinc-900/50 border border-zinc-800">
          <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-2">
            INTEGRATION HIERARCHY
          </span>
          <div className="grid grid-cols-5 gap-4 text-[10px]">
            <div>
              <span className="text-cyan-400 block mb-1">GOOGLE SHEETS</span>
              <span className="text-zinc-600">Hard truth source</span>
            </div>
            <div>
              <span className="text-pink-400 block mb-1">NOTION</span>
              <span className="text-zinc-600">Soft memory</span>
            </div>
            <div>
              <span className="text-blue-400 block mb-1">CLICKUP</span>
              <span className="text-zinc-600">Execution</span>
            </div>
            <div>
              <span className="text-green-400 block mb-1">CALENDAR</span>
              <span className="text-zinc-600">Reality</span>
            </div>
            <div>
              <span className="text-amber-400 block mb-1">DRIVE</span>
              <span className="text-zinc-600">Documents</span>
            </div>
          </div>
        </div>
      </div>

      {/* n8n Info */}
      <div className="p-4 glass-card">
        <h3 className="font-heading text-xs tracking-widest uppercase text-zinc-500 mb-3">
          n8n INTEGRATION NOTES
        </h3>
        <ul className="text-[10px] text-zinc-600 space-y-1">
          <li>• All integrations are managed through n8n workflows via MCP servers</li>
          <li>• Webhooks trigger n8n nodes which handle API calls</li>
          <li>• Data flows: Dashboard → n8n → External Services → n8n → Sheets</li>
          <li>• AI agents are created and managed in n8n</li>
          <li>• Firebase handles hosting and serverless functions</li>
        </ul>
      </div>
    </div>
  );
};

export default Settings;
