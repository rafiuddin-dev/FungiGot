import { ShieldAlert } from 'lucide-react';

interface SafetyBannerProps {
  message?: string;
  compact?: boolean;
}

const DEFAULT_SAFETY_TEXT =
  'Educational and mycological reference only. AI-assisted identification must NEVER be used to determine whether a wild mushroom or fungus is safe to eat. Always consult a qualified local mycological society before handling or consuming any wild specimen.';

export function SafetyBanner({ message, compact = false }: SafetyBannerProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className={`border border-[#DC2626]/30 dark:border-[#F87171]/35 bg-[#FEF2F2] dark:bg-[#2A1215] text-[#7F1D1D] dark:text-[#FECACA] rounded-xl transition-colors ${
        compact ? 'px-4 py-3' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="w-5 h-5 text-[#991B1B] dark:text-[#FCA5A5] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#991B1B] dark:text-[#FCA5A5]">
            Safety Notice — Not for Edibility Decisions
          </p>
          <p className="text-sm leading-relaxed text-[#450A0A] dark:text-[#FEE2E2]">
            {message || DEFAULT_SAFETY_TEXT}
          </p>
        </div>
      </div>
    </div>
  );
}
