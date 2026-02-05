import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getWorkKPIs, createWorkKPI, deleteWorkKPI } from '@/lib/api';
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

const KPICard = ({ kpi, onDelete }) => {
  const progress = kpi.target_value > 0 ? (kpi.current_value / kpi.target_value) * 100 : 0;
  
  const getProgressColor = () => {
    if (progress >= 100) return 'bg-success';
    if (progress >= 75) return 'bg-terminal';
    if (progress >= 50) return 'bg-warning';
    return 'bg-failure';
  };

  const getTrendIcon = () => {
    if (kpi.trend === 'up') return <TrendingUp size={12} className="text-success" />;
    if (kpi.trend === 'down') return <TrendingDown size={12} className="text-failure" />;
    return <Minus size={12} className="text-zinc-500" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        "bg-obsidian border border-zinc-800 p-4 hover:border-zinc-700 transition-colors",
        progress < 50 && "border-failure/30"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className={cn(
            "text-[10px] uppercase px-2 py-0.5 mb-2 inline-block",
            kpi.category === 'output' ? 'bg-blue-900/30 text-blue-400' :
            kpi.category === 'visibility' ? 'bg-violet-900/30 text-violet-400' :
            'bg-success/20 text-success'
          )}>
            {kpi.category}
          </span>
          <h3 className="font-heading text-sm uppercase tracking-wider text-foreground mt-2">
            {kpi.metric_name}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {getTrendIcon()}
          <button
            onClick={() => onDelete(kpi.id)}
            className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Value Display */}
      <div className="flex items-end justify-between mb-3">
        <div>
          <span className={cn(
            "font-mono text-2xl font-bold",
            progress >= 100 ? 'text-success' :
            progress >= 75 ? 'text-foreground' :
            progress >= 50 ? 'text-warning' :
            'text-failure'
          )}>
            {kpi.current_value.toLocaleString()}
          </span>
          <span className="text-zinc-600 text-sm ml-1">/ {kpi.target_value.toLocaleString()}</span>
        </div>
        <span className="font-mono text-xs text-zinc-500">{kpi.unit}</span>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 bg-zinc-900 overflow-hidden mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 0.5 }}
          className={cn("h-full", getProgressColor())}
        />
      </div>

      {/* Deviation */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-zinc-600">{progress.toFixed(0)}% of target</span>
        <span className={cn(
          "font-mono text-xs",
          kpi.deviation_percentage >= 0 ? 'text-success' : 'text-failure'
        )}>
          {kpi.deviation_percentage >= 0 ? '+' : ''}{kpi.deviation_percentage.toFixed(1)}%
        </span>
      </div>
    </motion.div>
  );
};

const WorkKPIs = () => {
  const [kpis, setKPIs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newKPI, setNewKPI] = useState({
    metric_name: '',
    current_value: '',
    target_value: '',
    unit: 'count',
    category: 'output',
  });

  const fetchKPIs = async () => {
    try {
      const response = await getWorkKPIs();
      setKPIs(response.data);
    } catch (error) {
      toast.error('Failed to load KPIs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKPIs();
  }, []);

  const handleCreate = async () => {
    if (!newKPI.metric_name || !newKPI.target_value) {
      toast.error('Metric name and target are required');
      return;
    }
    try {
      await createWorkKPI({
        ...newKPI,
        current_value: parseFloat(newKPI.current_value) || 0,
        target_value: parseFloat(newKPI.target_value),
      });
      toast.success('KPI created');
      setDialogOpen(false);
      setNewKPI({ metric_name: '', current_value: '', target_value: '', unit: 'count', category: 'output' });
      fetchKPIs();
    } catch (error) {
      toast.error('Failed to create KPI');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteWorkKPI(id);
      toast.success('KPI deleted');
      fetchKPIs();
    } catch (error) {
      toast.error('Failed to delete KPI');
    }
  };

  // Calculate overall score
  const overallScore = kpis.length > 0
    ? kpis.reduce((sum, kpi) => {
        const score = kpi.target_value > 0 ? (kpi.current_value / kpi.target_value) * 100 : 0;
        return sum + Math.min(score, 100);
      }, 0) / kpis.length
    : 0;

  const criticalKPIs = kpis.filter(k => {
    const score = k.target_value > 0 ? (k.current_value / k.target_value) * 100 : 0;
    return score < 50;
  });

  const outputKPIs = kpis.filter(k => k.category === 'output');
  const visibilityKPIs = kpis.filter(k => k.category === 'visibility');
  const leverageKPIs = kpis.filter(k => k.category === 'leverage');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING KPI DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="work-kpis">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            WORK KPIs
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Performance metrics • Output tracking • Leverage analysis
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300"
              data-testid="add-kpi"
            >
              <Plus size={14} className="mr-2" />
              ADD KPI
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-obsidian border-zinc-800">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase text-foreground">
                NEW KPI
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Metric name"
                value={newKPI.metric_name}
                onChange={(e) => setNewKPI({ ...newKPI, metric_name: e.target.value })}
                className="bg-void border-zinc-800 font-mono"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Current value"
                  type="number"
                  value={newKPI.current_value}
                  onChange={(e) => setNewKPI({ ...newKPI, current_value: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Input
                  placeholder="Target value"
                  type="number"
                  value={newKPI.target_value}
                  onChange={(e) => setNewKPI({ ...newKPI, target_value: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Unit (e.g., count, hours)"
                  value={newKPI.unit}
                  onChange={(e) => setNewKPI({ ...newKPI, unit: e.target.value })}
                  className="bg-void border-zinc-800 font-mono"
                />
                <Select
                  value={newKPI.category}
                  onValueChange={(v) => setNewKPI({ ...newKPI, category: v })}
                >
                  <SelectTrigger className="bg-void border-zinc-800">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="bg-obsidian border-zinc-800">
                    <SelectItem value="output">OUTPUT</SelectItem>
                    <SelectItem value="visibility">VISIBILITY</SelectItem>
                    <SelectItem value="leverage">LEVERAGE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleCreate}
                className="w-full bg-foreground text-black hover:bg-zinc-200"
              >
                CREATE KPI
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Overall Score */}
      <div className="grid grid-cols-4 gap-2">
        <div className={cn(
          "bg-obsidian border p-4 col-span-2",
          overallScore < 50 ? "border-failure bg-failure/5" :
          overallScore < 75 ? "border-warning bg-warning/5" :
          "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">
            OVERALL SCORE
          </span>
          <div className="flex items-end gap-4">
            <span className={cn(
              "font-mono text-4xl font-bold",
              overallScore >= 75 ? 'text-success' :
              overallScore >= 50 ? 'text-warning' :
              'text-failure'
            )}>
              {overallScore.toFixed(0)}%
            </span>
            <div className="flex-1 h-2 bg-zinc-900 overflow-hidden">
              <div
                className={cn(
                  "h-full transition-all",
                  overallScore >= 75 ? 'bg-success' :
                  overallScore >= 50 ? 'bg-warning' :
                  'bg-failure'
                )}
                style={{ width: `${overallScore}%` }}
              />
            </div>
          </div>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">
            TOTAL KPIs
          </span>
          <span className="font-mono text-2xl font-bold text-foreground">{kpis.length}</span>
        </div>
        <div className={cn(
          "bg-obsidian border p-4",
          criticalKPIs.length > 0 ? "border-failure bg-failure/5" : "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">
            BELOW TARGET
          </span>
          <span className={cn(
            "font-mono text-2xl font-bold",
            criticalKPIs.length > 0 ? "text-failure" : "text-zinc-600"
          )}>
            {criticalKPIs.length}
          </span>
        </div>
      </div>

      {/* Critical Alert */}
      {criticalKPIs.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border border-failure bg-failure/5 flex items-center gap-4"
        >
          <AlertTriangle size={18} className="text-failure" />
          <div className="flex-1">
            <span className="font-mono text-xs text-failure uppercase">
              {criticalKPIs.length} KPI{criticalKPIs.length > 1 ? 's' : ''} BELOW 50% TARGET • 
              PERFORMANCE DEGRADATION DETECTED
            </span>
          </div>
        </motion.div>
      )}

      {/* KPI Categories */}
      <div className="space-y-6">
        {/* Output */}
        {outputKPIs.length > 0 && (
          <div>
            <h2 className="font-heading text-sm tracking-widest uppercase text-blue-400 mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400" />
              OUTPUT METRICS
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {outputKPIs.map((kpi) => (
                <KPICard key={kpi.id} kpi={kpi} onDelete={handleDelete} />
              ))}
            </div>
          </div>
        )}

        {/* Visibility */}
        {visibilityKPIs.length > 0 && (
          <div>
            <h2 className="font-heading text-sm tracking-widest uppercase text-violet-400 mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-violet-400" />
              VISIBILITY METRICS
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {visibilityKPIs.map((kpi) => (
                <KPICard key={kpi.id} kpi={kpi} onDelete={handleDelete} />
              ))}
            </div>
          </div>
        )}

        {/* Leverage */}
        {leverageKPIs.length > 0 && (
          <div>
            <h2 className="font-heading text-sm tracking-widest uppercase text-success mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-success" />
              LEVERAGE METRICS
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {leverageKPIs.map((kpi) => (
                <KPICard key={kpi.id} kpi={kpi} onDelete={handleDelete} />
              ))}
            </div>
          </div>
        )}

        {kpis.length === 0 && (
          <div className="text-center py-16 text-zinc-600">
            <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-mono text-sm">NO KPIs CONFIGURED</p>
            <p className="text-xs mt-2">Add KPIs to begin tracking performance</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkKPIs;
