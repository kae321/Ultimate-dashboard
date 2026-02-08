import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Rocket,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  TrendingUp,
  DollarSign,
  Globe,
  Shield,
  Users,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getStartups, createStartup, updateStartupDecision, deleteStartup, updateStartupStatus } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { ResponsiveLine } from '@nivo/line';

// MRR/ARR Trend Chart
const RevenueTrendChart = ({ mrr, arr }) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const data = [
    {
      id: 'MRR',
      data: months.map((m, i) => ({ x: m, y: mrr * (0.7 + i * 0.06) }))
    },
    {
      id: 'ARR',
      data: months.map((m, i) => ({ x: m, y: arr * (0.7 + i * 0.06) / 12 }))
    }
  ];

  return (
    <ResponsiveLine
      data={data}
      margin={{ top: 20, right: 80, bottom: 40, left: 60 }}
      xScale={{ type: 'point' }}
      yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
      curve="monotoneX"
      axisBottom={{ tickSize: 0, tickPadding: 10 }}
      axisLeft={{ tickSize: 0, tickPadding: 10, format: v => `$${(v/1000).toFixed(0)}k` }}
      enableGridX={false}
      colors={['#00fff9', '#ff00ff']}
      lineWidth={2}
      pointSize={8}
      pointColor="#030308"
      pointBorderWidth={2}
      pointBorderColor={{ from: 'serieColor' }}
      enableArea={true}
      areaOpacity={0.1}
      legends={[
        { anchor: 'right', direction: 'column', translateX: 70, itemWidth: 60, itemHeight: 20, symbolSize: 10, symbolShape: 'circle' }
      ]}
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 10 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
        legends: { text: { fill: '#71717A', fontSize: 10 } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

// Startup Financials Component
const StartupFinancials = ({ startup }) => {
  // Mock data for demonstration
  const mockData = {
    tam: '$50B',
    sam: '$5B',
    som: '$500M',
    mrr: 125000,
    arr: 1500000,
    grossMargin: 72,
    negativeWorkingCapital: -250000,
    ndr: 118,
    paybackPeriod: 8,
    burnRate: startup.burn_rate || 50000,
    runway: startup.runway_months || 18,
  };

  const moatItems = [
    { title: 'Network Effects', desc: 'Strong network effects with increasing value per user' },
    { title: 'Proprietary Data', desc: 'Unique dataset that improves with scale' },
    { title: 'Brand Recognition', desc: 'Top 3 brand awareness in target market' },
    { title: 'Tech Moat', desc: 'Patented AI/ML algorithms' },
  ];

  const strategicCosts = [
    { item: 'Cloud Infrastructure', current: 45000, optimized: 32000 },
    { item: 'Customer Support', current: 25000, optimized: 18000 },
    { item: 'Marketing Spend', current: 80000, optimized: 65000 },
    { item: 'R&D Allocation', current: 120000, optimized: 120000 },
  ];

  return (
    <div className="space-y-6">
      {/* TAM/SAM/SOM */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4 flex items-center gap-2">
          <Globe size={14} />
          TOTAL ADDRESSABLE MARKET
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-cyan-500/10 border border-cyan-500/20">
            <span className="text-[10px] text-zinc-500 block mb-2">TAM</span>
            <span className="font-mono text-2xl font-bold text-cyan-400">{mockData.tam}</span>
          </div>
          <div className="text-center p-4 bg-pink-500/10 border border-pink-500/20">
            <span className="text-[10px] text-zinc-500 block mb-2">SAM</span>
            <span className="font-mono text-2xl font-bold text-pink-400">{mockData.sam}</span>
          </div>
          <div className="text-center p-4 bg-amber-500/10 border border-amber-500/20">
            <span className="text-[10px] text-zinc-500 block mb-2">SOM</span>
            <span className="font-mono text-2xl font-bold text-amber-400">{mockData.som}</span>
          </div>
        </div>
      </div>

      {/* Moat - Kanban Style */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-pink-400 mb-4 flex items-center gap-2">
          <Shield size={14} />
          THE MOAT
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {moatItems.map((item, i) => (
            <div key={i} className="kanban-card p-3">
              <span className="font-heading text-xs uppercase text-cyan-400 block mb-2">{item.title}</span>
              <p className="text-[10px] text-zinc-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* MRR/ARR with Chart */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card p-4">
          <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4">
            MRR & ARR TREND
          </h3>
          <div className="h-48">
            <RevenueTrendChart mrr={mockData.mrr} arr={mockData.arr} />
          </div>
        </div>

        <div className="glass-card p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20">
              <span className="text-[10px] text-zinc-500 block mb-1">MRR</span>
              <span className="font-mono text-xl font-bold text-cyan-400">
                ${mockData.mrr.toLocaleString()}
              </span>
            </div>
            <div className="p-3 bg-pink-500/10 border border-pink-500/20">
              <span className="text-[10px] text-zinc-500 block mb-1">ARR</span>
              <span className="font-mono text-xl font-bold text-pink-400">
                ${mockData.arr.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-green-500/10 border border-green-500/20">
              <span className="text-[10px] text-zinc-500 block mb-1">GROSS MARGIN</span>
              <span className="font-mono text-xl font-bold text-green-400">{mockData.grossMargin}%</span>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/20">
              <span className="text-[10px] text-zinc-500 block mb-1">NDR</span>
              <span className="font-mono text-xl font-bold text-amber-400">{mockData.ndr}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Strategic Alignment - Cost Table */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-amber-400 mb-4 flex items-center gap-2">
          <BarChart3 size={14} />
          STRATEGIC ALIGNMENT
        </h3>
        <table className="w-full bloomberg-table">
          <thead>
            <tr>
              <th>COST ITEM</th>
              <th className="text-right">CURRENT</th>
              <th className="text-right">OPTIMIZED</th>
              <th className="text-right">SAVINGS</th>
            </tr>
          </thead>
          <tbody>
            {strategicCosts.map((cost, i) => (
              <tr key={i}>
                <td className="text-zinc-300">{cost.item}</td>
                <td className="text-right text-pink-400">${cost.current.toLocaleString()}</td>
                <td className="text-right text-cyan-400">${cost.optimized.toLocaleString()}</td>
                <td className={cn(
                  "text-right font-mono",
                  cost.current > cost.optimized ? 'text-green-400' : 'text-zinc-600'
                )}>
                  {cost.current > cost.optimized ? `-$${(cost.current - cost.optimized).toLocaleString()}` : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Unit Economics */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-green-400 mb-4 flex items-center gap-2">
          <Users size={14} />
          UNIT ECONOMICS 2.0
        </h3>
        <div className="grid grid-cols-4 gap-4">
          <div className="p-3 bg-zinc-900/50 border border-zinc-800">
            <span className="text-[10px] text-zinc-600 block mb-1">PAYBACK PERIOD</span>
            <span className="font-mono text-xl font-bold text-cyan-400">{mockData.paybackPeriod}mo</span>
          </div>
          <div className="p-3 bg-zinc-900/50 border border-zinc-800">
            <span className="text-[10px] text-zinc-600 block mb-1">NEG. WORKING CAP</span>
            <span className="font-mono text-xl font-bold text-pink-400">
              ${Math.abs(mockData.negativeWorkingCapital).toLocaleString()}
            </span>
          </div>
          <div className="p-3 bg-zinc-900/50 border border-zinc-800">
            <span className="text-[10px] text-zinc-600 block mb-1">BURN RATE</span>
            <span className="font-mono text-xl font-bold text-amber-400">
              ${mockData.burnRate.toLocaleString()}
            </span>
          </div>
          <div className="p-3 bg-zinc-900/50 border border-zinc-800">
            <span className="text-[10px] text-zinc-600 block mb-1">RUNWAY</span>
            <span className={cn(
              "font-mono text-xl font-bold",
              mockData.runway < 6 ? 'text-pink-400' : mockData.runway < 12 ? 'text-amber-400' : 'text-green-400'
            )}>
              {mockData.runway}mo
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Startup Card with Tabs
const StartupCard = ({ startup, onDecision, onDelete, onStatusChange }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const stageOptions = [
    { value: 'ideation', label: 'IDEATION', color: 'text-zinc-400' },
    { value: 'validation', label: 'VALIDATION', color: 'text-blue-400' },
    { value: 'building', label: 'BUILDING', color: 'text-violet-400' },
    { value: 'scaling', label: 'SCALING', color: 'text-green-400' },
    { value: 'pivot', label: 'PIVOT', color: 'text-amber-400' },
    { value: 'kill', label: 'KILL', color: 'text-pink-400' },
  ];

  const getStatusBadge = () => {
    const statusColors = {
      ideation: 'bg-zinc-800 text-zinc-400',
      validation: 'bg-blue-900/30 text-blue-400',
      building: 'bg-violet-900/30 text-violet-400',
      scaling: 'bg-green-500/20 text-green-400',
      pivot: 'bg-amber-500/20 text-amber-400',
      kill: 'bg-pink-500/20 text-pink-400',
    };
    return statusColors[startup.status] || statusColors.ideation;
  };

  const StatusLight = ({ status }) => {
    const getConfig = () => {
      switch (status) {
        case 'go': return { color: 'bg-green-400', glow: 'shadow-[0_0_10px_rgba(74,222,128,0.5)]', label: 'GO' };
        case 'no_go': return { color: 'bg-pink-500', glow: 'shadow-[0_0_10px_rgba(236,72,153,0.5)]', label: 'NO-GO' };
        case 'kill': return { color: 'bg-pink-500', glow: 'shadow-[0_0_10px_rgba(236,72,153,0.5)]', label: 'KILL' };
        case 'pivot': return { color: 'bg-amber-500', glow: 'shadow-[0_0_10px_rgba(245,158,11,0.5)]', label: 'PIVOT' };
        default: return { color: 'bg-amber-500 animate-pulse', glow: '', label: 'PENDING' };
      }
    };
    const config = getConfig();
    return (
      <div className="flex items-center gap-2">
        <div className={cn("w-3 h-3", config.color, config.glow)} />
        <span className={cn(
          "font-heading text-xs tracking-widest",
          status === 'go' ? 'text-green-400' :
          status === 'no_go' || status === 'kill' ? 'text-pink-400' :
          'text-amber-400'
        )}>
          {config.label}
        </span>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass-card p-4 relative",
        startup.go_no_go === 'pending' && "border-amber-500/30"
      )}
    >
      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-heading text-xl uppercase tracking-wider text-foreground">
              {startup.name}
            </h3>
            <div className="mt-2">
              <Select
                value={startup.status}
                onValueChange={(val) => onStatusChange(startup.id, val)}
              >
                <SelectTrigger 
                  className="h-7 w-[140px] bg-zinc-900/60 border-zinc-800 text-[10px] uppercase tracking-wider font-mono"
                  data-testid={`startup-stage-select-${startup.id}`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {stageOptions.map(opt => (
                    <SelectItem 
                      key={opt.value} 
                      value={opt.value} 
                      className={cn("text-[10px] uppercase tracking-wider font-mono", opt.color)}
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <StatusLight status={startup.go_no_go} />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full bg-zinc-900/50 p-1 mb-4">
            <TabsTrigger value="overview" className="flex-1 text-[10px] data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              OVERVIEW
            </TabsTrigger>
            <TabsTrigger value="financials" className="flex-1 text-[10px] data-[state=active]:bg-pink-500/20 data-[state=active]:text-pink-400">
              FINANCIALS
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {startup.description && (
              <p className="text-xs text-zinc-500">{startup.description}</p>
            )}

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-zinc-900/50 p-2 text-center">
                <span className="text-[10px] text-zinc-600 block">BURN RATE</span>
                <span className="font-mono text-sm text-amber-400">${startup.burn_rate?.toLocaleString() || 0}</span>
              </div>
              <div className="bg-zinc-900/50 p-2 text-center">
                <span className="text-[10px] text-zinc-600 block">RUNWAY</span>
                <span className={cn(
                  "font-mono text-sm",
                  startup.runway_months < 3 ? 'text-pink-400' :
                  startup.runway_months < 6 ? 'text-amber-400' :
                  'text-green-400'
                )}>
                  {startup.runway_months || 0}mo
                </span>
              </div>
              <div className="bg-zinc-900/50 p-2 text-center">
                <span className="text-[10px] text-zinc-600 block">KPI SCORE</span>
                <span className={cn(
                  "font-mono text-sm",
                  startup.kpi_score < 50 ? 'text-pink-400' :
                  startup.kpi_score < 75 ? 'text-amber-400' :
                  'text-green-400'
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
                className="flex-1 bg-green-500/20 border border-green-500/50 text-green-400 hover:bg-green-500/30 h-8"
              >
                <CheckCircle size={12} className="mr-1" />
                GO
              </Button>
              <Button
                size="sm"
                onClick={() => onDecision(startup.id, 'pivot')}
                className="flex-1 bg-amber-500/20 border border-amber-500/50 text-amber-400 hover:bg-amber-500/30 h-8"
              >
                <Target size={12} className="mr-1" />
                PIVOT
              </Button>
              <Button
                size="sm"
                onClick={() => onDecision(startup.id, 'kill')}
                className="flex-1 bg-pink-500/20 border border-pink-500/50 text-pink-400 hover:bg-pink-500/30 h-8"
              >
                <XCircle size={12} className="mr-1" />
                KILL
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDelete(startup.id)}
                className="text-zinc-600 hover:text-pink-400 hover:bg-pink-500/10 h-8 px-2"
              >
                <Trash2 size={12} />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="financials">
            <StartupFinancials startup={startup} />
          </TabsContent>
        </Tabs>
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

  const handleStatusChange = async (id, status) => {
    try {
      await updateStartupStatus(id, status);
      toast.success(`Stage updated to ${status.toUpperCase()}`);
      fetchStartups();
    } catch (error) {
      toast.error('Failed to update stage');
    }
  };

  const pendingCount = startups.filter(s => s.go_no_go === 'pending').length;
  const activeCount = startups.filter(s => !['kill', 'pivot'].includes(s.status)).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING OPERATIONS DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="startups-ops-room">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-cyan">
            OPERATIONS ROOM
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Startup command • GO/NO-GO decisions • Financial analysis
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="liquid-btn text-cyan-400">
              <Plus size={14} className="mr-2" />
              NEW VENTURE
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-cyan-500/20">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase neon-text-cyan">
                NEW VENTURE
              </DialogTitle>
              <DialogDescription className="text-zinc-500 text-xs">
                Add a new startup to track
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Venture name"
                value={newStartup.name}
                onChange={(e) => setNewStartup({ ...newStartup, name: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <Textarea
                placeholder="Description"
                value={newStartup.description}
                onChange={(e) => setNewStartup({ ...newStartup, description: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <Select
                value={newStartup.status}
                onValueChange={(v) => setNewStartup({ ...newStartup, status: v })}
              >
                <SelectTrigger className="glass-card border-cyan-500/20">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="glass-card border-cyan-500/20">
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
                  className="glass-card border-cyan-500/20 font-mono"
                />
                <Input
                  placeholder="Runway (months)"
                  type="number"
                  value={newStartup.runway_months}
                  onChange={(e) => setNewStartup({ ...newStartup, runway_months: e.target.value })}
                  className="glass-card border-cyan-500/20 font-mono"
                />
              </div>
              <Button
                onClick={handleCreate}
                className="w-full bg-cyan-500 text-black hover:bg-cyan-400 font-heading tracking-wider"
              >
                CREATE VENTURE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status Board */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">ACTIVE</span>
          <span className="font-mono text-2xl font-bold text-foreground">{activeCount}</span>
        </div>
        <div className={cn(
          "glass-card p-4",
          pendingCount > 0 && "border-amber-500/30"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">PENDING</span>
          <span className={cn(
            "font-mono text-2xl font-bold",
            pendingCount > 0 ? "text-amber-400" : "text-zinc-600"
          )}>
            {pendingCount}
          </span>
        </div>
        <div className="glass-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">PORTFOLIO</span>
          <span className="font-mono text-2xl font-bold text-zinc-400">{startups.length}</span>
        </div>
      </div>

      {/* Pending Alert */}
      {pendingCount > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 glass-card border-amber-500/30 flex items-center gap-4"
        >
          <Clock size={18} className="text-amber-400" />
          <span className="font-mono text-xs text-amber-400 uppercase">
            {pendingCount} VENTURE{pendingCount > 1 ? 'S' : ''} AWAITING GO/NO-GO DECISION
          </span>
        </motion.div>
      )}

      {/* Startups List */}
      <div className="space-y-6">
        {startups.map((startup) => (
          <StartupCard
            key={startup.id}
            startup={startup}
            onDecision={handleDecision}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        ))}
        {startups.length === 0 && (
          <div className="text-center py-16 glass-card">
            <Rocket size={48} className="mx-auto mb-4 text-cyan-500/30" />
            <p className="font-mono text-sm text-zinc-500">NO VENTURES IN PORTFOLIO</p>
            <p className="text-xs mt-2 text-zinc-600">Add ventures to begin tracking</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Startups;
