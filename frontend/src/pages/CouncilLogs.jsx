import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ScrollText,
  Check,
  X,
  Clock,
  AlertTriangle,
  Users,
  Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getCouncilLogs, updateCouncilDecision } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const CouncilLogCard = ({ log, onApprove, onReject }) => {
  const getDecisionColor = () => {
    switch (log.decision) {
      case 'approved': return 'border-green-500/30 bg-green-500/5';
      case 'rejected': return 'border-pink-500/30 bg-pink-500/5';
      case 'escalated': return 'border-amber-500/30 bg-amber-500/5';
      default: return 'border-zinc-700 bg-zinc-900/50';
    }
  };

  const getCouncilBadge = () => {
    const colors = {
      domain: 'bg-blue-900/30 text-blue-400',
      meta: 'bg-violet-900/30 text-violet-400',
      chief_of_staff: 'bg-cyan-500/20 text-cyan-400',
    };
    return colors[log.council_type] || colors.domain;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-[#0A0A14] border p-4",
        getDecisionColor()
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Scale size={14} className="text-zinc-500" />
          <span className={cn("text-[10px] uppercase px-2 py-0.5", getCouncilBadge())}>
            {log.council_type.replace(/_/g, ' ')}
          </span>
          {log.domain && (
            <span className="text-[10px] uppercase text-zinc-600">• {log.domain}</span>
          )}
        </div>
        <span className={cn(
          "text-[10px] uppercase px-2 py-0.5",
          log.decision === 'approved' ? 'bg-green-500/20 text-green-400' :
          log.decision === 'rejected' ? 'bg-pink-500/20 text-pink-400' :
          log.decision === 'escalated' ? 'bg-amber-500/20 text-amber-400' :
          'bg-zinc-700 text-zinc-400'
        )}>
          {log.decision}
        </span>
      </div>

      {/* Proposal */}
      <h3 className="font-heading text-sm uppercase tracking-wider text-foreground mb-2">
        {log.proposal}
      </h3>

      {/* Rationale */}
      <p className="text-xs text-zinc-500 mb-4 bg-zinc-950 p-3 border border-zinc-900">
        <span className="text-zinc-600 block mb-1">RATIONALE:</span>
        {log.rationale}
      </p>

      {/* ROI Impact */}
      {log.roi_impact && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] text-zinc-600">EST. ROI IMPACT:</span>
          <span className={cn(
            "font-mono text-xs",
            log.roi_impact >= 0 ? 'text-green-400' : 'text-pink-400'
          )}>
            {log.roi_impact >= 0 ? '+' : ''}{log.roi_impact}%
          </span>
        </div>
      )}

      {/* User Override Warning */}
      {log.user_override && (
        <div className="flex items-center gap-2 mb-4 p-2 bg-amber-500/10 border border-amber-500/30">
          <AlertTriangle size={12} className="text-amber-400" />
          <span className="text-[10px] text-amber-400">USER OVERRIDE APPLIED</span>
        </div>
      )}

      {/* Actions for pending */}
      {log.decision === 'pending' && (
        <div className="flex items-center gap-2 pt-3 border-t border-zinc-900">
          <Button
            size="sm"
            onClick={() => onApprove(log.id)}
            className="flex-1 bg-green-500/20 border border-green-500/50 text-green-400 hover:bg-green-500/30 h-8"
            data-testid={`council-approve-${log.id}`}
          >
            <Check size={12} className="mr-1" />
            APPROVE
          </Button>
          <Button
            size="sm"
            onClick={() => onReject(log.id)}
            className="flex-1 bg-pink-500/20 border border-pink-500/50 text-pink-400 hover:bg-pink-500/30 h-8"
            data-testid={`council-reject-${log.id}`}
          >
            <X size={12} className="mr-1" />
            REJECT
          </Button>
        </div>
      )}

      {/* Timestamp */}
      <div className="mt-3 pt-3 border-t border-zinc-900 flex items-center gap-2">
        <Clock size={10} className="text-zinc-600" />
        <span className="text-[10px] text-zinc-600">
          {new Date(log.created_at).toLocaleString()}
        </span>
      </div>
    </motion.div>
  );
};

const CouncilLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchLogs = async () => {
    try {
      const response = await getCouncilLogs();
      setLogs(response.data);
    } catch (error) {
      toast.error('Failed to load council logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleApprove = async (id) => {
    try {
      await updateCouncilDecision(id, 'approved', false);
      toast.success('Decision approved');
      fetchLogs();
    } catch (error) {
      toast.error('Failed to approve decision');
    }
  };

  const handleReject = async (id) => {
    try {
      await updateCouncilDecision(id, 'rejected', true);
      toast.success('Decision rejected (override logged)');
      fetchLogs();
    } catch (error) {
      toast.error('Failed to reject decision');
    }
  };

  const pendingLogs = logs.filter(l => l.decision === 'pending');
  const approvedLogs = logs.filter(l => l.decision === 'approved');
  const rejectedLogs = logs.filter(l => l.decision === 'rejected');
  const overrideLogs = logs.filter(l => l.user_override);

  const filteredLogs = filter === 'all' ? logs :
    filter === 'pending' ? pendingLogs :
    filter === 'approved' ? approvedLogs :
    filter === 'rejected' ? rejectedLogs :
    overrideLogs;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING COUNCIL DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="council-logs-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            COUNCIL LOGS
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Decision history • Governance records • Override tracking
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Users size={16} className="text-zinc-600" />
          <span className="text-xs text-zinc-500">{logs.length} decisions recorded</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-2">
        <button
          onClick={() => setFilter('all')}
          className={cn(
            "bg-[#0A0A14] border p-3 text-left transition-colors",
            filter === 'all' ? "border-cyan-500" : "border-zinc-800 hover:border-zinc-700"
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">ALL</span>
          <span className="font-mono text-xl font-bold text-foreground">{logs.length}</span>
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={cn(
            "bg-[#0A0A14] border p-3 text-left transition-colors",
            filter === 'pending' ? "border-amber-500 bg-amber-500/5" : "border-zinc-800 hover:border-zinc-700",
            pendingLogs.length > 0 && filter !== 'pending' && "border-amber-500/30"
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">PENDING</span>
          <span className={cn(
            "font-mono text-xl font-bold",
            pendingLogs.length > 0 ? "text-amber-400" : "text-zinc-600"
          )}>
            {pendingLogs.length}
          </span>
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={cn(
            "bg-[#0A0A14] border p-3 text-left transition-colors",
            filter === 'approved' ? "border-green-500 bg-green-500/5" : "border-zinc-800 hover:border-zinc-700"
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">APPROVED</span>
          <span className="font-mono text-xl font-bold text-green-400">{approvedLogs.length}</span>
        </button>
        <button
          onClick={() => setFilter('rejected')}
          className={cn(
            "bg-[#0A0A14] border p-3 text-left transition-colors",
            filter === 'rejected' ? "border-pink-500 bg-pink-500/5" : "border-zinc-800 hover:border-zinc-700"
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">REJECTED</span>
          <span className="font-mono text-xl font-bold text-pink-400">{rejectedLogs.length}</span>
        </button>
        <button
          onClick={() => setFilter('override')}
          className={cn(
            "bg-[#0A0A14] border p-3 text-left transition-colors",
            filter === 'override' ? "border-violet-500 bg-violet-500/5" : "border-zinc-800 hover:border-zinc-700"
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">OVERRIDES</span>
          <span className="font-mono text-xl font-bold text-violet-400">{overrideLogs.length}</span>
        </button>
      </div>

      {/* Pending Alert */}
      {pendingLogs.length > 0 && filter !== 'pending' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border border-amber-500 bg-amber-500/5 flex items-center gap-4"
        >
          <Clock size={18} className="text-amber-400" />
          <div className="flex-1">
            <span className="font-mono text-xs text-amber-400 uppercase">
              {pendingLogs.length} DECISION{pendingLogs.length > 1 ? 'S' : ''} AWAITING APPROVAL
            </span>
          </div>
          <Button
            size="sm"
            onClick={() => setFilter('pending')}
            className="bg-amber-500/20 border border-amber-500/50 text-amber-400 hover:bg-amber-500/30 h-8"
          >
            VIEW PENDING
          </Button>
        </motion.div>
      )}

      {/* Logs Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredLogs.map((log) => (
          <CouncilLogCard
            key={log.id}
            log={log}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ))}
        {filteredLogs.length === 0 && (
          <div className="col-span-2 text-center py-16 text-zinc-600 bg-[#0A0A14] border border-zinc-800">
            <ScrollText size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-mono text-sm">NO {filter.toUpperCase()} DECISIONS</p>
            <p className="text-xs mt-2">
              {filter === 'pending' ? 'No decisions awaiting approval' : 'No records match this filter'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CouncilLogs;
