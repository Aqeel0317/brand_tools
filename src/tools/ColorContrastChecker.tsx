// src/tools/ColorContrastChecker.tsx
import React, { useMemo, useState } from 'react';
import { Card, Button, Alert, message, Tooltip } from 'antd';
import { Contrast, Copy, RefreshCw, CheckCircle2, XCircle, Pipette } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

// ---- Color math helpers ----

const hexToRgb = (hex: string): [number, number, number] | null => {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return [r, g, b];
};

const relativeLuminance = ([r, g, b]: [number, number, number]) => {
  const channel = (c: number) => {
    const cs = c / 255;
    return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  };
  const [rl, gl, bl] = [channel(r), channel(g), channel(b)];
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
};

const contrastRatio = (hexA: string, hexB: string): number | null => {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return null;
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
};

const isValidHex = (hex: string) => hexToRgb(hex) !== null;

interface WcagResult {
  label: string;
  required: number;
  passes: boolean;
}

export const ColorContrastChecker: React.FC = () => {
  const [foreground, setForeground] = useState<string>('#1E293B');
  const [background, setBackground] = useState<string>('#F8FAFC');

  const fgValid = isValidHex(foreground);
  const bgValid = isValidHex(background);
  const ratio = useMemo(
    () => (fgValid && bgValid ? contrastRatio(foreground, background) : null),
    [foreground, background, fgValid, bgValid]
  );

  const results: WcagResult[] = useMemo(() => {
    if (ratio === null) return [];
    return [
      { label: 'AA — Normal text', required: 4.5, passes: ratio >= 4.5 },
      { label: 'AA — Large text', required: 3, passes: ratio >= 3 },
      { label: 'AAA — Normal text', required: 7, passes: ratio >= 7 },
      { label: 'AAA — Large text', required: 4.5, passes: ratio >= 4.5 },
    ];
  }, [ratio]);

  const swapColors = () => {
    setForeground(background);
    setBackground(foreground);
  };

  const randomizeColors = () => {
    const rand = () =>
      '#' +
      Math.floor(Math.random() * 0xffffff)
        .toString(16)
        .padStart(6, '0');
    setForeground(rand());
    setBackground(rand());
  };

  const copyRatio = () => {
    if (ratio === null) return;
    navigator.clipboard.writeText(`${ratio.toFixed(2)}:1`);
    message.success('Contrast ratio copied to clipboard!');
  };

  const handleHexInput = (value: string, setter: (v: string) => void) => {
    let v = value;
    if (v && !v.startsWith('#')) v = '#' + v;
    setter(v);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Contrast className="w-6 h-6 text-sky-600" /> Color Contrast Checker (WCAG)
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Check foreground and background color pairs against WCAG 2.1 AA/AAA accessibility
          thresholds, entirely offline in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Color inputs */}
        <Card title="1. Choose Colors" className="shadow-xs">
          <div className="space-y-5">
            <div className="space-y-2">
              <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Pipette className="w-3.5 h-3.5 text-slate-400" /> Text (foreground) color
              </span>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={fgValid ? foreground : '#000000'}
                  onChange={(e) => setForeground(e.target.value)}
                  className="w-11 h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                />
                <input
                  type="text"
                  value={foreground}
                  onChange={(e) => handleHexInput(e.target.value, setForeground)}
                  placeholder="#1E293B"
                  className={`flex-1 font-mono text-sm px-3 py-2 rounded-lg border ${
                    fgValid ? 'border-slate-200' : 'border-red-400 bg-red-50'
                  } focus:outline-none focus:ring-2 focus:ring-sky-400`}
                />
              </div>
              {!fgValid && <p className="text-xs text-red-500">Enter a valid hex color, e.g. #1E293B</p>}
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Pipette className="w-3.5 h-3.5 text-slate-400" /> Background color
              </span>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={bgValid ? background : '#ffffff'}
                  onChange={(e) => setBackground(e.target.value)}
                  className="w-11 h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                />
                <input
                  type="text"
                  value={background}
                  onChange={(e) => handleHexInput(e.target.value, setBackground)}
                  placeholder="#F8FAFC"
                  className={`flex-1 font-mono text-sm px-3 py-2 rounded-lg border ${
                    bgValid ? 'border-slate-200' : 'border-red-400 bg-red-50'
                  } focus:outline-none focus:ring-2 focus:ring-sky-400`}
                />
              </div>
              {!bgValid && <p className="text-xs text-red-500">Enter a valid hex color, e.g. #F8FAFC</p>}
            </div>

            <div className="flex gap-2 pt-1">
              <Tooltip title="Swap foreground and background">
                <Button icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={swapColors}>
                  Swap
                </Button>
              </Tooltip>
              <Button onClick={randomizeColors}>Randomize</Button>
              {ratio !== null && (
                <Button icon={<Copy className="w-3.5 h-3.5" />} onClick={copyRatio}>
                  Copy Ratio
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Preview + results */}
        <Card title="2. Preview & WCAG Results" className="shadow-xs">
          {ratio === null ? (
            <Alert type="warning" showIcon message="Enter two valid hex colors to see contrast results." />
          ) : (
            <div className="space-y-4">
              <div
                className="rounded-xl border border-slate-200 p-6 flex flex-col items-center justify-center gap-1 min-h-[140px]"
                style={{ backgroundColor: background, color: foreground }}
              >
                <span className="text-2xl font-bold">Aa Bb Cc</span>
                <span className="text-sm">The quick brown fox jumps over the lazy dog.</span>
              </div>

              <div className="text-center">
                <span className="text-3xl font-extrabold text-slate-900">{ratio.toFixed(2)}</span>
                <span className="text-slate-500 text-sm">:1 contrast ratio</span>
              </div>

              <div className="space-y-2">
                {results.map((r) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                      r.passes ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {r.passes ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      {r.label}
                    </span>
                    <span>Needs ≥ {r.required}:1</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <AdContainer slotType="in-page-push" />

      {/* SEO Text Block */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-3 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">
          Why check color contrast against WCAG guidelines?
        </h3>
        <p>
          The Web Content Accessibility Guidelines (WCAG 2.1) require a minimum contrast ratio
          between text and its background so content stays legible for users with low vision or
          color blindness. This tool computes the relative luminance of your chosen colors and
          checks it against the AA and AAA thresholds for both normal and large text, so designers
          and developers can validate a palette before shipping it.
        </p>
      </div>
    </div>
  );
};