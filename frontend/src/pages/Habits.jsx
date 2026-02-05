import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  Plus,
  Trash2,
  Check,
  X,
  Flame,
  AlertTriangle,
  TrendingDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getHabits, createHabit, logHabitCompletion, deleteHabit } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

const PressureCell = ({ habit, onComplete, onDelete }) => {
  const getPressureColor = () => {
    switch (habit.pressure_level) {
      case 'critical': return 'border-failure bg-failure/10 alert-critical';
      case 'high': return 'border-warning bg-warning/5';
      case 'normal': return 'border-zinc-700 bg-zinc-900/50';
      default: return 'border-zinc-800 bg-obsidian';
    }
  };

  const getStreakColor = () => {
    if (habit.current_streak >= 30) return 'text-terminal';
    if (habit.current_streak >= 7) return 'text-success';
    if (habit.current_streak > 0) return 'text-zinc-300';
    return 'text-failure';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, borderColor: 'rgba(139, 92, 246, 0.5)' }}
      className={cn(
        "p-4 border pressure-cell neon-accent relative overflow-hidden",
        getPressureColor()
      )}
    >
      {/* Scanline overlay for cyberpunk effect */}
      <div className="absolute inset-0 scanlines pointer-events-none opacity-30" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-heading text-sm uppercase tracking-wider text-zinc-200">
              {habit.name}
            </h3>
            <span className="text-[10px] text-zinc-600 uppercase">{habit.frequency}</span>
          </div>
          {habit.pressure_level === 'critical' && (
            <AlertTriangle size={14} className="text-failure animate-pulse" />
          )}
        </div>

        {/* Streak Display */}
        <div className="flex items-center gap-2 mb-4">
          <Flame size={16} className={getStreakColor()} />
          <span className={cn("font-mono text-2xl font-bold", getStreakColor())}>
            {habit.current_streak}
          </span>
          <span className="text-[10px] text-zinc-600 uppercase">day streak</span>
        </div>

        {/* Best Streak */}
        <div className="flex items-center justify-between text-xs mb-4">
          <span className="text-zinc-600">Best: {habit.best_streak} days</span>
          {habit.current_streak < habit.best_streak && habit.best_streak > 0 && (
            <span className="text-failure flex items-center gap-1">
              <TrendingDown size={10} />
              -{habit.best_streak - habit.current_streak}
            </span>
          )}
        </div>

        {/* Decay Rate */}
        <div className="h-1 bg-zinc-900 mb-4 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-violet-500 to-failure transition-all duration-300"
            style={{ width: `${habit.decay_rate * 100}%` }}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => onComplete(habit.id, true)}
            className="flex-1 bg-success/20 border border-success/50 text-success hover:bg-success/30 h-8"
            data-testid={`habit-complete-${habit.id}`}
          >
            <Check size={12} className="mr-1" />
            DONE
          </Button>
          <Button
            size="sm"
            onClick={() => onComplete(habit.id, false)}
            className="bg-failure/20 border border-failure/50 text-failure hover:bg-failure/30 h-8 px-2"
            data-testid={`habit-fail-${habit.id}`}
          >
            <X size={12} />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(habit.id)}
            className="text-zinc-600 hover:text-failure hover:bg-failure/10 h-8 px-2"
          >
            <Trash2 size={12} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

const Habits = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: '',
    description: '',
    frequency: 'daily',
    decay_rate: 0.1,
  });

  const fetchHabits = async () => {
    try {
      const response = await getHabits();
      setHabits(response.data);
    } catch (error) {
      toast.error('Failed to load habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const handleCreate = async () => {
    if (!newHabit.name) {
      toast.error('Habit name is required');
      return;
    }
    try {
      await createHabit(newHabit);
      toast.success('Habit created');
      setDialogOpen(false);
      setNewHabit({ name: '', description: '', frequency: 'daily', decay_rate: 0.1 });
      fetchHabits();
    } catch (error) {
      toast.error('Failed to create habit');
    }
  };

  const handleComplete = async (id, completed) => {
    try {
      await logHabitCompletion(id, completed);
      toast.success(completed ? 'Streak continued!' : 'Streak broken');
      fetchHabits();
    } catch (error) {
      toast.error('Failed to log habit');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteHabit(id);
      toast.success('Habit deleted');
      fetchHabits();
    } catch (error) {
      toast.error('Failed to delete habit');
    }
  };

  const criticalHabits = habits.filter(h => h.pressure_level === 'critical' || h.pressure_level === 'high');
  const totalStreak = habits.reduce((sum, h) => sum + h.current_streak, 0);
  const avgStreak = habits.length > 0 ? totalStreak / habits.length : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING PRESSURE GRID...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="habits-pressure-grid">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            PRESSURE GRID
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Habit tracking • Streak maintenance • Decay prevention
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-violet-900 bg-violet-900/10 hover:bg-violet-900/20 text-violet-400"
              data-testid="add-habit"
            >
              <Plus size={14} className="mr-2" />
              NEW HABIT
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-obsidian border-zinc-800">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase text-violet-400">
                NEW HABIT
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Habit name"
                value={newHabit.name}
                onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                className="bg-void border-zinc-800 font-mono"
              />
              <Input
                placeholder="Description (optional)"
                value={newHabit.description}
                onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                className="bg-void border-zinc-800 font-mono"
              />
              <Select
                value={newHabit.frequency}
                onValueChange={(v) => setNewHabit({ ...newHabit, frequency: v })}
              >
                <SelectTrigger className="bg-void border-zinc-800">
                  <SelectValue placeholder="Frequency" />
                </SelectTrigger>
                <SelectContent className="bg-obsidian border-zinc-800">
                  <SelectItem value="daily">DAILY</SelectItem>
                  <SelectItem value="weekly">WEEKLY</SelectItem>
                  <SelectItem value="monthly">MONTHLY</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleCreate}
                className="w-full bg-violet-600 text-white hover:bg-violet-500"
              >
                CREATE HABIT
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Banner */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            TOTAL HABITS
          </span>
          <span className="font-mono text-xl font-bold text-foreground">
            {habits.length}
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            AVG STREAK
          </span>
          <span className="font-mono text-xl font-bold text-terminal">
            {avgStreak.toFixed(1)}d
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            TOTAL STREAK
          </span>
          <span className="font-mono text-xl font-bold text-success">
            {totalStreak}d
          </span>
        </div>
        <div className={cn(
          "bg-obsidian border p-3",
          criticalHabits.length > 0 ? "border-failure bg-failure/5" : "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            AT RISK
          </span>
          <span className={cn(
            "font-mono text-xl font-bold",
            criticalHabits.length > 0 ? "text-failure" : "text-zinc-600"
          )}>
            {criticalHabits.length}
          </span>
        </div>
      </div>

      {/* Critical Alert */}
      {criticalHabits.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border border-failure bg-failure/5 flex items-center gap-4 alert-critical"
        >
          <AlertTriangle size={18} className="text-failure" />
          <div className="flex-1">
            <span className="font-mono text-xs text-failure uppercase">
              {criticalHabits.length} HABIT{criticalHabits.length > 1 ? 'S' : ''} AT CRITICAL PRESSURE • 
              IMMEDIATE ACTION REQUIRED
            </span>
          </div>
        </motion.div>
      )}

      {/* Pressure Grid */}
      <div className="grid grid-cols-3 gap-4">
        {habits.map((habit) => (
          <PressureCell
            key={habit.id}
            habit={habit}
            onComplete={handleComplete}
            onDelete={handleDelete}
          />
        ))}
        {habits.length === 0 && (
          <div className="col-span-3 text-center py-16 text-zinc-600">
            <Target size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-mono text-sm">NO HABITS CONFIGURED</p>
            <p className="text-xs mt-2">Add habits to begin tracking</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Habits;
