// src/tools/ImageCompressor.tsx
import React, { useRef, useState } from 'react';
import { Card, Button, Slider, Radio, message } from 'antd';
import { Minimize2, Upload, Download, RefreshCw, ArrowRight } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

interface CompressionResult {
  url: string;
  sizeBytes: number;
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const ImageCompressor: React.FC = () => {
  const [originalSrc, setOriginalSrc] = useState<string>('');
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);
  const [quality, setQuality] = useState<number>(0.75);
  const [format, setFormat] = useState<OutputFormat>('image/jpeg');
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const imgRef = useRef<HTMLImageElement>(null);

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOriginalSize(file.size);
    setResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result?.toString() || '';
      setOriginalSrc(src);
      const probe = new Image();
      probe.onload = () => {
        setOriginalDims({ w: probe.naturalWidth, h: probe.naturalHeight });
        compress(src, quality, format);
      };
      probe.src = src;
    };
    reader.readAsDataURL(file);
  };

  const compress = (src: string, q: number, fmt: OutputFormat) => {
    const image = new Image();
    image.onload = () => {
      setIsProcessing(true);
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      // PNG output ignores alpha loss; fill white behind transparency for jpeg
      if (fmt === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(image, 0, 0);

      const dataUrl = canvas.toDataURL(fmt, fmt === 'image/png' ? undefined : q);
      const approxBytes = Math.round((dataUrl.length - 'data:image/xxxx;base64,'.length) * 0.75);
      setResult({ url: dataUrl, sizeBytes: approxBytes });
      setIsProcessing(false);
    };
    image.src = src;
  };

  const handleQualityChange = (val: number) => {
    setQuality(val);
    if (originalSrc) compress(originalSrc, val, format);
  };

  const handleFormatChange = (val: OutputFormat) => {
    setFormat(val);
    if (originalSrc) compress(originalSrc, quality, val);
  };

  const handleDownload = () => {
    if (!result) return;

    if ((window as any).show_monetag_ad) {
      (window as any).show_monetag_ad();
    }

    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    const a = document.createElement('a');
    a.href = result.url;
    a.download = `compressed-image.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    message.success('Compressed image downloaded!');
  };

  const savings =
    result && originalSize > 0 ? Math.max(0, Math.round((1 - result.sizeBytes / originalSize) * 100)) : 0;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Minimize2 className="w-6 h-6 text-orange-600" /> Image Compressor
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Shrink photo file sizes by adjusting quality and output format, with a live before/after
          comparison — compression runs entirely in your browser.
        </p>
      </div>

      {!originalSrc && (
        <Card className="shadow-xs">
          <label className="flex items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-10 cursor-pointer hover:border-orange-500 hover:bg-orange-50/40 bg-slate-50 transition-colors">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-orange-100 flex items-center justify-center">
                <Upload className="w-6 h-6 text-orange-600" />
              </div>
              <span className="text-sm font-semibold text-orange-600 block">Click to upload an image</span>
              <p className="text-[11px] text-slate-400">Supports PNG, JPG, WebP</p>
            </div>
            <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
          </label>
        </Card>
      )}

      {originalSrc && (
        <div className="space-y-6">
          {/* Controls */}
          <Card title="Compression Settings" className="shadow-xs">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <span className="text-sm font-medium text-slate-700">Output format:</span>
                <Radio.Group value={format} onChange={(e) => handleFormatChange(e.target.value)} buttonStyle="solid">
                  <Radio.Button value="image/jpeg">JPG</Radio.Button>
                  <Radio.Button value="image/webp">WebP</Radio.Button>
                  <Radio.Button value="image/png">PNG</Radio.Button>
                </Radio.Group>
              </div>

              {format !== 'image/png' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm text-slate-700">
                    <span className="font-medium">Quality</span>
                    <span className="font-mono text-xs text-slate-500">{Math.round(quality * 100)}%</span>
                  </div>
                  <Slider
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={quality}
                    onChange={handleQualityChange}
                    tooltip={{ formatter: (v) => `${Math.round((v ?? 0.75) * 100)}%` }}
                  />
                  <p className="text-[11px] text-slate-400">
                    Lower quality = smaller file size. 70–80% is a good balance for photos.
                  </p>
                </div>
              )}

              <label className="inline-flex items-center gap-2 border border-slate-300 rounded-lg px-3 py-1.5 cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors text-xs font-medium text-slate-600">
                <RefreshCw className="w-3.5 h-3.5" /> Replace image
                <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
              </label>
            </div>
          </Card>

          {/* Before / After comparison */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
            <Card
              title="Original"
              className="shadow-xs"
              extra={<span className="text-xs font-mono text-slate-500">{formatBytes(originalSize)}</span>}
            >
              <div className="bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] bg-slate-50 rounded-lg border p-3 flex items-center justify-center min-h-[220px]">
                <img
                  ref={imgRef}
                  src={originalSrc}
                  alt="Original upload"
                  className="max-h-52 max-w-full object-contain rounded"
                />
              </div>
              {originalDims && (
                <p className="text-[11px] text-slate-400 mt-2 text-center">
                  {originalDims.w} × {originalDims.h}px
                </p>
              )}
            </Card>

            <div className="flex md:flex-col items-center justify-center gap-1 text-orange-500">
              <ArrowRight className="w-5 h-5 hidden md:block" />
              <ArrowRight className="w-5 h-5 md:hidden rotate-90" />
              {result && savings > 0 && (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                  -{savings}%
                </span>
              )}
            </div>

            <Card
              title="Compressed"
              className="shadow-xs"
              extra={
                result ? (
                  <span className="text-xs font-mono text-emerald-600 font-semibold">
                    {formatBytes(result.sizeBytes)}
                  </span>
                ) : null
              }
            >
              <div className="bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] bg-slate-50 rounded-lg border p-3 flex items-center justify-center min-h-[220px]">
                {result ? (
                  <img
                    src={result.url}
                    alt="Compressed result"
                    className="max-h-52 max-w-full object-contain rounded"
                  />
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    {isProcessing ? 'Compressing…' : 'Adjust settings to compress'}
                  </span>
                )}
              </div>
              {result && (
                <Button
                  type="primary"
                  block
                  icon={<Download className="w-4 h-4" />}
                  onClick={handleDownload}
                  className="bg-orange-600 hover:!bg-orange-700 border-none mt-3 flex items-center justify-center gap-1.5"
                >
                  Download Compressed Image
                </Button>
              )}
            </Card>
          </div>
        </div>
      )}

      <AdContainer slotType="banner" />

      {/* SEO Text Block */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-3 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">Compress images without losing control over quality</h3>
        <p>
          Large photos slow down websites and fill up storage quotas. This compressor re-encodes
          your image on an HTML canvas with an adjustable quality setting, so you can see the exact
          file-size trade-off before downloading — no upload queue, no watermark, and no file size
          limit imposed by a server.
        </p>
      </div>
    </div>
  );
};