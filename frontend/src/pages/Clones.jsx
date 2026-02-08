import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  Plus,
  Trash2,
  Power,
  Activity,
  Brain,
  Shield,
  Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getClones, createClone, toggleClone, deleteClone } from '@/lib/api';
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

const roleIcons = {
  behavioral_analyst: Brain,
  task_optimizer: Activity,
  schedule_guardian: Shield,
  habit_enforcer: Eye,
  finance_monitor: Activity,
};

const roleColors = {
  behavioral_analyst: 'text-violet-400 bg-violet-900/20 border-violet-900/50',
  task_optimizer: 'text-blue-400 bg-blue-900/20 border-blue-900/50',
  schedule_guardian: 'text-green-400 bg-green-900/20 border-green-900/50',
  habit_enforcer: 'text-amber-400 bg-amber-900/20 border-amber-900/50',
  finance_monitor: 'text-cyan-400 bg-cyan-900/20 border-cyan-900/50',
};

const CloneCard = ({ clone, onToggle, onDelete }) => {
  const Icon = roleIcons[clone.role] || Bot;
  const colorClass = roleColors[clone.role] || 'text-zinc-400 bg-zinc-900/20 border-zinc-800';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "glass-card p-4 relative overflow-hidden",
        clone.is_active ? "border-zinc-700" : "border-zinc-900 opacity-60"
      )}
    >
      {/* Active glow */}
      {clone.is_active && (
        <div className="absolute top-0 right-0 w-2 h-2 bg-green-400 m-2" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-2 border", colorClass)}>
          <Icon size={18} />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggle(clone.id)}
            className={cn(
              "p-1.5 border transition-colors",
              clone.is_active 
                ? "border-green-500/50 bg-green-500/10 text-green-400 hover:bg-green-500/20"
                : "border-zinc-800 text-zinc-600 hover:text-zinc-400"
            )}
            data-testid={`clone-toggle-${clone.id}`}
          >
            <Power size={12} />
          </button>
          <button
            onClick={() => onDelete(clone.id)}
            className="p-1.5 border border-zinc-800 text-zinc-600 hover:text-pink-400 hover:border-pink-500/50 hover:bg-pink-500/10 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="mb-4">
        <h3 className="font-heading text-sm uppercase tracking-wider text-foreground mb-1">
          {clone.name}
        </h3>
        <span className={cn(
          "text-[10px] uppercase px-2 py-0.5 inline-block",
          colorClass
        )}>
          {clone.role.replace(/_/g, ' ')}
        </span>
      </div>

      {clone.description && (
        <p className="text-xs text-zinc-500 mb-4 line-clamp-2">
          {clone.description}
        </p>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 pt-4 border-t border-zinc-900">
        <div>
          <span className="text-[10px] text-zinc-600 block">STATUS</span>
          <span className={cn(
            "font-mono text-xs",
            clone.is_active ? "text-green-400" : "text-zinc-600"
          )}>
            {clone.is_active ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-600 block">PERFORMANCE</span>
          <span className={cn(
            "font-mono text-xs",
            clone.performance_score >= 80 ? 'text-green-400' :
            clone.performance_score >= 50 ? 'text-amber-400' :
            'text-pink-400'
          )}>
            {clone.performance_score || 100}%
          </span>
        </div>
      </div>

      {/* Last Action */}
      {clone.last_action && (
        <div className="mt-3 pt-3 border-t border-zinc-900">
          <span className="text-[10px] text-zinc-600 block mb-1">LAST ACTION</span>
          <p className="text-xs text-zinc-500 truncate">{clone.last_action}</p>
        </div>
      )}
    </motion.div>
  );
};

const Clones = () => {
  const [clones, setClones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newClone, setNewClone] = useState({
    name: '',
    role: 'behavioral_analyst',
    description: '',
  });

  const fetchClones = async () => {
    try {
      const response = await getClones();
      setClones(response.data);
    } catch (error) {
      toast.error('Failed to load clones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClones();
  }, []);

  const handleCreate = async () => {
    if (!newClone.name) {
      toast.error('Clone name is required');
      return;
    }
    try {
      await createClone(newClone);
      toast.success('Clone created');
      setDialogOpen(false);
      setNewClone({ name: '', role: 'behavioral_analyst', description: '' });
      fetchClones();
    } catch (error) {
      toast.error('Failed to create clone');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleClone(id);
      toast.success('Clone status updated');
      fetchClones();
    } catch (error) {
      toast.error('Failed to toggle clone');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteClone(id);
      toast.success('Clone deleted');
      fetchClones();
    } catch (error) {
      toast.error('Failed to delete clone');
    }
  };

  const activeClones = clones.filter(c => c.is_active);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING CLONE DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="clones-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            PERSONAL CLONES
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            AI agents • Behavioral analysis • Automated enforcement
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-violet-900 bg-violet-900/10 hover:bg-violet-900/20 text-violet-400"
              data-testid="add-clone"
            >
              <Plus size={14} className="mr-2" />
              NEW CLONE
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#0A0A14] border-zinc-800">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase text-violet-400">
                CREATE CLONE
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Clone name"
                value={newClone.name}
                onChange={(e) => setNewClone({ ...newClone, name: e.target.value })}
                className="bg-zinc-950 border-zinc-800 font-mono"
              />
              <Select
                value={newClone.role}
                onValueChange={(v) => setNewClone({ ...newClone, role: v })}
              >
                <SelectTrigger className="bg-zinc-950 border-zinc-800">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent className="bg-[#0A0A14] border-zinc-800">
                  <SelectItem value="behavioral_analyst">BEHAVIORAL ANALYST</SelectItem>
                  <SelectItem value="task_optimizer">TASK OPTIMIZER</SelectItem>
                  <SelectItem value="schedule_guardian">SCHEDULE GUARDIAN</SelectItem>
                  <SelectItem value="habit_enforcer">HABIT ENFORCER</SelectItem>
                  <SelectItem value="finance_monitor">FINANCE MONITOR</SelectItem>
                </SelectContent>
              </Select>
              <Textarea
                placeholder="Description (optional)"
                value={newClone.description}
                onChange={(e) => setNewClone({ ...newClone, description: e.target.value })}
                className="bg-zinc-950 border-zinc-800 font-mono"
              />
              <Button
                onClick={handleCreate}
                className="w-full bg-violet-600 text-white hover:bg-violet-500"
              >
                CREATE CLONE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-[#0A0A14] border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">TOTAL CLONES</span>
          <span className="font-mono text-xl font-bold text-foreground">{clones.length}</span>
        </div>
        <div className="bg-[#0A0A14] border border-green-500/30 bg-green-500/5 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">ACTIVE</span>
          <span className="font-mono text-xl font-bold text-green-400">{activeClones.length}</span>
        </div>
        <div className="bg-[#0A0A14] border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">INACTIVE</span>
          <span className="font-mono text-xl font-bold text-zinc-600">{clones.length - activeClones.length}</span>
        </div>
        <div className="bg-[#0A0A14] border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">AVG PERFORMANCE</span>
          <span className="font-mono text-xl font-bold text-cyan-400">
            {clones.length > 0 
              ? Math.round(clones.reduce((sum, c) => sum + (c.performance_score || 100), 0) / clones.length)
              : 0}%
          </span>
        </div>
      </div>

      {/* Clone Grid */}
      <div className="grid grid-cols-3 gap-4">
        {clones.map((clone) => (
          <CloneCard
            key={clone.id}
            clone={clone}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
        {clones.length === 0 && (
          <div className="col-span-3 text-center py-16 text-zinc-600 bg-[#0A0A14] border border-zinc-800">
            <Bot size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-mono text-sm">NO CLONES DEPLOYED</p>
            <p className="text-xs mt-2">Create clones to automate analysis and enforcement</p>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-[#0A0A14] border border-zinc-800 p-4">
        <h3 className="font-heading text-xs tracking-widest uppercase text-zinc-500 mb-3">
          CLONE ROLES
        </h3>
        <div className="grid grid-cols-5 gap-4 text-xs">
          <div>
            <Brain size={14} className="text-violet-400 mb-1" />
            <span className="text-zinc-400">Behavioral Analyst</span>
            <p className="text-zinc-600 mt-1">Monitors patterns and predicts behavior</p>
          </div>
          <div>
            <Activity size={14} className="text-blue-400 mb-1" />
            <span className="text-zinc-400">Task Optimizer</span>
            <p className="text-zinc-600 mt-1">Prioritizes and schedules tasks</p>
          </div>
          <div>
            <Shield size={14} className="text-green-400 mb-1" />
            <span className="text-zinc-400">Schedule Guardian</span>
            <p className="text-zinc-600 mt-1">Protects time blocks and enforces boundaries</p>
          </div>
          <div>
            <Eye size={14} className="text-amber-400 mb-1" />
            <span className="text-zinc-400">Habit Enforcer</span>
            <p className="text-zinc-600 mt-1">Tracks habits and prevents decay</p>
          </div>
          <div>
            <Activity size={14} className="text-cyan-400 mb-1" />
            <span className="text-zinc-400">Finance Monitor</span>
            <p className="text-zinc-600 mt-1">Tracks spending and alerts on anomalies</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Clones;
