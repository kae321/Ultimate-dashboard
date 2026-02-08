import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Lightbulb,
  Check,
  X,
  TrendingUp,
  AlertTriangle,
  Target,
  DollarSign,
  BarChart3,
  Rocket,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getRecommendations, createRecommendation, updateRecommendationStatus } from '@/lib/api';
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

const domainIcons = {
  finance: DollarSign,
  habits: Target,
  work: BarChart3,
  startup: Rocket,
  general: Lightbulb,
};

const domainColors = {
  finance: 'border-cyan-500/30 bg-terminal/5',
  habits: 'border-violet-500/30 bg-violet-500/5',
  work: 'border-blue-500/30 bg-blue-500/5',
  startup: 'border-green-500/30 bg-green-500/5',
  general: 'border-zinc-700 bg-zinc-900/50',
};

const RecommendationCard = ({ rec, onAccept, onReject }) => {
  const Icon = domainIcons[rec.domain] || Lightbulb;
  const colorClass = domainColors[rec.domain] || domainColors.general;

  const getPriorityBadge = () => {
    const colors = {
      critical: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
      high: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      medium: 'bg-zinc-700 text-zinc-300 border-zinc-600',
      low: 'bg-zinc-800 text-zinc-500 border-zinc-700',
    };
    return colors[rec.priority] || colors.medium;
  };

  const getStatusBadge = () => {
    const colors = {
      pending: 'bg-amber-500/20 text-amber-400',
      accepted: 'bg-green-500/20 text-green-400',
      rejected: 'bg-pink-500/20 text-pink-400',
      implemented: 'bg-terminal/20 text-cyan-400',
    };
    return colors[rec.status] || colors.pending;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-[#0A0A14] border p-4",
        rec.status === 'pending' ? colorClass : 'border-zinc-800 opacity-70'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-zinc-500" />
          <span className="text-[10px] uppercase tracking-widest text-zinc-600">
            {rec.domain}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("text-[10px] uppercase px-2 py-0.5 border", getPriorityBadge())}>
            {rec.priority}
          </span>
          <span className={cn("text-[10px] uppercase px-2 py-0.5", getStatusBadge())}>
            {rec.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <h3 className="font-heading text-sm uppercase tracking-wider text-foreground mb-2">
        {rec.title}
      </h3>
      <p className="text-xs text-zinc-500 mb-4">
        {rec.description}
      </p>

      {/* ROI Estimate */}
      {rec.roi_estimate > 0 && (
        <div className="flex items-center gap-2 mb-4 p-2 bg-zinc-950 border border-zinc-900">
          <TrendingUp size={12} className="text-green-400" />
          <span className="text-[10px] text-zinc-600">EST. ROI</span>
          <span className="font-mono text-xs text-green-400">+{rec.roi_estimate}%</span>
        </div>
      )}

      {/* Actions */}
      {rec.status === 'pending' && (
        <div className="flex items-center gap-2 pt-3 border-t border-zinc-900">
          <Button
            size="sm"
            onClick={() => onAccept(rec.id)}
            className="flex-1 bg-green-500/20 border border-green-500/50 text-green-400 hover:bg-green-500/30 h-8"
            data-testid={`rec-accept-${rec.id}`}
          >
            <Check size={12} className="mr-1" />
            ACCEPT
          </Button>
          <Button
            size="sm"
            onClick={() => onReject(rec.id)}
            className="flex-1 bg-pink-500/20 border border-pink-500/50 text-pink-400 hover:bg-pink-500/30 h-8"
            data-testid={`rec-reject-${rec.id}`}
          >
            <X size={12} className="mr-1" />
            REJECT
          </Button>
        </div>
      )}

      {/* Source */}
      <div className="mt-3 pt-3 border-t border-zinc-900 flex items-center justify-between">
        <span className="text-[10px] text-zinc-600">
          Source: <span className="uppercase">{rec.source}</span>
        </span>
        <span className="text-[10px] text-zinc-700">
          {new Date(rec.created_at).toLocaleDateString()}
        </span>
      </div>
    </motion.div>
  );
};

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newRec, setNewRec] = useState({
    domain: 'general',
    title: '',
    description: '',
    priority: 'medium',
    roi_estimate: '',
  });

  const fetchRecommendations = async () => {
    try {
      const response = await getRecommendations();
      setRecommendations(response.data);
    } catch (error) {
      toast.error('Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleCreate = async () => {
    if (!newRec.title || !newRec.description) {
      toast.error('Title and description are required');
      return;
    }
    try {
      await createRecommendation({
        ...newRec,
        roi_estimate: parseFloat(newRec.roi_estimate) || 0,
      });
      toast.success('Recommendation created');
      setDialogOpen(false);
      setNewRec({ domain: 'general', title: '', description: '', priority: 'medium', roi_estimate: '' });
      fetchRecommendations();
    } catch (error) {
      toast.error('Failed to create recommendation');
    }
  };

  const handleAccept = async (id) => {
    try {
      await updateRecommendationStatus(id, 'accepted');
      toast.success('Recommendation accepted');
      fetchRecommendations();
    } catch (error) {
      toast.error('Failed to accept recommendation');
    }
  };

  const handleReject = async (id) => {
    try {
      await updateRecommendationStatus(id, 'rejected');
      toast.success('Recommendation rejected');
      fetchRecommendations();
    } catch (error) {
      toast.error('Failed to reject recommendation');
    }
  };

  const pendingRecs = recommendations.filter(r => r.status === 'pending');
  const acceptedRecs = recommendations.filter(r => r.status === 'accepted');
  const criticalRecs = recommendations.filter(r => r.priority === 'critical' && r.status === 'pending');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING INTELLIGENCE DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="recommendations-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            INTEL CENTER
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            AI recommendations • Strategic decisions • ROI optimization
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300"
              data-testid="add-recommendation"
            >
              <Lightbulb size={14} className="mr-2" />
              ADD INTEL
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#0A0A14] border-zinc-800">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase text-foreground">
                NEW RECOMMENDATION
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Title"
                value={newRec.title}
                onChange={(e) => setNewRec({ ...newRec, title: e.target.value })}
                className="bg-zinc-950 border-zinc-800 font-mono"
              />
              <Textarea
                placeholder="Description"
                value={newRec.description}
                onChange={(e) => setNewRec({ ...newRec, description: e.target.value })}
                className="bg-zinc-950 border-zinc-800 font-mono"
              />
              <div className="grid grid-cols-2 gap-4">
                <Select
                  value={newRec.domain}
                  onValueChange={(v) => setNewRec({ ...newRec, domain: v })}
                >
                  <SelectTrigger className="bg-zinc-950 border-zinc-800">
                    <SelectValue placeholder="Domain" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0A14] border-zinc-800">
                    <SelectItem value="finance">FINANCE</SelectItem>
                    <SelectItem value="habits">HABITS</SelectItem>
                    <SelectItem value="work">WORK</SelectItem>
                    <SelectItem value="startup">STARTUP</SelectItem>
                    <SelectItem value="general">GENERAL</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={newRec.priority}
                  onValueChange={(v) => setNewRec({ ...newRec, priority: v })}
                >
                  <SelectTrigger className="bg-zinc-950 border-zinc-800">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0A14] border-zinc-800">
                    <SelectItem value="critical">CRITICAL</SelectItem>
                    <SelectItem value="high">HIGH</SelectItem>
                    <SelectItem value="medium">MEDIUM</SelectItem>
                    <SelectItem value="low">LOW</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Input
                placeholder="ROI estimate (%)"
                type="number"
                value={newRec.roi_estimate}
                onChange={(e) => setNewRec({ ...newRec, roi_estimate: e.target.value })}
                className="bg-zinc-950 border-zinc-800 font-mono"
              />
              <Button
                onClick={handleCreate}
                className="w-full bg-foreground text-black hover:bg-zinc-200"
              >
                CREATE RECOMMENDATION
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <div className={cn(
          "bg-[#0A0A14] border p-3",
          pendingRecs.length > 0 ? "border-amber-500 bg-amber-500/5" : "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">PENDING</span>
          <span className={cn(
            "font-mono text-xl font-bold",
            pendingRecs.length > 0 ? "text-amber-400" : "text-zinc-600"
          )}>
            {pendingRecs.length}
          </span>
        </div>
        <div className="bg-[#0A0A14] border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">ACCEPTED</span>
          <span className="font-mono text-xl font-bold text-green-400">{acceptedRecs.length}</span>
        </div>
        <div className={cn(
          "bg-[#0A0A14] border p-3",
          criticalRecs.length > 0 ? "border-pink-500 bg-pink-500/5" : "border-zinc-800"
        )}>
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">CRITICAL</span>
          <span className={cn(
            "font-mono text-xl font-bold",
            criticalRecs.length > 0 ? "text-pink-400" : "text-zinc-600"
          )}>
            {criticalRecs.length}
          </span>
        </div>
        <div className="bg-[#0A0A14] border border-zinc-800 p-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">TOTAL</span>
          <span className="font-mono text-xl font-bold text-foreground">{recommendations.length}</span>
        </div>
      </div>

      {/* Critical Alert */}
      {criticalRecs.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border border-pink-500 bg-pink-500/5 flex items-center gap-4 alert-critical"
        >
          <AlertTriangle size={18} className="text-pink-400" />
          <div className="flex-1">
            <span className="font-mono text-xs text-pink-400 uppercase">
              {criticalRecs.length} CRITICAL RECOMMENDATION{criticalRecs.length > 1 ? 'S' : ''} AWAITING DECISION
            </span>
          </div>
        </motion.div>
      )}

      {/* Recommendations Grid */}
      <div className="grid grid-cols-2 gap-4">
        {recommendations.map((rec) => (
          <RecommendationCard
            key={rec.id}
            rec={rec}
            onAccept={handleAccept}
            onReject={handleReject}
          />
        ))}
        {recommendations.length === 0 && (
          <div className="col-span-2 text-center py-16 text-zinc-600 bg-[#0A0A14] border border-zinc-800">
            <Lightbulb size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-mono text-sm">NO RECOMMENDATIONS</p>
            <p className="text-xs mt-2">AI will generate recommendations based on your data</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Recommendations;
