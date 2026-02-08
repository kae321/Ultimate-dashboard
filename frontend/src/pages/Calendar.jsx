import { useState, useEffect, useMemo } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getTasks, createTask, updateTaskStatus } from '@/lib/api';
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
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

// Today's Tasks List
const TodaysTasks = ({ tasks, onComplete }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todaysTasks = tasks.filter(task => {
    if (!task.due_date) return false;
    const taskDate = new Date(task.due_date);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate.getTime() === today.getTime();
  });

  const pendingTasks = todaysTasks.filter(t => t.status !== 'completed');
  const completedTasks = todaysTasks.filter(t => t.status === 'completed');

  return (
    <div className="glass-card p-4 h-full">
      <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4 flex items-center gap-2">
        <Clock size={14} />
        TODAY'S TASKS ({todaysTasks.length})
      </h3>
      
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {pendingTasks.map((task) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "p-3 border flex items-center gap-3 cursor-pointer transition-colors",
              task.priority === 'critical' ? 'border-pink-500/30 bg-pink-500/5' :
              task.priority === 'high' ? 'border-amber-500/30 bg-amber-500/5' :
              'border-zinc-800 bg-zinc-900/30',
              "hover:border-cyan-500/30"
            )}
            onClick={() => onComplete(task.id)}
          >
            <div className={cn(
              "w-4 h-4 border flex items-center justify-center",
              task.status === 'completed' ? 'border-green-500 bg-green-500/20' : 'border-zinc-700'
            )}>
              {task.status === 'completed' && <CheckCircle size={12} className="text-green-400" />}
            </div>
            <div className="flex-1">
              <span className={cn(
                "text-sm",
                task.status === 'completed' ? 'text-zinc-500 line-through' : 'text-zinc-200'
              )}>
                {task.title}
              </span>
              {task.estimated_hours && (
                <span className="text-[10px] text-zinc-600 ml-2">
                  {task.estimated_hours}h
                </span>
              )}
            </div>
            <span className={cn(
              "text-[10px] uppercase px-2 py-0.5",
              task.priority === 'critical' ? 'bg-pink-500/20 text-pink-400' :
              task.priority === 'high' ? 'bg-amber-500/20 text-amber-400' :
              task.priority === 'medium' ? 'bg-zinc-700 text-zinc-300' :
              'bg-zinc-800 text-zinc-500'
            )}>
              {task.priority}
            </span>
          </motion.div>
        ))}
        
        {completedTasks.length > 0 && (
          <div className="pt-4 border-t border-zinc-800 mt-4">
            <span className="text-[10px] text-zinc-600 uppercase tracking-widest mb-2 block">
              COMPLETED ({completedTasks.length})
            </span>
            {completedTasks.map((task) => (
              <div
                key={task.id}
                className="p-2 flex items-center gap-3 opacity-50"
              >
                <CheckCircle size={14} className="text-green-400" />
                <span className="text-sm text-zinc-500 line-through">{task.title}</span>
              </div>
            ))}
          </div>
        )}

        {todaysTasks.length === 0 && (
          <div className="text-center py-8 text-zinc-600 text-sm">
            No tasks scheduled for today
          </div>
        )}
      </div>
    </div>
  );
};

const Calendar = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    due_date: new Date().toISOString().split('T')[0],
    priority: 'medium',
    estimated_hours: '1',
  });

  const fetchTasks = async () => {
    try {
      const response = await getTasks();
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreate = async () => {
    if (!newTask.title) {
      toast.error('Task title is required');
      return;
    }
    try {
      await createTask({
        ...newTask,
        estimated_hours: parseFloat(newTask.estimated_hours) || 1,
      });
      toast.success('Task created');
      setDialogOpen(false);
      setNewTask({ title: '', due_date: new Date().toISOString().split('T')[0], priority: 'medium', estimated_hours: '1' });
      fetchTasks();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const handleComplete = async (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await updateTaskStatus(id, newStatus);
      toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  // Convert tasks to calendar events
  const events = useMemo(() => {
    return tasks
      .filter(task => task.due_date)
      .map(task => ({
        id: task.id,
        title: task.title,
        start: new Date(task.due_date),
        end: new Date(task.due_date),
        allDay: true,
        resource: task,
      }));
  }, [tasks]);

  // Custom event styling
  const eventStyleGetter = (event) => {
    const task = event.resource;
    let backgroundColor = 'rgba(0, 255, 249, 0.2)';
    let borderColor = '#00fff9';
    
    if (task.priority === 'critical') {
      backgroundColor = 'rgba(236, 72, 153, 0.2)';
      borderColor = '#ec4899';
    } else if (task.priority === 'high') {
      backgroundColor = 'rgba(245, 158, 11, 0.2)';
      borderColor = '#f59e0b';
    }
    
    if (task.status === 'completed') {
      backgroundColor = 'rgba(34, 197, 94, 0.2)';
      borderColor = '#22c55e';
    }

    return {
      style: {
        backgroundColor,
        borderLeft: `3px solid ${borderColor}`,
        borderTop: 'none',
        borderRight: 'none',
        borderBottom: 'none',
        borderRadius: 0,
        color: '#E4E4E7',
        fontSize: '11px',
        fontFamily: 'JetBrains Mono',
      }
    };
  };

  const pendingToday = tasks.filter(t => {
    if (!t.due_date || t.status === 'completed') return false;
    const today = new Date();
    const taskDate = new Date(t.due_date);
    return taskDate.toDateString() === today.toDateString();
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING CALENDAR...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="calendar-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-cyan">
            CALENDAR
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Daily schedule • Task timeline • Time management
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="liquid-btn text-cyan-400" data-testid="add-calendar-task">
              <Plus size={14} className="mr-2" />
              ADD TASK
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-cyan-500/20">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase neon-text-cyan">
                NEW TASK
              </DialogTitle>
              <DialogDescription className="text-zinc-500 text-xs">
                Schedule a new task
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Task title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <Input
                type="date"
                value={newTask.due_date}
                onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <div className="grid grid-cols-2 gap-4">
                <Select
                  value={newTask.priority}
                  onValueChange={(v) => setNewTask({ ...newTask, priority: v })}
                >
                  <SelectTrigger className="glass-card border-cyan-500/20">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-cyan-500/20">
                    <SelectItem value="critical">CRITICAL</SelectItem>
                    <SelectItem value="high">HIGH</SelectItem>
                    <SelectItem value="medium">MEDIUM</SelectItem>
                    <SelectItem value="low">LOW</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Hours"
                  type="number"
                  value={newTask.estimated_hours}
                  onChange={(e) => setNewTask({ ...newTask, estimated_hours: e.target.value })}
                  className="glass-card border-cyan-500/20 font-mono"
                />
              </div>
              <Button
                onClick={handleCreate}
                className="w-full bg-cyan-500 text-black hover:bg-cyan-400 font-heading tracking-wider"
              >
                CREATE TASK
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">TOTAL TASKS</span>
          <span className="font-mono text-2xl font-bold text-foreground">{tasks.length}</span>
        </div>
        <div className={cn(
          "glass-card p-4",
          pendingToday.length > 0 && "border-cyan-500/30 neon-glow-cyan"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">TODAY</span>
          <span className="font-mono text-2xl font-bold text-cyan-400">{pendingToday.length}</span>
        </div>
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">COMPLETED</span>
          <span className="font-mono text-2xl font-bold text-green-400">
            {tasks.filter(t => t.status === 'completed').length}
          </span>
        </div>
        <div className={cn(
          "glass-card p-4",
          tasks.filter(t => t.status === 'overdue').length > 0 && "border-pink-500/30"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">OVERDUE</span>
          <span className={cn(
            "font-mono text-2xl font-bold",
            tasks.filter(t => t.status === 'overdue').length > 0 ? "text-pink-400" : "text-zinc-600"
          )}>
            {tasks.filter(t => t.status === 'overdue').length}
          </span>
        </div>
      </div>

      {/* Pending Today Alert */}
      {pendingToday.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 glass-card border-cyan-500/30 flex items-center gap-4 neon-border-pulse"
        >
          <CalendarDays size={18} className="text-cyan-400" />
          <span className="font-mono text-xs text-cyan-400 uppercase">
            {pendingToday.length} TASK{pendingToday.length > 1 ? 'S' : ''} SCHEDULED FOR TODAY
          </span>
        </motion.div>
      )}

      {/* Calendar and Today's Tasks */}
      <div className="grid grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="col-span-2 glass-card p-4" style={{ minHeight: 500 }}>
          <BigCalendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 500 }}
            eventPropGetter={eventStyleGetter}
            views={['month', 'week', 'day']}
            defaultView="month"
            onSelectEvent={(event) => handleComplete(event.id)}
          />
        </div>

        {/* Today's Tasks */}
        <div className="col-span-1">
          <TodaysTasks tasks={tasks} onComplete={handleComplete} />
        </div>
      </div>
    </div>
  );
};

export default Calendar;
