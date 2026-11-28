import { Check } from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'accepted', label: 'Kitchen Prep' },
  { key: 'calling_rider', label: 'Calling Courier' },
  { key: 'rider_assigned', label: 'Courier Assigned' },
  { key: 'picked_up', label: 'En Route' },
  { key: 'delivered', label: 'Delivered' },
];

export function OrderStepper({ status }) {
  if (status === 'rejected' || status === 'cancelled') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-4 py-3 text-xs text-[#9B9BA5]">
        {status === 'rejected'
          ? 'This order ticket was declined by the kitchen partner.'
          : 'This order was cancelled.'}
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    STEPS.findIndex((step) => step.key === status)
  );
  const progressPct = (activeIndex / (STEPS.length - 1)) * 100;

  return (
    <div className="w-full py-1">
      {/* Desktop Stepper */}
      <div className="hidden sm:block">
        <div className="relative mx-4 mb-3 flex items-center justify-between">
          <div className="absolute left-0 right-0 top-1/2 h-[1px] -translate-y-1/2 bg-white/[0.08]" />
          <div
            className="absolute left-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#F97316] transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
          {STEPS.map((step, idx) => {
            const isCompleted = idx < activeIndex || status === 'delivered';
            const isCurrent = idx === activeIndex && status !== 'delivered';

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center">
                <div
                  className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] transition-colors ${
                    isCompleted
                      ? 'border-[#F97316] bg-[#F97316] text-[#08080A]'
                      : isCurrent
                      ? 'border-[#F97316] bg-[#121217] text-[#F97316]'
                      : 'border-white/[0.12] bg-[#0A0A0E] text-[#656570]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  ) : (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isCurrent ? 'bg-[#F97316]' : 'bg-[#656570]'
                      }`}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-6 gap-2 text-center">
          {STEPS.map((step, idx) => {
            const isDoneOrCurrent = idx <= activeIndex;
            return (
              <span
                key={step.key}
                className={`text-[11px] ${
                  isDoneOrCurrent ? 'font-medium text-[#F4F4F6]' : 'text-[#656570]'
                }`}
              >
                {step.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Mobile Stepper */}
      <div className="space-y-2 sm:hidden">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < activeIndex || status === 'delivered';
          const isCurrent = idx === activeIndex && status !== 'delivered';
          return (
            <div key={step.key} className="flex items-center gap-2.5">
              <div
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  isCompleted
                    ? 'border-[#F97316] bg-[#F97316] text-[#08080A]'
                    : isCurrent
                    ? 'border-[#F97316] bg-[#121217] text-[#F97316]'
                    : 'border-white/[0.12] bg-[#0A0A0E] text-[#656570]'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                ) : (
                  <span
                    className={`h-1 w-1 rounded-full ${
                      isCurrent ? 'bg-[#F97316]' : 'bg-[#656570]'
                    }`}
                  />
                )}
              </div>
              <span
                className={`text-xs ${
                  idx <= activeIndex ? 'font-medium text-[#F4F4F6]' : 'text-[#656570]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
