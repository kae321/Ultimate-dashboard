import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Rocket,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Target,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getStartups, createStartup, updateStartupDecision, deleteStartup } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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

const StatusLight = ({ status }) => {
  const getConfig = () => {
    switch (status) {
      case 'go': return { color: 'bg-success', glow: 'shadow-[0_0_10px_rgba(5,150,105,0.5)]', label: 'GO' };
      case 'no_go': return { color: 'bg-failure', glow: 'shadow-[0_0_10px_rgba(239,68,68,0.5)]', label: 'NO-GO' };
      case 'kill': return { color: 'bg-failure', glow: 'shadow-[0_0_10px_rgba(239,68,68,0.5)]', label: 'KILL' };
      case 'pivot': return { color: 'bg-warning', glow: 'shadow-[0_0_10px_rgba(245,158,11,0.5)]', label: 'PIVOT' };
      case 'proceed': return { color: 'bg-success', glow: 'shadow-[0_0_10px_rgba(5,150,105,0.5)]', label: 'PROCEED' };
      default: return { color: 'bg-warning animate-pulse', glow: '', label: 'PENDING' };
    }
  };
  
  const config = getConfig();
  
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-3 h-3", config.color, config.glow)} />
      <span className={cn(
        "font-heading text-xs tracking-widest",
        status === 'go' || status === 'proceed' ? 'text-success' :
        status === 'no_go' || status === 'kill' ? 'text-failure' :
        status === 'pivot' ? 'text-warning' :
        'text-warning'
      )}>
        {config.label}
      </span>
    </div>
  );
};

const StartupCard = ({ startup, onDecision, onDelete }) => {
  const getStatusBadge = () => {
    const statusColors = {
      ideation: 'bg-zinc-800 text-zinc-400',
      validation: 'bg-blue-900/30 text-blue-400',
      building: 'bg-violet-900/30 text-violet-400',
      scaling: 'bg-success/20 text-success',
      pivot: 'bg-warning/20 text-warning',
      kill: 'bg-failure/20 text-failure',
    };
    return statusColors[startup.status] || statusColors.ideation;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-obsidian border border-zinc-800 p-4 relative",
        startup.go_no_go === 'pending' && "border-warning/30"
      )}
    >
      {/* Grid overlay for military ops feel */}
      <div className="absolute inset-0 grid-overlay opacity-20 pointer-events-none" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-heading text-lg uppercase tracking-wider text-foreground">
              {startup.name}
            </h3>
            <span className={cn("text-[10px] uppercase px-2 py-0.5 mt-1 inline-block", getStatusBadge())}>
              {startup.status}
            </span>
          </div>
          <StatusLight status={startup.go_no_go} />
        </div>

        {/* Description */}
        {startup.description && (
          <p className="text-xs text-zinc-500 mb-4 line-clamp-2">
            {startup.description}
          </p>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-void p-2 text-center">
            <span className="text-[10px] text-zinc-600 block">BURN RATE</span>
            <span className="font-mono text-sm text-warning">${startup.burn_rate?.toLocaleString() || 0}</span>
          </div>
          <div className="bg-void p-2 text-center">
            <span className="text-[10px] text-zinc-600 block">RUNWAY</span>
            <span className={cn(
              "font-mono text-sm",
              startup.runway_months < 3 ? 'text-failure' :
              startup.runway_months < 6 ? 'text-warning' :
              'text-success'
            )}>
              {startup.runway_months || 0}mo
            </span>
          </div>
          <div className="bg-void p-2 text-center">
            <span className="text-[10px] text-zinc-600 block">KPI SCORE</span>
            <span className={cn(
              "font-mono text-sm",
              startup.kpi_score < 50 ? 'text-failure' :
              startup.kpi_score < 75 ? 'text-warning' :
              'text-success'
            )}>
              {startup.kpi_score || 0}%
            </span>
          </div>
        </div>

        {/* Decision Buttons */}
        <div className="flex items-center gap-2 pt-4 border-t border-zinc-900">
          <Button
            size="sm"
            onClick={() => onDecision(startup.id, 'go')}
            className="flex-1 bg-success/20 border border-success/50 text-success hover:bg-success/30 h-8"
            data-testid={`startup-go-${startup.id}`}
          >
            <CheckCircle size={12} className="mr-1" />
            GO
          </Button>
          <Button
            size="sm"
            onClick={() => onDecision(startup.id, 'pivot')}
            className="flex-1 bg-warning/20 border border-warning/50 text-warning hover:bg-warning/30 h-8"
          >
            <Target size={12} className="mr-1" />
            PIVOT
          </Button>
          <Button
            size="sm"
            onClick={() => onDecision(startup.id, 'kill')}
            className="flex-1 bg-failure/20 border border-failure/50 text-failure hover:bg-failure/30 h-8"
          >
            <XCircle size={12} className="mr-1" />
            KILL
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(startup.id)}
            className="text-zinc-600 hover:text-failure hover:bg-failure/10 h-8 px-2"
          >
            <Trash2 size={12} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

const Startups = () => {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newStartup, setNewStartup] = useState({
    name: '',
    description: '',
    status: 'ideation',
    burn_rate: '',
    runway_months: '',
  });

  const fetchStartups = async () => {
    try {
      const response = await getStartups();
      setStartups(response.data);
    } catch (error) {
      toast.error('Failed to load startups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStartups();
  }, []);

  const handleCreate = async () => {
    if (!newStartup.name) {
      toast.error('Startup name is required');
      return;
    }
    try {
      await createStartup({
        ...newStartup,
        burn_rate: parseFloat(newStartup.burn_rate) || 0,
        runway_months: parseFloat(newStartup.runway_months) || 0,
      });
      toast.success('Startup created');
      setDialogOpen(false);
      setNewStartup({ name: '', description: '', status: 'ideation', burn_rate: '', runway_months: '' });
      fetchStartups();
    } catch (error) {
      toast.error('Failed to create startup');
    }
  };

  const handleDecision = async (id, decision) => {
    try {
      await updateStartupDecision(id, decision);
      toast.success(`Decision: ${decision.toUpperCase()}`);
      fetchStartups();
    } catch (error) {
      toast.error('Failed to update decision');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteStartup(id);
      toast.success('Startup deleted');
      fetchStartups();
    } catch (error) {
      toast.error('Failed to delete startup');
    }
  };

  const pendingCount = startups.filter(s => s.go_no_go === 'pending').length;
  const activeCount = startups.filter(s => !['kill', 'pivot'].includes(s.status)).length;
  const totalBurnRate = startups.reduce((sum, s) => sum + (s.burn_rate || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING OPERATIONS DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="startups-ops-room">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            OPERATIONS ROOM
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Startup command • GO/NO-GO decisions • Portfolio management
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300"
              data-testid="add-startup"
            >
              <Plus size={14} className="mr-2" />
              NEW VENTURE
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-obsidian border-zinc-800">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase text-foreground">
                NEW VENTURE
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Venture name"
                value={newStartup.name}
                onChange={(e) => setNewStartup({ ...newStartup, name: e.target.value })}
                className="bg-void border-zinc-800 font-mono"
              />
              <Textarea
                placeholder="Description"
                value={newStartup.description}
                onChange={(e) => setNewStartup({ ...newStartup, description: e.target.value })}
                className="bg-void border-zinc-800 font-mono"
              />
              <Select
                value={newStartup.status}
                onValueChange={(v) => setNewStartup({ ...newStartup, status: v })}
              >
                <SelectTrigger className="bg-void border-zinc-800">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-obsidian border-zinc-800">
                  <SelectItem value="ideation">IDEATION</SelectItem>
                  <SelectItem value="validation">VALIDATION</SelectItem>
                  <SelectItem value="building">BUILDING</SelectItem>
                  <SelectItem value="scaling">SCALING</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Burn rate ($)"
                  type="number"
                  value={newStartup.burn_rate}
                  onChange={(e) => setNewStartup({ ...newStartup, burn_rate: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Input
                  placeholder="Runway (months)"
                  type="number"
                  value={newStartup.runway_months}
                  onChange={(e) => setNewStartup({ ...newStartup, runway_months: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
              </div>
              <Button
                onClick={handleCreate}
                className="w-full bg-foreground text-black hover:bg-zinc-200"
              >
                CREATE VENTURE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status Board */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            ACTIVE VENTURES
          </span>
          <span className="font-mono text-xl font-bold text-foreground">
            {activeCount}
          </span>
        </div>
        <div className={cn(
          "bg-obsidian border p-3",
          pendingCount > 0 ? "border-warning bg-warning/5" : "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            PENDING DECISIONS
          </span>
          <span className={cn(
            "font-mono text-xl font-bold",
            pendingCount > 0 ? "text-warning" : "text-zinc-600"
          )}>
            {pendingCount}
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            TOTAL BURN
          </span>
          <span className="font-mono text-xl font-bold text-warning">
            ${totalBurnRate.toLocaleString()}
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            PORTFOLIO
          </span>
          <span className="font-mono text-xl font-bold text-zinc-400">
            {startups.length}
          </span>
        </div>
      </div>

      {/* Pending Alert */}
      {pendingCount > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border border-warning bg-warning/5 flex items-center gap-4"
        >
          <Clock size={18} className="text-warning" />
          <div className="flex-1">
            <span className="font-mono text-xs text-warning uppercase">
              {pendingCount} VENTURE{pendingCount > 1 ? 'S' : ''} AWAITING GO/NO-GO DECISION
            </span>
          </div>
        </motion.div>
      )}

      {/* Ventures Grid */}
      <div className="grid grid-cols-2 gap-4">
        {startups.map((startup) => (
          <StartupCard
            key={startup.id}
            startup={startup}
            onDecision={handleDecision}
            onDelete={handleDelete}
          />
        ))}
        {startups.length === 0 && (
          <div className="col-span-2 text-center py-16 text-zinc-600">
            <Rocket size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-mono text-sm">NO VENTURES IN PORTFOLIO</p>
            <p className="text-xs mt-2">Add ventures to begin tracking</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Startups;
