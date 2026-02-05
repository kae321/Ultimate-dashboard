import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FolderKanban,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getProjects, createProject, deleteProject, getTasks, createTask, updateTaskStatus, deleteTask } from '@/lib/api';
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

const TaskItem = ({ task, onStatusChange, onDelete }) => {
  const getStatusColor = () => {
    switch (task.status) {
      case 'completed': return 'border-success/30 bg-success/5';
      case 'overdue': return 'border-failure alert-critical';
      case 'in_progress': return 'border-terminal/30 bg-terminal/5';
      default: return 'border-zinc-800';
    }
  };

  const getPriorityBadge = () => {
    const colors = {
      critical: 'bg-failure/20 text-failure',
      high: 'bg-warning/20 text-warning',
      medium: 'bg-zinc-700 text-zinc-300',
      low: 'bg-zinc-800 text-zinc-500',
    };
    return colors[task.priority] || colors.medium;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "p-3 border flex items-center gap-3 hover:bg-zinc-900/50 transition-colors",
        getStatusColor()
      )}
    >
      <button
        onClick={() => onStatusChange(task.id, task.status === 'completed' ? 'pending' : 'completed')}
        className={cn(
          "w-5 h-5 border flex items-center justify-center transition-colors",
          task.status === 'completed' ? 'border-success bg-success/20' : 'border-zinc-700 hover:border-zinc-500'
        )}
      >
        {task.status === 'completed' && <CheckCircle size={12} className="text-success" />}
      </button>
      
      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-sm truncate",
          task.status === 'completed' ? 'text-zinc-500 line-through' : 'text-foreground'
        )}>
          {task.title}
        </p>
        {task.due_date && (
          <span className="text-[10px] text-zinc-600 flex items-center gap-1 mt-1">
            <Clock size={10} />
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>

      <span className={cn("text-[10px] uppercase px-2 py-0.5", getPriorityBadge())}>
        {task.priority}
      </span>

      <button
        onClick={() => onDelete(task.id)}
        className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
      >
        <Trash2 size={12} />
      </button>
    </motion.div>
  );
};

const ProjectCard = ({ project, tasks, onDelete }) => {
  const projectTasks = tasks.filter(t => t.project_id === project.id);
  const completedTasks = projectTasks.filter(t => t.status === 'completed').length;
  const progress = projectTasks.length > 0 ? (completedTasks / projectTasks.length) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-obsidian border border-zinc-800 p-4 hover:border-zinc-700 transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-heading text-sm uppercase tracking-wider text-foreground">
            {project.name}
          </h3>
          <span className={cn(
            "text-[10px] uppercase",
            project.status === 'active' ? 'text-success' :
            project.status === 'completed' ? 'text-zinc-500' :
            project.status === 'on_hold' ? 'text-warning' :
            'text-failure'
          )}>
            {project.status}
          </span>
        </div>
        <button
          onClick={() => onDelete(project.id)}
          className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {project.description && (
        <p className="text-xs text-zinc-500 mb-3 line-clamp-2">{project.description}</p>
      )}

      {/* Progress */}
      <div className="mb-2">
        <div className="flex items-center justify-between text-[10px] mb-1">
          <span className="text-zinc-600">{completedTasks}/{projectTasks.length} tasks</span>
          <span className="text-zinc-500">{progress.toFixed(0)}%</span>
        </div>
        <div className="h-1 bg-zinc-900 overflow-hidden">
          <div
            className="h-full bg-terminal transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Health Score */}
      <div className="flex items-center justify-between pt-2 border-t border-zinc-900">
        <span className="text-[10px] text-zinc-600">HEALTH</span>
        <span className={cn(
          "font-mono text-xs",
          project.health_score >= 80 ? 'text-success' :
          project.health_score >= 50 ? 'text-warning' :
          'text-failure'
        )}>
          {project.health_score || 100}%
        </span>
      </div>
    </motion.div>
  );
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', target_end_date: '' });
  const [newTask, setNewTask] = useState({ title: '', description: '', project_id: '', priority: 'medium', due_date: '', estimated_hours: '1' });

  const fetchData = async () => {
    try {
      const [projectsRes, tasksRes] = await Promise.all([
        getProjects(),
        getTasks()
      ]);
      setProjects(projectsRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateProject = async () => {
    if (!newProject.name) {
      toast.error('Project name is required');
      return;
    }
    try {
      await createProject(newProject);
      toast.success('Project created');
      setProjectDialogOpen(false);
      setNewProject({ name: '', description: '', target_end_date: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create project');
    }
  };

  const handleCreateTask = async () => {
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
      setTaskDialogOpen(false);
      setNewTask({ title: '', description: '', project_id: '', priority: 'medium', due_date: '', estimated_hours: '1' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const handleTaskStatusChange = async (id, status) => {
    try {
      await updateTaskStatus(id, status);
      toast.success(`Task ${status === 'completed' ? 'completed' : 'reopened'}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await deleteProject(id);
      toast.success('Project deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const unassignedTasks = tasks.filter(t => !t.project_id);
  const overdueTasks = tasks.filter(t => t.status === 'overdue');
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING PROJECT DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="projects-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            PROJECTS
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Portfolio management • Task tracking • Execution
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300"
                data-testid="add-task"
              >
                <Plus size={14} className="mr-2" />
                ADD TASK
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-obsidian border-zinc-800">
              <DialogHeader>
                <DialogTitle className="font-heading tracking-widest uppercase text-foreground">
                  NEW TASK
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="Task title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Textarea
                  placeholder="Description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Select
                  value={newTask.project_id}
                  onValueChange={(v) => setNewTask({ ...newTask, project_id: v })}
                >
                  <SelectTrigger className="bg-void border-zinc-800">
                    <SelectValue placeholder="Project (optional)" />
                  </SelectTrigger>
                  <SelectContent className="bg-obsidian border-zinc-800">
                    <SelectItem value="">No Project</SelectItem>
                    {projects.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    value={newTask.priority}
                    onValueChange={(v) => setNewTask({ ...newTask, priority: v })}
                  >
                    <SelectTrigger className="bg-void border-zinc-800">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent className="bg-obsidian border-zinc-800">
                      <SelectItem value="critical">CRITICAL</SelectItem>
                      <SelectItem value="high">HIGH</SelectItem>
                      <SelectItem value="medium">MEDIUM</SelectItem>
                      <SelectItem value="low">LOW</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Est. hours"
                    type="number"
                    value={newTask.estimated_hours}
                    onChange={(e) => setNewTask({ ...newTask, estimated_hours: e.target.value })}
                    className="bg-void border-zinc-800 font-mono"
                  />
                </div>
                <Input
                  placeholder="Due date"
                  type="date"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Button
                  onClick={handleCreateTask}
                  className="w-full bg-foreground text-black hover:bg-zinc-200"
                >
                  CREATE TASK
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="border-terminal/50 bg-terminal/10 hover:bg-terminal/20 text-terminal"
                data-testid="add-project"
              >
                <Plus size={14} className="mr-2" />
                NEW PROJECT
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-obsidian border-zinc-800">
              <DialogHeader>
                <DialogTitle className="font-heading tracking-widest uppercase text-terminal">
                  NEW PROJECT
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="Project name"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Textarea
                  placeholder="Description"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Input
                  placeholder="Target end date"
                  type="date"
                  value={newProject.target_end_date}
                  onChange={(e) => setNewProject({ ...newProject, target_end_date: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Button
                  onClick={handleCreateProject}
                  className="w-full bg-terminal text-black hover:bg-terminal/80"
                >
                  CREATE PROJECT
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">PROJECTS</span>
          <span className="font-mono text-xl font-bold text-foreground">{projects.length}</span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">TOTAL TASKS</span>
          <span className="font-mono text-xl font-bold text-foreground">{tasks.length}</span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">PENDING</span>
          <span className="font-mono text-xl font-bold text-terminal">{pendingTasks.length}</span>
        </div>
        <div className={cn(
          "bg-obsidian border p-3",
          overdueTasks.length > 0 ? "border-failure bg-failure/5" : "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">OVERDUE</span>
          <span className={cn(
            "font-mono text-xl font-bold",
            overdueTasks.length > 0 ? "text-failure" : "text-zinc-600"
          )}>
            {overdueTasks.length}
          </span>
        </div>
      </div>

      {/* Overdue Alert */}
      {overdueTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border border-failure bg-failure/5 flex items-center gap-4 alert-critical"
        >
          <AlertTriangle size={18} className="text-failure" />
          <div className="flex-1">
            <span className="font-mono text-xs text-failure uppercase">
              {overdueTasks.length} TASK{overdueTasks.length > 1 ? 'S' : ''} OVERDUE • IMMEDIATE ACTION REQUIRED
            </span>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Projects Column */}
        <div className="col-span-1">
          <h2 className="font-heading text-sm tracking-widest uppercase text-zinc-400 mb-4">
            PROJECTS
          </h2>
          <div className="space-y-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                tasks={tasks}
                onDelete={handleDeleteProject}
              />
            ))}
            {projects.length === 0 && (
              <div className="text-center py-8 text-zinc-600">
                <FolderKanban size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-xs">No projects</p>
              </div>
            )}
          </div>
        </div>

        {/* Tasks Column */}
        <div className="col-span-2">
          <h2 className="font-heading text-sm tracking-widest uppercase text-zinc-400 mb-4">
            TASKS
          </h2>
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onStatusChange={handleTaskStatusChange}
                onDelete={handleDeleteTask}
              />
            ))}
            {tasks.length === 0 && (
              <div className="text-center py-12 text-zinc-600 bg-obsidian border border-zinc-800">
                <CheckCircle size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-xs">No tasks</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
