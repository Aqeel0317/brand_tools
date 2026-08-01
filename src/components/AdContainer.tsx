// src/components/AdContainer.tsx
import React from 'react';

interface AdContainerProps {
  slotType: 'banner' | 'in-page-push';
}

export const AdContainer: React.FC<AdContainerProps> = ({ slotType }) => {
  return (
    <div className="my-6 p-4 border border-dashed border-slate-300 rounded-lg bg-slate-50/50 text-center text-xs text-slate-400">
      {/* Replace this div content with your Monetag script tags in production */}
      <span>Monetag Ad Space ({slotType})</span>
    </div>
  );
};