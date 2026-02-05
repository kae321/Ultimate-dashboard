import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon,
  Plus,
  Trash2,
  Check,
  Webhook,
  Link,
  AlertTriangle,
  Zap,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getWebhooks, createWebhook, updateWebhook, deleteWebhook, getSystemState, updateSystemMode, updateDistressLevel } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const integrationTypes = [
  { value: 'google_sheets', label: 'Google Sheets', description: 'Hard source of truth' },
  { value: 'notion', label: 'Notion', description: 'Soft memory / ideation' },
  { value: 'clickup', label: 'ClickUp', description: 'Execution tracking' },
  { value: 'google_calendar', label: 'Google Calendar', description: 'Reality / scheduling' },
  { value: 'google_drive', label: 'Google Drive', description: 'Document storage' },
  { value: 'n8n', label: 'n8n Workflow', description: 'Automation trigger' },
];

const WebhookCard = ({ webhook, onToggle, onDelete }) => {
  const integration = integrationTypes.find(i => i.value === webhook.integration_type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-obsidian border p-4",
        webhook.is_active ? "border-zinc-700" : "border-zinc-900 opacity-60"
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Webhook size={14} className={webhook.is_active ? 'text-terminal' : 'text-zinc-600'} />
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">
            {integration?.label || webhook.integration_type}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={webhook.is_active}
            onCheckedChange={() => onToggle(webhook)}
            className="data-[state=checked]:bg-success"
          />
          <button
            onClick={() => onDelete(webhook.id)}
            className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <h3 className="font-heading text-sm uppercase tracking-wider text-foreground mb-2">
        {webhook.name}
      </h3>

      <div className="flex items-center gap-2 p-2 bg-void border border-zinc-900 mb-3">
        <Link size={12} className="text-zinc-600" />
        <span className="font-mono text-[10px] text-zinc-500 truncate flex-1">
          {webhook.url}
        </span>
      </div>

      {webhook.last_triggered && (
        <span className="text-[10px] text-zinc-600">
          Last triggered: {new Date(webhook.last_triggered).toLocaleString()}
        </span>
      )}
    </motion.div>
  );
};

const Settings = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [systemState, setSystemState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    integration_type: 'n8n',
    is_active: true,
  });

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

  const handleCreateWebhook = async () => {
    if (!newWebhook.name || !newWebhook.url) {
      toast.error('Name and URL are required');
      return;
    }
    try {
      await createWebhook(newWebhook);
      toast.success('Webhook created');
      setDialogOpen(false);
      setNewWebhook({ name: '', url: '', integration_type: 'n8n', is_active: true });
      fetchData();
    } catch (error) {
      toast.error('Failed to create webhook');
    }
  };

  const handleToggleWebhook = async (webhook) => {
    try {
      await updateWebhook(webhook.id, {
        ...webhook,
        is_active: !webhook.is_active,
      });
      toast.success(`Webhook ${!webhook.is_active ? 'activated' : 'deactivated'}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update webhook');
    }
  };

  const handleDeleteWebhook = async (id) => {
    try {
      await deleteWebhook(id);
      toast.success('Webhook deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete webhook');
    }
  };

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

  const activeWebhooks = webhooks.filter(w => w.is_active);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING CONFIGURATION...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="settings-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            CONFIGURATION
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            System settings • n8n webhooks • Integration management
          </p>
        </div>
      </div>

      {/* System Mode Controls */}
      <div className="bg-obsidian border border-zinc-800 p-6">
        <h2 className="font-heading text-sm tracking-widest uppercase text-zinc-400 mb-4 flex items-center gap-2">
          <Zap size={14} />
          SYSTEM MODE
        </h2>
        
        <div className="grid grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => handleModeChange('simulation')}
            data-testid="mode-simulation"
            className={cn(
              "p-4 border text-left transition-all",
              systemState?.mode === 'simulation'
                ? "border-zinc-500 bg-zinc-800"
                : "border-zinc-800 hover:border-zinc-700"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-zinc-400 block mb-2">
              SIMULATION
            </span>
            <p className="text-[10px] text-zinc-600">
              Test mode. No real system writes.
            </p>
            {systemState?.mode === 'simulation' && (
              <Check size={14} className="text-terminal mt-2" />
            )}
          </button>

          <button
            onClick={() => handleModeChange('live')}
            data-testid="mode-live"
            className={cn(
              "p-4 border text-left transition-all",
              systemState?.mode === 'live'
                ? "border-success bg-success/10"
                : "border-zinc-800 hover:border-zinc-700"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-success block mb-2">
              LIVE
            </span>
            <p className="text-[10px] text-zinc-600">
              Active mode. Real execution enabled.
            </p>
            {systemState?.mode === 'live' && (
              <Check size={14} className="text-success mt-2" />
            )}
          </button>

          <button
            onClick={() => handleModeChange('brutal')}
            data-testid="mode-brutal"
            className={cn(
              "p-4 border text-left transition-all",
              systemState?.mode === 'brutal'
                ? "border-failure bg-failure/10 alert-critical"
                : "border-zinc-800 hover:border-zinc-700"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-failure block mb-2">
              BRUTAL
            </span>
            <p className="text-[10px] text-zinc-600">
              Maximum pressure enforcement.
            </p>
            {systemState?.mode === 'brutal' && (
              <Check size={14} className="text-failure mt-2" />
            )}
          </button>

          <button
            onClick={() => handleModeChange('stability_hold')}
            data-testid="mode-stability"
            className={cn(
              "p-4 border text-left transition-all",
              systemState?.mode === 'stability_hold'
                ? "border-warning bg-warning/10"
                : "border-zinc-800 hover:border-zinc-700"
            )}
          >
            <span className="font-heading text-xs tracking-widest uppercase text-warning block mb-2">
              STABILITY HOLD
            </span>
            <p className="text-[10px] text-zinc-600">
              Reduced pressure. Recovery mode.
            </p>
            {systemState?.mode === 'stability_hold' && (
              <Check size={14} className="text-warning mt-2" />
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
                  "px-4 py-2 border text-[10px] font-mono uppercase transition-all",
                  systemState?.distress_level === level
                    ? level.includes('3') || level.includes('4')
                      ? "border-failure bg-failure/20 text-failure"
                      : level.includes('1') || level.includes('2')
                        ? "border-warning bg-warning/20 text-warning"
                        : "border-zinc-600 bg-zinc-800 text-zinc-300"
                    : "border-zinc-800 text-zinc-600 hover:border-zinc-700"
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
            className="mt-4 p-3 border border-failure/50 bg-failure/10 flex items-center gap-3"
          >
            <AlertTriangle size={14} className="text-failure" />
            <span className="text-xs text-failure">
              BRUTAL MODE ACTIVE • Maximum enforcement enabled • Ethical constraints still apply
            </span>
          </motion.div>
        )}
      </div>

      {/* Webhooks Section */}
      <div className="bg-obsidian border border-zinc-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-sm tracking-widest uppercase text-zinc-400 flex items-center gap-2">
            <Webhook size={14} />
            n8n WEBHOOK INTEGRATIONS
          </h2>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300"
                data-testid="add-webhook"
              >
                <Plus size={14} className="mr-2" />
                ADD WEBHOOK
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-obsidian border-zinc-800">
              <DialogHeader>
                <DialogTitle className="font-heading tracking-widest uppercase text-terminal">
                  NEW WEBHOOK
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="Webhook name"
                  value={newWebhook.name}
                  onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Input
                  placeholder="Webhook URL (n8n endpoint)"
                  value={newWebhook.url}
                  onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Select
                  value={newWebhook.integration_type}
                  onValueChange={(v) => setNewWebhook({ ...newWebhook, integration_type: v })}
                >
                  <SelectTrigger className="bg-void border-zinc-800">
                    <SelectValue placeholder="Integration Type" />
                  </SelectTrigger>
                  <SelectContent className="bg-obsidian border-zinc-800">
                    {integrationTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleCreateWebhook}
                  className="w-full bg-terminal text-black hover:bg-terminal/80"
                >
                  CREATE WEBHOOK
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <div className="bg-void border border-zinc-900 p-3">
            <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">TOTAL</span>
            <span className="font-mono text-lg text-foreground">{webhooks.length}</span>
          </div>
          <div className="bg-void border border-zinc-900 p-3">
            <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">ACTIVE</span>
            <span className="font-mono text-lg text-success">{activeWebhooks.length}</span>
          </div>
          <div className="bg-void border border-zinc-900 p-3">
            <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">INACTIVE</span>
            <span className="font-mono text-lg text-zinc-600">{webhooks.length - activeWebhooks.length}</span>
          </div>
        </div>

        {/* Integration Info */}
        <div className="p-4 bg-void border border-zinc-900 mb-6">
          <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-2">
            INTEGRATION HIERARCHY
          </span>
          <div className="grid grid-cols-5 gap-4 text-[10px]">
            <div>
              <span className="text-terminal block mb-1">GOOGLE SHEETS</span>
              <span className="text-zinc-600">Hard truth source</span>
            </div>
            <div>
              <span className="text-violet-400 block mb-1">NOTION</span>
              <span className="text-zinc-600">Soft memory</span>
            </div>
            <div>
              <span className="text-blue-400 block mb-1">CLICKUP</span>
              <span className="text-zinc-600">Execution</span>
            </div>
            <div>
              <span className="text-success block mb-1">CALENDAR</span>
              <span className="text-zinc-600">Reality</span>
            </div>
            <div>
              <span className="text-warning block mb-1">DRIVE</span>
              <span className="text-zinc-600">Documents</span>
            </div>
          </div>
        </div>

        {/* Webhooks Grid */}
        <div className="grid grid-cols-2 gap-4">
          {webhooks.map((webhook) => (
            <WebhookCard
              key={webhook.id}
              webhook={webhook}
              onToggle={handleToggleWebhook}
              onDelete={handleDeleteWebhook}
            />
          ))}
          {webhooks.length === 0 && (
            <div className="col-span-2 text-center py-12 text-zinc-600 bg-void border border-zinc-900">
              <Webhook size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">No webhooks configured</p>
              <p className="text-[10px] mt-1 text-zinc-700">Add n8n webhook URLs to enable integrations</p>
            </div>
          )}
        </div>
      </div>

      {/* n8n Info */}
      <div className="p-4 border border-zinc-800 bg-obsidian">
        <h3 className="font-heading text-xs tracking-widest uppercase text-zinc-500 mb-3">
          n8n INTEGRATION NOTES
        </h3>
        <ul className="text-[10px] text-zinc-600 space-y-1">
          <li>• All integrations are managed through n8n workflows</li>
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
