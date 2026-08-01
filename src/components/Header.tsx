// src/components/Header.tsx
import React from 'react';
import { ArrowLeft, Wrench } from 'lucide-react';

interface HeaderProps {
  currentTool?: string;
  onGoHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTool, onGoHome }) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-6 py-3 shadow-xs">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer" onClick={onGoHome}>
          <div className="p-2 bg-blue-600 text-white rounded-lg font-bold">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Brand Elevate <span className="text-blue-600">Tools</span>
            </h1>
            <p className="text-xs text-slate-500">100% Free Client-Side Utilities</p>
          </div>
        </div>

        {currentTool ? (
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 transition font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> All Tools
          </button>
        ) : (
          <a
            href="https://brandselevates.online/"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Main Site →
          </a>
        )}
      </div>
    </header>
  );
};