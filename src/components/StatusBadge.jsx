const STATUS_CONFIG = {
  pending: {
    label: 'Awaiting Kitchen',
    dot: 'bg-amber-400',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
  },
  accepted: {
    label: 'Preparing',
    dot: 'bg-[#F97316]',
    text: 'text-[#F97316]',
    bg: 'bg-[#F97316]/10 border-[#F97316]/25',
  },
  calling_rider: {
    label: 'Calling Courier',
    dot: 'bg-[#F97316] animate-pulse',
    text: 'text-[#F97316]',
    bg: 'bg-[#F97316]/15 border-[#F97316]/30',
  },
  rider_assigned: {
    label: 'Courier Assigned',
    dot: 'bg-sky-400',
    text: 'text-sky-400',
    bg: 'bg-sky-500/10 border-sky-500/20',
  },
  picked_up: {
    label: 'En Route',
    dot: 'bg-sky-400',
    text: 'text-sky-400',
    bg: 'bg-sky-500/10 border-sky-500/20',
  },
  delivered: {
    label: 'Delivered',
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
  },
  rejected: {
    label: 'Declined',
    dot: 'bg-rose-400',
    text: 'text-rose-400',
    bg: 'bg-rose-500/10 border-rose-500/20',
  },
  cancelled: {
    label: 'Cancelled',
    dot: 'bg-[#656570]',
    text: 'text-[#8E8E98]',
    bg: 'bg-white/[0.04] border-white/[0.08]',
  },
};

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    dot: 'bg-[#656570]',
    text: 'text-[#8E8E98]',
    bg: 'bg-white/[0.04] border-white/[0.08]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cfg.bg} ${cfg.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      <span>{cfg.label}</span>
    </span>
  );
}
