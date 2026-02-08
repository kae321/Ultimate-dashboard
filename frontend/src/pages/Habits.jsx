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
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ResponsiveRadar } from '@nivo/radar';
import { ResponsiveSunburst } from '@nivo/sunburst';

// Radar Chart for Habits Overview
const HabitsRadar = ({ habits }) => {
  if (habits.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
        Add habits to see radar visualization
      </div>
    );
  }

  const data = habits.slice(0, 8).map(h => ({
    habit: h.name.substring(0, 12),
    streak: Math.min(h.current_streak, 100),
    best: Math.min(h.best_streak, 100),
    consistency: Math.min((h.current_streak / Math.max(h.best_streak, 1)) * 100, 100)
  }));

  return (
    <ResponsiveRadar
      data={data}
      keys={['streak', 'best', 'consistency']}
      indexBy="habit"
      maxValue={100}
      margin={{ top: 30, right: 60, bottom: 30, left: 60 }}
      curve="linearClosed"
      borderWidth={2}
      borderColor={{ from: 'color' }}
      gridLevels={5}
      gridShape="circular"
      gridLabelOffset={16}
      enableDots={true}
      dotSize={8}
      dotColor={{ theme: 'background' }}
      dotBorderWidth={2}
      dotBorderColor={{ from: 'color' }}
      colors={['#00fff9', '#ff00ff', '#EAB308']}
      fillOpacity={0.15}
      blendMode="screen"
      animate={true}
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 10 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

// Sunburst Chart for Habit Categories
const HabitsSunburst = ({ habits }) => {
  if (habits.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
        Add habits to see sunburst visualization
      </div>
    );
  }

  const data = {
    name: 'habits',
    children: [
      {
        name: 'Daily',
        children: habits.filter(h => h.frequency === 'daily').map(h => ({
          name: h.name,
          value: Math.max(h.current_streak, 1)
        }))
      },
      {
        name: 'Weekly',
        children: habits.filter(h => h.frequency === 'weekly').map(h => ({
          name: h.name,
          value: Math.max(h.current_streak, 1)
        }))
      },
      {
        name: 'Monthly',
        children: habits.filter(h => h.frequency === 'monthly').map(h => ({
          name: h.name,
          value: Math.max(h.current_streak, 1)
        }))
      }
    ].filter(c => c.children.length > 0)
  };

  if (data.children.length === 0) {
    data.children = [{ name: 'No habits', value: 1 }];
  }

  return (
    <ResponsiveSunburst
      data={data}
      margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
      id="name"
      value="value"
      cornerRadius={2}
      borderWidth={1}
      borderColor={{ theme: 'background' }}
      colors={['#00fff9', '#ff00ff', '#bf00ff', '#EAB308']}
      childColor={{ from: 'color', modifiers: [['brighter', 0.3]] }}
      enableArcLabels={true}
      arcLabelsSkipAngle={10}
      arcLabelsTextColor="#E4E4E7"
      theme={{
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

const PressureCell = ({ habit, onComplete, onDelete }) => {
  const getPressureColor = () => {
    switch (habit.pressure_level) {
      case 'critical': return 'border-pink-500/50 neon-glow-pink';
      case 'high': return 'border-amber-500/30';
      case 'normal': return 'border-cyan-500/20';
      default: return 'border-zinc-800';
    }
  };

  const getStreakColor = () => {
    if (habit.current_streak >= 30) return 'text-cyan-400 neon-text-cyan';
    if (habit.current_streak >= 7) return 'text-green-400';
    if (habit.current_streak > 0) return 'text-zinc-300';
    return 'text-pink-400';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className={cn(
        "p-4 glass-card pressure-cell relative overflow-hidden",
        getPressureColor()
      )}
    >
      {/* Scanline overlay for cyberpunk effect */}
      <div className="absolute inset-0 scanlines pointer-events-none opacity-20" />
      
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
            <AlertTriangle size={14} className="text-pink-400 animate-pulse" />
          )}
        </div>

        {/* Streak Display */}
        <div className="flex items-center gap-2 mb-4">
          <Flame size={18} className={getStreakColor()} />
          <span className={cn("font-mono text-3xl font-bold", getStreakColor())}>
            {habit.current_streak}
          </span>
          <span className="text-[10px] text-zinc-600 uppercase">day streak</span>
        </div>

        {/* Best Streak */}
        <div className="flex items-center justify-between text-xs mb-4">
          <span className="text-zinc-600">Best: {habit.best_streak} days</span>
          {habit.current_streak < habit.best_streak && habit.best_streak > 0 && (
            <span className="text-pink-400 font-mono">
              -{habit.best_streak - habit.current_streak}
            </span>
          )}
        </div>

        {/* Decay Rate - Neon gradient */}
        <div className="h-1 bg-zinc-900 mb-4 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-pink-500 transition-all duration-300"
            style={{ width: `${Math.min(habit.decay_rate * 100, 100)}%` }}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => onComplete(habit.id, true)}
            className="flex-1 bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30 h-8"
            data-testid={`habit-complete-${habit.id}`}
          >
            <Check size={12} className="mr-1" />
            DONE
          </Button>
          <Button
            size="sm"
            onClick={() => onComplete(habit.id, false)}
            className="bg-pink-500/20 border border-pink-500/50 text-pink-400 hover:bg-pink-500/30 h-8 px-2"
            data-testid={`habit-fail-${habit.id}`}
          >
            <X size={12} />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(habit.id)}
            className="text-zinc-600 hover:text-pink-400 hover:bg-pink-500/10 h-8 px-2"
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
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING PRESSURE GRID...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="habits-pressure-grid">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-pink">
            PRESSURE GRID
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Habit tracking • Streak maintenance • Decay prevention
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="liquid-btn text-pink-400 hover:text-pink-300 border-pink-500/30"
              data-testid="add-habit"
            >
              <Plus size={14} className="mr-2" />
              NEW HABIT
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-pink-500/20">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase neon-text-pink">
                NEW HABIT
              </DialogTitle>
              <DialogDescription className="text-zinc-500 text-xs">
                Create a new habit to track
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Habit name"
                value={newHabit.name}
                onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                className="glass-card border-pink-500/20 font-mono"
              />
              <Input
                placeholder="Description (optional)"
                value={newHabit.description}
                onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                className="glass-card border-pink-500/20 font-mono"
              />
              <Select
                value={newHabit.frequency}
                onValueChange={(v) => setNewHabit({ ...newHabit, frequency: v })}
              >
                <SelectTrigger className="glass-card border-pink-500/20">
                  <SelectValue placeholder="Frequency" />
                </SelectTrigger>
                <SelectContent className="glass-card border-pink-500/20">
                  <SelectItem value="daily">DAILY</SelectItem>
                  <SelectItem value="weekly">WEEKLY</SelectItem>
                  <SelectItem value="monthly">MONTHLY</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleCreate}
                className="w-full bg-pink-500 text-white hover:bg-pink-400 font-heading tracking-wider"
              >
                CREATE HABIT
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Banner */}
      <div className="grid grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            TOTAL HABITS
          </span>
          <span className="font-mono text-2xl font-bold text-foreground">
            {habits.length}
          </span>
        </div>
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            AVG STREAK
          </span>
          <span className="font-mono text-2xl font-bold text-cyan-400 neon-text-cyan">
            {avgStreak.toFixed(1)}d
          </span>
        </div>
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            TOTAL STREAK
          </span>
          <span className="font-mono text-2xl font-bold text-green-400">
            {totalStreak}d
          </span>
        </div>
        <div className={cn(
          "glass-card p-4",
          criticalHabits.length > 0 && "border-pink-500/30 neon-glow-pink"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">
            AT RISK
          </span>
          <span className={cn(
            "font-mono text-2xl font-bold",
            criticalHabits.length > 0 ? "text-pink-400" : "text-zinc-600"
          )}>
            {criticalHabits.length}
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Radar Chart */}
        <div className="glass-card p-4">
          <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4">
            HABITS RADAR
          </h3>
          <div className="h-64">
            <HabitsRadar habits={habits} />
          </div>
        </div>

        {/* Sunburst Chart */}
        <div className="glass-card p-4">
          <h3 className="font-heading text-xs uppercase tracking-widest text-pink-400 mb-4">
            HABITS SUNBURST
          </h3>
          <div className="h-64">
            <HabitsSunburst habits={habits} />
          </div>
        </div>
      </div>

      {/* Critical Alert */}
      {criticalHabits.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 glass-card border-pink-500/30 flex items-center gap-4 critical-pulse"
        >
          <AlertTriangle size={18} className="text-pink-400" />
          <div className="flex-1">
            <span className="font-mono text-xs text-pink-400 uppercase">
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
          <div className="col-span-3 text-center py-16 glass-card">
            <Target size={48} className="mx-auto mb-4 text-pink-500/30" />
            <p className="font-mono text-sm text-zinc-500">NO HABITS CONFIGURED</p>
            <p className="text-xs mt-2 text-zinc-600">Add habits to begin tracking</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Habits;
