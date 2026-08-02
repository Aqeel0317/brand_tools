import React, { useState, useRef, useCallback } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Card, Button, InputNumber, Slider, Tooltip } from 'antd';
import {
  Download,
  Upload,
  Crop as CropIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  Wand2,
} from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const MAGNIFIER_SIZE = 180;
const MAGNIFIER_POWER = 2.5;

export const ImageResizer: React.FC = () => {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [targetWidth, setTargetWidth] = useState<number | null>(null);
  const [targetHeight, setTargetHeight] = useState<number | null>(null);
  const [outputUrl, setOutputUrl] = useState<string>('');

  // Zoom / magnifier state
  const [zoom, setZoom] = useState<number>(1);
  const [showMagnifier, setShowMagnifier] = useState<boolean>(false);
  const [magnifierPos, setMagnifierPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [bgPos, setBgPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const imgRef = useRef<HTMLImageElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImgSrc(reader.result?.toString() || '');
        setZoom(1);
        setOutputUrl('');
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleExportResizedImage = () => {
    if (!imgRef.current) return;

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // account for on-screen zoom so exported crop coordinates map back to natural pixels
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const sourceX = completedCrop ? completedCrop.x * scaleX : 0;
    const sourceY = completedCrop ? completedCrop.y * scaleY : 0;
    const sourceWidth = completedCrop ? completedCrop.width * scaleX : image.naturalWidth;
    const sourceHeight = completedCrop ? completedCrop.height * scaleY : image.naturalHeight;

    canvas.width = targetWidth || sourceWidth;
    canvas.height = targetHeight || sourceHeight;

    ctx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

    setOutputUrl(canvas.toDataURL('image/png'));
  };

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const image = imgRef.current;
    const wrap = imgWrapRef.current;
    if (!image || !wrap) return;

    const rect = image.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      setShowMagnifier(false);
      return;
    }

    const wrapRect = wrap.getBoundingClientRect();
    setMagnifierPos({
      x: e.clientX - wrapRect.left,
      y: e.clientY - wrapRect.top,
    });

    const bgX = (x / rect.width) * 100;
    const bgY = (y / rect.height) * 100;
    setBgPos({ x: bgX, y: bgY });
    setShowMagnifier(true);
  }, []);

  const resetZoom = () => setZoom(1);

  return (
    <div className="max-w-5xl mx-auto px-4 w-full space-y-4">
      <Card
        className="border-0 shadow-lg rounded-2xl overflow-hidden"
        styles={{ body: { padding: 0 } }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-5">
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <CropIcon className="w-5 h-5 text-white" />
            </span>
            Image Resizer & Precision Cropper
          </h2>
          <p className="text-xs text-indigo-100/90 pl-11">
            Drag the handles to crop, hover to magnify, zoom to fine-tune — 100% browser-based, nothing leaves your device.
          </p>
        </div>

        <div className="p-6">
          {!imgSrc && (
            <label className="flex items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-10 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/40 bg-slate-50 transition-colors duration-200">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-indigo-100 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-indigo-600" />
                </div>
                <span className="text-sm font-semibold text-indigo-600 block">Click to upload an image</span>
                <p className="text-[11px] text-slate-400">Supports PNG, JPG, WebP, SVG</p>
              </div>
              <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
            </label>
          )}

          {imgSrc && (
            <div className="space-y-5">
              {/* Toolbar */}
              <div className="flex flex-wrap gap-4 items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex gap-3 items-center flex-wrap">
                  <span className="text-xs font-semibold text-slate-700">Custom Dimensions:</span>
                  <InputNumber
                    placeholder="Width (px)"
                    value={targetWidth}
                    onChange={(val) => setTargetWidth(val)}
                    className="w-28"
                  />
                  <span className="text-xs text-slate-400">×</span>
                  <InputNumber
                    placeholder="Height (px)"
                    value={targetHeight}
                    onChange={(val) => setTargetHeight(val)}
                    className="w-28"
                  />
                </div>

                <div className="flex gap-2 items-center">
                  <label className="flex items-center justify-center border border-slate-300 rounded-lg px-3 py-1.5 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-xs font-medium text-slate-600">
                    Replace image
                    <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
                  </label>
                  <Button
                    type="primary"
                    onClick={handleExportResizedImage}
                    icon={<Wand2 className="w-4 h-4" />}
                    className="bg-indigo-600 hover:!bg-indigo-700 flex items-center gap-1.5 shadow-sm"
                  >
                    Process & Export
                  </Button>
                </div>
              </div>

              {/* Zoom controls */}
              <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
                <Tooltip title="Zoom out">
                  <Button
                    size="small"
                    shape="circle"
                    icon={<ZoomOut className="w-3.5 h-3.5" />}
                    onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.25).toFixed(2)))}
                    disabled={zoom <= MIN_ZOOM}
                  />
                </Tooltip>
                <Slider
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step={0.05}
                  value={zoom}
                  onChange={(val) => setZoom(val)}
                  className="flex-1"
                  tooltip={{ formatter: (v) => `${(v ?? 1).toFixed(2)}x` }}
                />
                <Tooltip title="Zoom in">
                  <Button
                    size="small"
                    shape="circle"
                    icon={<ZoomIn className="w-3.5 h-3.5" />}
                    onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.25).toFixed(2)))}
                    disabled={zoom >= MAX_ZOOM}
                  />
                </Tooltip>
                <div className="w-px h-5 bg-slate-200" />
                <span className="text-xs font-mono text-slate-500 min-w-[3.5rem] text-center">
                  {zoom.toFixed(2)}x
                </span>
                <Tooltip title="Reset zoom">
                  <Button
                    size="small"
                    shape="circle"
                    icon={<RotateCcw className="w-3.5 h-3.5" />}
                    onClick={resetZoom}
                    disabled={zoom === 1}
                  />
                </Tooltip>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 ml-auto">
                  <Search className="w-3.5 h-3.5" />
                  Hover image to magnify
                </div>
              </div>

              {/* Crop / magnifier area */}
              <div
                ref={imgWrapRef}
                className="relative flex justify-center bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.300)_1px,transparent_0)] bg-[length:16px_16px] bg-slate-900/[0.03] p-4 rounded-xl border border-slate-200 overflow-auto"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setShowMagnifier(false)}
              >
                <ReactCrop crop={crop} onChange={(c) => setCrop(c)} onComplete={(c) => setCompletedCrop(c)}>
                  <img
                    ref={imgRef}
                    src={imgSrc}
                    alt="Source"
                    className="max-h-[500px] object-contain transition-transform duration-150 ease-out select-none rounded-md shadow-sm"
                    style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                    draggable={false}
                  />
                </ReactCrop>

                {showMagnifier && imgSrc && (
                  <div
                    className="pointer-events-none absolute rounded-full border-4 border-white shadow-2xl ring-1 ring-slate-300 z-10"
                    style={{
                      width: MAGNIFIER_SIZE,
                      height: MAGNIFIER_SIZE,
                      left: magnifierPos.x - MAGNIFIER_SIZE / 2,
                      top: magnifierPos.y - MAGNIFIER_SIZE / 2,
                      backgroundImage: `url(${imgSrc})`,
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: `${(imgRef.current?.width || 0) * MAGNIFIER_POWER}px ${
                        (imgRef.current?.height || 0) * MAGNIFIER_POWER
                      }px`,
                      backgroundPosition: `${bgPos.x}% ${bgPos.y}%`,
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      <AdContainer slotType="banner" />

      {outputUrl && (
        <Card className="text-center space-y-3 border-0 shadow-lg rounded-2xl bg-gradient-to-b from-emerald-50 to-white">
          <h3 className="font-semibold text-slate-800 text-sm flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            Processed Output
          </h3>
          <img
            src={outputUrl}
            alt="Resized Result"
            className="mx-auto max-h-64 border border-slate-200 rounded-xl shadow-sm"
          />
          <a
            href={outputUrl}
            download="resized-image.png"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" /> Download Processed Image
          </a>
        </Card>
      )}
    </div>
  );
};