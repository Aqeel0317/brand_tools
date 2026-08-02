import React, { useState, useRef } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Card, Button, InputNumber } from 'antd';
import { Download, Upload, Crop as CropIcon } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

export const ImageResizer: React.FC = () => {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [targetWidth, setTargetWidth] = useState<number | null>(null);
  const [targetHeight, setTargetHeight] = useState<number | null>(null);
  const [outputUrl, setOutputUrl] = useState<string>('');

  const imgRef = useRef<HTMLImageElement>(null);

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleExportResizedImage = () => {
    if (!imgRef.current) return;

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

  return (
    <div className="max-w-5xl mx-auto px-4 w-full space-y-4">
      <Card className="shadow-xs border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-1 flex items-center gap-2">
          <CropIcon className="w-5 h-5 text-indigo-600" /> Image Resizer & Multi-Point Cropper
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Drag handles from any corner/side to crop or enter custom dimensions in pixels. 100% browser-based.
        </p>

        <label className="flex items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 cursor-pointer hover:border-indigo-500 bg-slate-50 transition">
          <div className="text-center space-y-1">
            <Upload className="w-6 h-6 text-slate-400 mx-auto" />
            <span className="text-xs font-semibold text-indigo-600">Click to upload image</span>
            <p className="text-[11px] text-slate-400">Supports PNG, JPG, WebP, SVG</p>
          </div>
          <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
        </label>

        {imgSrc && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap gap-4 items-center justify-between bg-slate-100 p-3 rounded-lg border border-slate-200">
              <div className="flex gap-3 items-center">
                <span className="text-xs font-semibold text-slate-700">Custom Dimensions:</span>
                <InputNumber
                  placeholder="Width (px)"
                  value={targetWidth}
                  onChange={(val) => setTargetWidth(val)}
                  className="w-28 text-xs"
                />
                <span className="text-xs text-slate-400">×</span>
                <InputNumber
                  placeholder="Height (px)"
                  value={targetHeight}
                  onChange={(val) => setTargetHeight(val)}
                  className="w-28 text-xs"
                />
              </div>

              <Button
                type="primary"
                onClick={handleExportResizedImage}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Process & Export
              </Button>
            </div>

            <div className="flex justify-center bg-slate-900/5 p-4 rounded-xl border border-slate-200 overflow-auto">
              <ReactCrop crop={crop} onChange={(c) => setCrop(c)} onComplete={(c) => setCompletedCrop(c)}>
                <img ref={imgRef} src={imgSrc} alt="Source" className="max-h-[500px] object-contain" />
              </ReactCrop>
            </div>
          </div>
        )}
      </Card>

      <AdContainer slotType="banner" />

      {outputUrl && (
        <Card className="text-center space-y-3 border-emerald-200 bg-emerald-50/20">
          <h3 className="font-semibold text-slate-800 text-sm">Processed Output:</h3>
          <img src={outputUrl} alt="Resized Result" className="mx-auto max-h-64 border rounded shadow-sm" />
          <a
            href={outputUrl}
            download="resized-image.png"
            className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition"
          >
            <Download className="w-4 h-4" /> Download Processed Image
          </a>
        </Card>
      )}
    </div>
  );
};