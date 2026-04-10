import type { ProductRecommendation } from '../types';

interface RecommendationCardProps {
  recommendation: ProductRecommendation;
}

const statusStyles: Record<string, string> = {
  in_stock: 'bg-green-500/15 text-green-600',
  low_stock: 'bg-yellow-500/15 text-yellow-600',
  out_of_stock: 'bg-red-500/15 text-red-600',
};

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  return (
    <div className="min-w-[160px] rounded-lg border border-accent-border bg-accent-bg px-3.5 py-2.5">
      <div className="mb-1.5 text-sm font-medium text-text-heading">
        {recommendation.productName}
      </div>
      <div className="flex items-center justify-between text-[13px]">
        <span className="font-semibold text-text-heading">
          ${recommendation.price.toFixed(2)}
        </span>
        <span
          className={`capitalize rounded px-1.5 py-0.5 text-xs ${statusStyles[recommendation.availabilityStatus] ?? ''}`}
        >
          {recommendation.availabilityStatus.replace(/_/g, ' ')}
        </span>
      </div>
    </div>
  );
}
