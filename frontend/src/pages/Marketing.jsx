import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone,
  Eye,
  X,
  Check,
  Ban,
  Minus,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import api from '@/lib/api';

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
  { value: 'twitter', label: 'X / Twitter', color: 'bg-zinc-700' },
  { value: 'linkedin', label: 'LinkedIn', color: 'bg-blue-700' },
  { value: 'facebook', label: 'Facebook', color: 'bg-blue-600' },
  { value: 'tiktok', label: 'TikTok', color: 'bg-zinc-800' },
  { value: 'youtube', label: 'YouTube', color: 'bg-red-600' },
];

// Fullscreen media viewer
const MediaViewer = ({ post, onClose }) => {
  if (!post) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
      data-testid="media-viewer-overlay"
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-white transition-colors z-10"
        data-testid="media-viewer-close"
      >
        <X size={24} />
      </button>
      <div className="max-w-[90vw] max-h-[90vh]" onClick={e => e.stopPropagation()}>
        {post.media_type === 'video' ? (
          <video
            src={post.media_url}
            controls
            autoPlay
            className="max-w-full max-h-[85vh] object-contain"
            data-testid="media-viewer-video"
          />
        ) : (
          <img
            src={post.media_url}
            alt={post.caption}
            className="max-w-full max-h-[85vh] object-contain"
            data-testid="media-viewer-image"
          />
        )}
        <p className="text-center text-sm text-zinc-400 mt-4 max-w-2xl mx-auto font-mono">
          {post.caption}
        </p>
      </div>
    </motion.div>
  );
};

// Platform multi-select dropdown
const PlatformSelect = ({ selected, onChange, postId }) => {
  const [open, setOpen] = useState(false);

  const toggle = (platform) => {
    const updated = selected.includes(platform)
      ? selected.filter(p => p !== platform)
      : [...selected, platform];
    onChange(updated);
  };

  return (
    <div className="relative" data-testid={`platform-select-${postId}`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs font-mono border border-zinc-800 bg-zinc-900/60 px-2 py-1.5 hover:border-zinc-600 transition-colors w-full min-w-[160px]"
      >
        <span className="flex-1 text-left truncate">
          {selected.length === 0 ? (
            <span className="text-zinc-600">Select platforms</span>
          ) : (
            <span className="text-zinc-300">{selected.length} selected</span>
          )}
        </span>
        <ChevronDown size={12} className={cn("text-zinc-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 bg-zinc-900 border border-zinc-800 w-full min-w-[180px] py-1 shadow-xl">
            {PLATFORMS.map(p => (
              <button
                key={p.value}
                onClick={() => toggle(p.value)}
                className={cn(
                  "flex items-center gap-2 w-full px-3 py-1.5 text-xs font-mono hover:bg-zinc-800/60 transition-colors",
                  selected.includes(p.value) ? "text-cyan-400" : "text-zinc-400"
                )}
                data-testid={`platform-option-${p.value}`}
              >
                <div className={cn("w-2 h-2 rounded-full", selected.includes(p.value) ? "bg-cyan-400" : "bg-zinc-700")} />
                {p.label}
                {selected.includes(p.value) && <Check size={10} className="ml-auto" />}
              </button>
            ))}
          </div>
        </>
      )}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {selected.map(s => {
            const p = PLATFORMS.find(pl => pl.value === s);
            return (
              <span key={s} className="text-[9px] uppercase tracking-wider font-mono px-1.5 py-0.5 bg-zinc-800 text-zinc-400 border border-zinc-700">
                {p?.label || s}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Approval status cell
const ApprovalCell = ({ post, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const options = ['-', 'Approved', 'Not Approved'];

  const handleSelect = (val) => {
    if (val === 'Approved' && (!post.platforms || post.platforms.length === 0)) {
      toast.error('Select a platform before approving');
      setOpen(false);
      return;
    }
    onUpdate(val);
    setOpen(false);
  };

  const statusStyle = {
    '-': 'text-zinc-600',
    'Approved': 'text-green-400',
    'Not Approved': 'text-pink-400',
  };

  return (
    <div className="relative" data-testid={`approval-cell-${post.id}`}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 text-xs font-mono border border-zinc-800 bg-zinc-900/60 px-2 py-1.5 hover:border-zinc-600 transition-colors w-full min-w-[130px]",
          statusStyle[post.approval_status]
        )}
      >
        {post.approval_status === 'Approved' && <Check size={10} />}
        {post.approval_status === 'Not Approved' && <Ban size={10} />}
        {post.approval_status === '-' && <Minus size={10} />}
        <span className="flex-1 text-left">{post.approval_status}</span>
        <ChevronDown size={12} className={cn("text-zinc-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 bg-zinc-900 border border-zinc-800 w-full py-1 shadow-xl">
            {options.map(opt => (
              <button
                key={opt}
                onClick={() => handleSelect(opt)}
                className={cn(
                  "flex items-center gap-2 w-full px-3 py-1.5 text-xs font-mono hover:bg-zinc-800/60 transition-colors",
                  statusStyle[opt]
                )}
                data-testid={`approval-option-${opt}`}
              >
                {opt === 'Approved' && <Check size={10} />}
                {opt === 'Not Approved' && <Ban size={10} />}
                {opt === '-' && <Minus size={10} />}
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Date picker cell
const DatePickerCell = ({ post, onUpdate }) => {
  const isEnabled = post.approval_status === 'Approved';
  return (
    <input
      type="date"
      value={post.scheduled_date || ''}
      onChange={(e) => onUpdate(e.target.value)}
      disabled={!isEnabled}
      className={cn(
        "text-xs font-mono border bg-zinc-900/60 px-2 py-1.5 w-full min-w-[130px] outline-none transition-colors",
        isEnabled
          ? "border-zinc-800 text-cyan-400 hover:border-zinc-600 cursor-pointer"
          : "border-zinc-900 text-zinc-700 cursor-not-allowed"
      )}
      data-testid={`date-picker-${post.id}`}
    />
  );
};

const Marketing = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewerPost, setViewerPost] = useState(null);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await api.get('/marketing');
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch marketing posts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const updatePost = async (postId, data) => {
    try {
      await api.put(`/marketing/${postId}`, data);
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    }
  };

  const handlePlatformChange = (postId, platforms) => {
    updatePost(postId, { platforms });
  };

  const handleApprovalChange = (postId, status) => {
    updatePost(postId, { approval_status: status });
  };

  const handleDateChange = (postId, date) => {
    updatePost(postId, { scheduled_date: date });
  };

  const stats = {
    total: posts.length,
    approved: posts.filter(p => p.approval_status === 'Approved').length,
    rejected: posts.filter(p => p.approval_status === 'Not Approved').length,
    pending: posts.filter(p => p.approval_status === '-').length,
    scheduled: posts.filter(p => p.scheduled_date).length,
  };

  return (
    <div className="space-y-6" data-testid="marketing-page">
      <AnimatePresence>
        {viewerPost && <MediaViewer post={viewerPost} onClose={() => setViewerPost(null)} />}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-4xl neon-text-cyan uppercase tracking-wider" data-testid="marketing-title">
            Marketing
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Social media content pipeline &bull; Auto-generated by n8n 24/7
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'TOTAL CONTENT', value: stats.total, color: 'text-zinc-200' },
          { label: 'APPROVED', value: stats.approved, color: 'text-green-400' },
          { label: 'REJECTED', value: stats.rejected, color: 'text-pink-400' },
          { label: 'PENDING REVIEW', value: stats.pending, color: 'text-amber-400' },
          { label: 'SCHEDULED', value: stats.scheduled, color: 'text-cyan-400' },
        ].map(stat => (
          <div key={stat.label} className="glass-card p-3" data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}>
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">{stat.label}</span>
            <span className={cn("font-mono text-2xl font-bold", stat.color)}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* n8n info banner */}
      <div className="glass-card px-4 py-2.5 flex items-center gap-3 border-cyan-900/30">
        <Megaphone size={14} className="text-cyan-400" />
        <span className="text-[10px] uppercase tracking-wider font-mono text-zinc-400">
          Content generated by n8n workflow &bull; Images & captions auto-created for all platforms &bull;
          Approval + scheduling triggers n8n posting workflow &bull; Rejections documented to Google Sheets
        </span>
      </div>

      {/* Content Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={20} className="animate-spin text-cyan-400" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
            <Megaphone size={32} className="mb-3" />
            <p className="font-mono text-sm">NO CONTENT GENERATED YET</p>
            <p className="text-xs mt-1">n8n workflow will populate content automatically</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="marketing-table">
              <thead>
                <tr className="border-b border-zinc-800/60">
                  <th className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-normal text-left px-4 py-3 w-[60px]">
                    Sr No
                  </th>
                  <th className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-normal text-left px-4 py-3 w-[120px]">
                    Media
                  </th>
                  <th className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-normal text-left px-4 py-3">
                    Caption
                  </th>
                  <th className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-normal text-left px-4 py-3 w-[200px]">
                    Platform
                  </th>
                  <th className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-normal text-left px-4 py-3 w-[160px]">
                    Approval
                  </th>
                  <th className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-normal text-left px-4 py-3 w-[160px]">
                    Schedule Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post, idx) => (
                  <motion.tr
                    key={post.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b border-zinc-800/30 hover:bg-zinc-800/10 transition-colors group"
                    data-testid={`marketing-row-${post.id}`}
                  >
                    {/* Sr No */}
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm text-zinc-500">{post.sr_no}</span>
                    </td>

                    {/* Media thumbnail with eye button */}
                    <td className="px-4 py-3">
                      <div className="relative w-[80px] h-[56px] bg-zinc-900 overflow-hidden group/media cursor-pointer"
                           data-testid={`media-thumb-${post.id}`}>
                        {post.media_type === 'video' ? (
                          <video src={post.media_url} className="w-full h-full object-cover" muted />
                        ) : (
                          <img src={post.media_url} alt="" className="w-full h-full object-cover" />
                        )}
                        <div
                          onClick={() => setViewerPost(post)}
                          className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/media:opacity-100 transition-opacity"
                          data-testid={`media-eye-btn-${post.id}`}
                        >
                          <Eye size={16} className="text-cyan-400" />
                        </div>
                      </div>
                    </td>

                    {/* Caption */}
                    <td className="px-4 py-3">
                      <p className="text-xs text-zinc-300 font-mono leading-relaxed line-clamp-2" data-testid={`caption-${post.id}`}>
                        {post.caption}
                      </p>
                    </td>

                    {/* Platform multi-select */}
                    <td className="px-4 py-3">
                      <PlatformSelect
                        selected={post.platforms || []}
                        onChange={(platforms) => handlePlatformChange(post.id, platforms)}
                        postId={post.id}
                      />
                    </td>

                    {/* Approval status */}
                    <td className="px-4 py-3">
                      <ApprovalCell
                        post={post}
                        onUpdate={(status) => handleApprovalChange(post.id, status)}
                      />
                    </td>

                    {/* Date picker */}
                    <td className="px-4 py-3">
                      <DatePickerCell
                        post={post}
                        onUpdate={(date) => handleDateChange(post.id, date)}
                      />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* n8n workflow info */}
      <div className="glass-card p-4">
        <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-3">N8N WORKFLOW STATUS</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="border border-zinc-800/50 p-3">
            <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">Content Generation</span>
            <span className="text-xs font-mono text-green-400">ACTIVE — 24/7</span>
            <p className="text-[10px] text-zinc-600 mt-1">Generates images, videos & captions for all platforms</p>
          </div>
          <div className="border border-zinc-800/50 p-3">
            <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">Post Scheduler</span>
            <span className="text-xs font-mono text-cyan-400">WAITING</span>
            <p className="text-[10px] text-zinc-600 mt-1">Posts when Approval = Approved & Date is set</p>
          </div>
          <div className="border border-zinc-800/50 p-3">
            <span className="text-[10px] uppercase tracking-widest text-zinc-600 block mb-1">Rejection Logger</span>
            <span className="text-xs font-mono text-pink-400">ACTIVE</span>
            <p className="text-[10px] text-zinc-600 mt-1">Logs rejected posts with date to Google Sheets</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Marketing;
