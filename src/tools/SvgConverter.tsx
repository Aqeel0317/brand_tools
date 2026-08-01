// src/tools/SvgConverter.tsx
import React, { useState, } from 'react';
import { Card, Input, Button, Radio, InputNumber, Alert, message } from 'antd';
import { Image as ImageIcon, Download, Upload,  RefreshCw } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

const { TextArea } = Input;

export const SvgConverter: React.FC = () => {
  const [svgInput, setSvgInput] = useState<string>('');
  const [width, setWidth] = useState<number>(512);
  const [height, setHeight] = useState<number>(512);
  const [format, setFormat] = useState<'png' | 'webp'>('png');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

//   const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Default Sample SVG for instant testing
  const loadSampleSvg = () => {
    const sample = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`;
    setSvgInput(sample);
    convertSvg(sample, width, height, format);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.svg') && file.type !== 'image/svg+xml') {
      setError('Please upload a valid .svg file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setSvgInput(content);
      convertSvg(content, width, height, format);
    };
    reader.readAsText(file);
  };

  const convertSvg = (svgRaw: string, w: number, h: number, targetFormat: 'png' | 'webp') => {
    setError(null);
    if (!svgRaw.trim()) {
      setPreviewUrl(null);
      return;
    }

    try {
      // Validate SVG tag
      if (!svgRaw.includes('<svg')) {
        throw new Error('Invalid SVG content. Missing opening <svg> tag.');
      }

      const blob = new Blob([svgRaw], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL(`image/${targetFormat}`, 0.92);
          setPreviewUrl(dataUrl);
        }
        URL.revokeObjectURL(url);
      };

      img.onerror = () => {
        setError('Failed to render SVG onto Canvas. Check your SVG code syntax.');
        URL.revokeObjectURL(url);
      };

      img.src = url;
    } catch (err: any) {
      setError(err.message || 'Failed to process SVG.');
      setPreviewUrl(null);
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;

    // Trigger Monetag Ad if integrated
    if ((window as any).show_monetag_ad) {
      (window as any).show_monetag_ad();
    }

    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `converted-icon-${width}x${height}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    message.success(`Downloaded ${format.toUpperCase()} image!`);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-purple-600" /> SVG to PNG & WebP Converter
        </h2>
        <p className="text-slate-600 text-sm mt-1">
          Convert vector SVG markup or files into high-resolution transparent PNG or WebP images instantly in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input & Settings */}
        <div className="space-y-4">
          <Card title="1. Input SVG Code or File" className="shadow-xs">
            <div className="space-y-3">
              <div className="flex gap-2">
                <label className="flex-1 cursor-pointer">
                  <div className="border border-dashed border-slate-300 hover:border-purple-500 bg-slate-50 p-3 rounded-lg text-center transition flex items-center justify-center gap-2 text-xs font-medium text-slate-600">
                    <Upload className="w-4 h-4 text-purple-600" /> Upload .SVG File
                  </div>
                  <input type="file" accept=".svg" onChange={handleFileUpload} className="hidden" />
                </label>
                <Button icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={loadSampleSvg}>
                  Load Sample
                </Button>
              </div>

              <TextArea
                rows={6}
                value={svgInput}
                onChange={(e) => {
                  setSvgInput(e.target.value);
                  convertSvg(e.target.value, width, height, format);
                }}
                placeholder="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>...</svg>"
                className="font-mono text-xs"
              />
            </div>
          </Card>

          <Card title="2. Export Settings" className="shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Output Format:</span>
                <Radio.Group
                  value={format}
                  onChange={(e) => {
                    setFormat(e.target.value);
                    convertSvg(svgInput, width, height, e.target.value);
                  }}
                >
                  <Radio.Button value="png">PNG (Transparent)</Radio.Button>
                  <Radio.Button value="webp">WebP</Radio.Button>
                </Radio.Group>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-slate-700">Dimensions (px):</span>
                <div className="flex items-center gap-2">
                  <InputNumber
                    min={16}
                    max={4096}
                    value={width}
                    onChange={(v) => {
                      const val = v || 512;
                      setWidth(val);
                      convertSvg(svgInput, val, height, format);
                    }}
                  />
                  <span className="text-slate-400">×</span>
                  <InputNumber
                    min={16}
                    max={4096}
                    value={height}
                    onChange={(v) => {
                      const val = v || 512;
                      setHeight(val);
                      convertSvg(svgInput, width, val, format);
                    }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Output Preview */}
        <Card title="3. Rendered Output Preview" className="shadow-xs flex flex-col justify-between">
          {error ? (
            <Alert type="error" message={error} showIcon />
          ) : previewUrl ? (
            <div className="space-y-4 text-center">
              <div className="p-6 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] bg-slate-100 rounded-lg border flex items-center justify-center min-h-[220px]">
                <img
                  src={previewUrl}
                  alt="Converted output"
                  style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain' }}
                />
              </div>

              <p className="text-xs text-slate-500">
                Resolution: <strong className="text-slate-800">{width} × {height} px</strong> | Format: <strong className="text-purple-600 uppercase">{format}</strong>
              </p>

              <Button
                type="primary"
                size="large"
                block
                icon={<Download className="w-4 h-4" />}
                onClick={handleDownload}
                className="bg-purple-600 hover:bg-purple-700 border-none"
              >
                Download Converted {format.toUpperCase()}
              </Button>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-xs italic">
              Upload an SVG file or click "Load Sample" to generate preview.
            </div>
          )}
        </Card>
      </div>

      <AdContainer slotType="banner" />
    </div>
  );
};