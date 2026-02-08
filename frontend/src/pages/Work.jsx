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
  Briefcase,
  Target,
  Award,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getWorkKPIs, createWorkKPI, deleteWorkKPI } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { ResponsiveRadar } from '@nivo/radar';

// KPI Trend Chart
const KPITrendChart = ({ kpis }) => {
  if (kpis.length === 0) return null;

  const data = kpis.slice(0, 5).map(kpi => ({
    id: kpi.metric_name.substring(0, 15),
    data: [
      { x: 'W1', y: kpi.current_value * 0.7 },
      { x: 'W2', y: kpi.current_value * 0.8 },
      { x: 'W3', y: kpi.current_value * 0.85 },
      { x: 'W4', y: kpi.current_value * 0.95 },
      { x: 'NOW', y: kpi.current_value },
    ]
  }));

  return (
    <ResponsiveLine
      data={data}
      margin={{ top: 20, right: 100, bottom: 40, left: 50 }}
      xScale={{ type: 'point' }}
      yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
      curve="monotoneX"
      axisBottom={{ tickSize: 0, tickPadding: 10 }}
      axisLeft={{ tickSize: 0, tickPadding: 10 }}
      enableGridX={false}
      colors={['#00fff9', '#ff00ff', '#EAB308', '#22c55e', '#3b82f6']}
      lineWidth={2}
      pointSize={6}
      pointColor="#030308"
      pointBorderWidth={2}
      pointBorderColor={{ from: 'serieColor' }}
      enableArea={false}
      legends={[
        { anchor: 'right', direction: 'column', translateX: 90, itemWidth: 80, itemHeight: 16, symbolSize: 8, symbolShape: 'circle' }
      ]}
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 10 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
        legends: { text: { fill: '#71717A', fontSize: 9 } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

// Career Radar
const CareerRadar = () => {
  const data = [
    { skill: 'Technical', current: 85, target: 95 },
    { skill: 'Leadership', current: 70, target: 90 },
    { skill: 'Communication', current: 75, target: 85 },
    { skill: 'Strategy', current: 65, target: 80 },
    { skill: 'Networking', current: 60, target: 85 },
    { skill: 'Domain', current: 80, target: 90 },
  ];

  return (
    <ResponsiveRadar
      data={data}
      keys={['current', 'target']}
      indexBy="skill"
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
      colors={['#00fff9', '#ff00ff']}
      fillOpacity={0.15}
      blendMode="screen"
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 10 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

// Career Optimization Section
const CareerOptimization = () => {
  const careerGoals = [
    { goal: 'Senior Engineer', progress: 75, timeline: '6 months' },
    { goal: 'Tech Lead', progress: 45, timeline: '18 months' },
    { goal: 'Engineering Manager', progress: 20, timeline: '3 years' },
  ];

  const skillGaps = [
    { skill: 'System Design', current: 3, target: 5, priority: 'high' },
    { skill: 'Team Management', current: 2, target: 4, priority: 'medium' },
    { skill: 'Public Speaking', current: 2, target: 4, priority: 'low' },
    { skill: 'Strategic Thinking', current: 3, target: 5, priority: 'high' },
  ];

  return (
    <div className="space-y-6">
      {/* Career Radar */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4 flex items-center gap-2">
          <Target size={14} />
          SKILL RADAR
        </h3>
        <div className="h-64">
          <CareerRadar />
        </div>
      </div>

      {/* Career Goals */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-pink-400 mb-4 flex items-center gap-2">
          <Award size={14} />
          CAREER TRAJECTORY
        </h3>
        <div className="space-y-4">
          {careerGoals.map((goal, i) => (
            <div key={i} className="p-3 bg-zinc-900/50 border border-zinc-800">
              <div className="flex items-center justify-between mb-2">
                <span className="font-heading text-sm uppercase text-foreground">{goal.goal}</span>
                <span className="text-[10px] text-zinc-500">{goal.timeline}</span>
              </div>
              <div className="h-2 bg-zinc-900 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${goal.progress}%` }}
                  className="h-full bg-gradient-to-r from-cyan-500 to-pink-500"
                />
              </div>
              <span className="text-[10px] text-zinc-600 mt-1 block">{goal.progress}% complete</span>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Gaps */}
      <div className="glass-card p-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-amber-400 mb-4">
          SKILL GAPS
        </h3>
        <table className="w-full bloomberg-table">
          <thead>
            <tr>
              <th>SKILL</th>
              <th className="text-center">CURRENT</th>
              <th className="text-center">TARGET</th>
              <th className="text-center">PRIORITY</th>
            </tr>
          </thead>
          <tbody>
            {skillGaps.map((skill, i) => (
              <tr key={i}>
                <td className="text-zinc-300">{skill.skill}</td>
                <td className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    {[...Array(5)].map((_, j) => (
                      <div
                        key={j}
                        className={cn(
                          "w-2 h-2",
                          j < skill.current ? 'bg-cyan-400' : 'bg-zinc-800'
                        )}
                      />
                    ))}
                  </div>
                </td>
                <td className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    {[...Array(5)].map((_, j) => (
                      <div
                        key={j}
                        className={cn(
                          "w-2 h-2",
                          j < skill.target ? 'bg-pink-400' : 'bg-zinc-800'
                        )}
                      />
                    ))}
                  </div>
                </td>
                <td className="text-center">
                  <span className={cn(
                    "text-[10px] uppercase px-2 py-0.5",
                    skill.priority === 'high' ? 'bg-pink-500/20 text-pink-400' :
                    skill.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-zinc-800 text-zinc-500'
                  )}>
                    {skill.priority}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Job Recommendations Section
const JobRecommendations = () => {
  const jobs = [
    {
      title: 'Senior Software Engineer',
      company: 'TechCorp Inc.',
      location: 'Remote',
      salary: '$180k - $220k',
      match: 92,
      skills: ['React', 'Node.js', 'AWS'],
    },
    {
      title: 'Staff Engineer',
      company: 'StartupX',
      location: 'San Francisco',
      salary: '$200k - $250k',
      match: 87,
      skills: ['Python', 'ML', 'Kubernetes'],
    },
    {
      title: 'Tech Lead',
      company: 'Enterprise Co.',
      location: 'New York',
      salary: '$190k - $230k',
      match: 85,
      skills: ['Java', 'Microservices', 'Leadership'],
    },
    {
      title: 'Principal Engineer',
      company: 'BigTech',
      location: 'Seattle',
      salary: '$250k - $300k',
      match: 78,
      skills: ['System Design', 'Architecture', 'Mentorship'],
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 flex items-center gap-2">
          <Briefcase size={14} />
          JOB RECOMMENDATIONS
        </h3>
        <span className="text-[10px] text-zinc-600">{jobs.length} matches found</span>
      </div>

      {jobs.map((job, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="glass-card p-4 hover:border-cyan-500/30 transition-colors cursor-pointer"
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-heading text-sm uppercase text-foreground">{job.title}</h4>
              <p className="text-xs text-zinc-500">{job.company} • {job.location}</p>
            </div>
            <div className="text-right">
              <span className={cn(
                "font-mono text-lg font-bold",
                job.match >= 90 ? 'text-green-400' :
                job.match >= 80 ? 'text-cyan-400' :
                'text-amber-400'
              )}>
                {job.match}%
              </span>
              <span className="text-[10px] text-zinc-600 block">MATCH</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {job.skills.map((skill, j) => (
                <span key={j} className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-400">
                  {skill}
                </span>
              ))}
            </div>
            <span className="font-mono text-xs text-green-400">{job.salary}</span>
          </div>

          <div className="mt-3 pt-3 border-t border-zinc-900 flex items-center justify-between">
            <span className="text-[10px] text-zinc-600">Based on your skills and career goals</span>
            <Button size="sm" className="h-6 px-2 text-[10px] bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30">
              VIEW <ExternalLink size={10} className="ml-1" />
            </Button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const KPICard = ({ kpi, onDelete }) => {
  const progress = kpi.target_value > 0 ? (kpi.current_value / kpi.target_value) * 100 : 0;
  
  const getProgressColor = () => {
    if (progress >= 100) return 'bg-green-400';
    if (progress >= 75) return 'bg-cyan-400';
    if (progress >= 50) return 'bg-amber-400';
    return 'bg-pink-400';
  };

  const getTrendIcon = () => {
    if (kpi.trend === 'up') return <TrendingUp size={12} className="text-green-400" />;
    if (kpi.trend === 'down') return <TrendingDown size={12} className="text-pink-400" />;
    return <Minus size={12} className="text-zinc-500" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        "glass-card p-4",
        progress < 50 && "border-pink-500/30"
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className={cn(
            "text-[10px] uppercase px-2 py-0.5 mb-2 inline-block",
            kpi.category === 'output' ? 'bg-blue-900/30 text-blue-400' :
            kpi.category === 'visibility' ? 'bg-violet-900/30 text-violet-400' :
            'bg-green-500/20 text-green-400'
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
            className="p-1 hover:bg-pink-500/20 text-zinc-600 hover:text-pink-400 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div className="flex items-end justify-between mb-3">
        <div>
          <span className={cn(
            "font-mono text-2xl font-bold",
            progress >= 100 ? 'text-green-400' :
            progress >= 75 ? 'text-foreground' :
            progress >= 50 ? 'text-amber-400' :
            'text-pink-400'
          )}>
            {kpi.current_value.toLocaleString()}
          </span>
          <span className="text-zinc-600 text-sm ml-1">/ {kpi.target_value.toLocaleString()}</span>
        </div>
        <span className="font-mono text-xs text-zinc-500">{kpi.unit}</span>
      </div>

      <div className="h-1.5 bg-zinc-900 overflow-hidden mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 0.5 }}
          className={cn("h-full", getProgressColor())}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-zinc-600">{progress.toFixed(0)}% of target</span>
        <span className={cn(
          "font-mono text-xs",
          kpi.deviation_percentage >= 0 ? 'text-green-400' : 'text-pink-400'
        )}>
          {kpi.deviation_percentage >= 0 ? '+' : ''}{kpi.deviation_percentage.toFixed(1)}%
        </span>
      </div>
    </motion.div>
  );
};

const Work = () => {
  const [kpis, setKPIs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('kpis');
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING WORK DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="work-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-cyan">
            WORK
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            KPIs • Career optimization • Job recommendations
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="liquid-btn text-cyan-400" data-testid="add-kpi">
              <Plus size={14} className="mr-2" />
              ADD KPI
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-cyan-500/20">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase neon-text-cyan">
                NEW KPI
              </DialogTitle>
              <DialogDescription className="text-zinc-500 text-xs">
                Add a new performance metric
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Metric name"
                value={newKPI.metric_name}
                onChange={(e) => setNewKPI({ ...newKPI, metric_name: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Current value"
                  type="number"
                  value={newKPI.current_value}
                  onChange={(e) => setNewKPI({ ...newKPI, current_value: e.target.value })}
                  className="glass-card border-cyan-500/20 font-mono"
                />
                <Input
                  placeholder="Target value"
                  type="number"
                  value={newKPI.target_value}
                  onChange={(e) => setNewKPI({ ...newKPI, target_value: e.target.value })}
                  className="glass-card border-cyan-500/20 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Unit"
                  value={newKPI.unit}
                  onChange={(e) => setNewKPI({ ...newKPI, unit: e.target.value })}
                  className="glass-card border-cyan-500/20 font-mono"
                />
                <Select
                  value={newKPI.category}
                  onValueChange={(v) => setNewKPI({ ...newKPI, category: v })}
                >
                  <SelectTrigger className="glass-card border-cyan-500/20">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-cyan-500/20">
                    <SelectItem value="output">OUTPUT</SelectItem>
                    <SelectItem value="visibility">VISIBILITY</SelectItem>
                    <SelectItem value="leverage">LEVERAGE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleCreate}
                className="w-full bg-cyan-500 text-black hover:bg-cyan-400 font-heading tracking-wider"
              >
                CREATE KPI
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full max-w-md bg-zinc-900/50 p-1">
          <TabsTrigger value="kpis" className="flex-1 text-xs data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            KPIs
          </TabsTrigger>
          <TabsTrigger value="career" className="flex-1 text-xs data-[state=active]:bg-pink-500/20 data-[state=active]:text-pink-400">
            CAREER
          </TabsTrigger>
          <TabsTrigger value="jobs" className="flex-1 text-xs data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">
            JOBS
          </TabsTrigger>
        </TabsList>

        <TabsContent value="kpis" className="space-y-6 mt-6">
          {/* Overall Score */}
          <div className="grid grid-cols-4 gap-3">
            <div className={cn(
              "glass-card p-4 col-span-2",
              overallScore < 50 ? "border-pink-500/30" : overallScore < 75 ? "border-amber-500/30" : ""
            )}>
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">
                OVERALL SCORE
              </span>
              <div className="flex items-end gap-4">
                <span className={cn(
                  "font-mono text-4xl font-bold",
                  overallScore >= 75 ? 'text-green-400' :
                  overallScore >= 50 ? 'text-amber-400' :
                  'text-pink-400'
                )}>
                  {overallScore.toFixed(0)}%
                </span>
                <div className="flex-1 h-2 bg-zinc-900 overflow-hidden">
                  <div
                    className={cn(
                      "h-full transition-all",
                      overallScore >= 75 ? 'bg-green-400' :
                      overallScore >= 50 ? 'bg-amber-400' :
                      'bg-pink-400'
                    )}
                    style={{ width: `${overallScore}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="glass-card p-4">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">TOTAL</span>
              <span className="font-mono text-2xl font-bold text-foreground">{kpis.length}</span>
            </div>
            <div className={cn(
              "glass-card p-4",
              criticalKPIs.length > 0 && "border-pink-500/30"
            )}>
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">CRITICAL</span>
              <span className={cn(
                "font-mono text-2xl font-bold",
                criticalKPIs.length > 0 ? "text-pink-400" : "text-zinc-600"
              )}>
                {criticalKPIs.length}
              </span>
            </div>
          </div>

          {/* KPI Trend Chart */}
          {kpis.length > 0 && (
            <div className="glass-card p-4">
              <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4">
                KPI TRENDS
              </h3>
              <div className="h-48">
                <KPITrendChart kpis={kpis} />
              </div>
            </div>
          )}

          {/* Critical Alert */}
          {criticalKPIs.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 glass-card border-pink-500/30 flex items-center gap-4 critical-pulse"
            >
              <AlertTriangle size={18} className="text-pink-400" />
              <span className="font-mono text-xs text-pink-400 uppercase">
                {criticalKPIs.length} KPI{criticalKPIs.length > 1 ? 's' : ''} BELOW 50% TARGET
              </span>
            </motion.div>
          )}

          {/* KPI Grid */}
          <div className="grid grid-cols-3 gap-4">
            {kpis.map((kpi) => (
              <KPICard key={kpi.id} kpi={kpi} onDelete={handleDelete} />
            ))}
            {kpis.length === 0 && (
              <div className="col-span-3 text-center py-16 glass-card">
                <BarChart3 size={48} className="mx-auto mb-4 text-cyan-500/30" />
                <p className="font-mono text-sm text-zinc-500">NO KPIs CONFIGURED</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="career" className="mt-6">
          <CareerOptimization />
        </TabsContent>

        <TabsContent value="jobs" className="mt-6">
          <JobRecommendations />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Work;
