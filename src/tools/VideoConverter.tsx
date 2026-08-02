// src/tools/VideoConverter.tsx
import React, { useRef, useState } from 'react';
import { Card, Button, Alert, message, Progress } from 'antd';
import { Film, Upload, Download, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

// mp4box.js is loaded lazily so it doesn't bloat the initial bundle for users
// who never open this tool. `npm install mp4box` first.
// Docs: https://github.com/gpac/mp4box.js

const MAX_SIZE_BYTES = 200 * 1024 * 1024; // 200MB

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

type Status = 'idle' | 'reading' | 'remuxing' | 'done' | 'unsupported' | 'error';

export const VideoConverter: React.FC = () => {
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [outputUrl, setOutputUrl] = useState<string>('');
  const [outputName, setOutputName] = useState<string>('');

  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setFileName('');
    setFileSize(0);
    setStatus('idle');
    setProgress(0);
    setErrorMsg('');
    setOutputUrl('');
    setOutputName('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const onSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOutputUrl('');
    setErrorMsg('');
    setProgress(0);

    const isMov =
      file.name.toLowerCase().endsWith('.mov') ||
      file.type === 'video/quicktime' ||
      file.type === 'video/x-quicktime';

    if (!isMov) {
      setStatus('unsupported');
      setErrorMsg('This file is not supported. Please upload a .mov file.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setStatus('unsupported');
      setErrorMsg(
        `This file is not supported — it is ${formatBytes(
          file.size
        )}, which exceeds the 200MB limit for browser-based conversion.`
      );
      return;
    }

    setFileName(file.name);
    setFileSize(file.size);
    await remux(file);
  };

  const remux = async (file: File) => {
    setStatus('reading');
    setProgress(10);

    try {
      // Lazy-load mp4box so it's only pulled in when this tool is used
      const MP4BoxModule: any = await import('mp4box');
      const MP4Box = MP4BoxModule.default ?? MP4BoxModule;

      const buffer = await file.arrayBuffer();
      setStatus('remuxing');
      setProgress(35);

      const mp4boxFile = MP4Box.createFile();
      let hasCompatibleTrack = false;

      mp4boxFile.onError = (_err: string) => {
        setStatus('unsupported');
        setErrorMsg(
          'This file is not supported. Its video/audio codec (e.g. ProRes or an uncommon format) cannot be repackaged into MP4 in the browser.'
        );
      };

      mp4boxFile.onReady = (info: any) => {
        hasCompatibleTrack = Array.isArray(info?.tracks) && info.tracks.length > 0;
        setProgress(60);
        // Ask mp4box to extract all samples so it can rebuild a flat, seekable mp4
        info.tracks.forEach((track: any) => {
          mp4boxFile.setExtractionOptions(track.id, null, { nbSamples: 1000 });
        });
        mp4boxFile.start();
      };

      mp4boxFile.onSamples = () => {
        setProgress(80);
      };

      (buffer as any).fileStart = 0;
      mp4boxFile.appendBuffer(buffer);
      mp4boxFile.flush();

      if (!hasCompatibleTrack) {
        setStatus('unsupported');
        setErrorMsg(
          'This file is not supported. No MP4-compatible video/audio track was found inside this MOV.'
        );
        return;
      }

      const mp4Buffer = mp4boxFile.getBuffer();
      setProgress(95);

      const blob = new Blob([mp4Buffer], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      const outName = file.name.replace(/\.mov$/i, '') + '.mp4';

      setOutputUrl(url);
      setOutputName(outName);
      setStatus('done');
      setProgress(100);
    } catch (err: any) {
      setStatus('unsupported');
      setErrorMsg(
        'This file is not supported. It could not be repackaged into MP4 in the browser — try a MOV exported with standard H.264/HEVC + AAC codecs.'
      );
    }
  };

  const handleDownload = () => {
    if (!outputUrl) return;

    if ((window as any).show_monetag_ad) {
      (window as any).show_monetag_ad();
    }

    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = outputName || 'converted-video.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    message.success('MP4 file downloaded!');
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Film className="w-6 h-6 text-rose-600" /> MOV to MP4 Converter
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Instantly repackage QuickTime .mov files into universally-playable .mp4 — a fast,
          lossless container remux that runs entirely in your browser. Max file size: 200MB.
        </p>
      </div>

      {status === 'idle' && (
        <Card className="shadow-xs">
          <label className="flex items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-10 cursor-pointer hover:border-rose-500 hover:bg-rose-50/40 bg-slate-50 transition-colors">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 flex items-center justify-center">
                <Upload className="w-6 h-6 text-rose-600" />
              </div>
              <span className="text-sm font-semibold text-rose-600 block">Click to upload a .mov file</span>
              <p className="text-[11px] text-slate-400">Max size 200MB · H.264/HEVC + AAC works best</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".mov,video/quicktime"
              onChange={onSelectFile}
              className="hidden"
            />
          </label>
        </Card>
      )}

      {(status === 'reading' || status === 'remuxing') && (
        <Card className="shadow-xs">
          <div className="space-y-3 text-center py-6">
            <p className="text-sm font-medium text-slate-700">
              {status === 'reading' ? 'Reading file…' : 'Remuxing into MP4 container…'}
            </p>
            <Progress percent={progress} showInfo={false} strokeColor="#e11d48" />
            <p className="text-[11px] text-slate-400">{fileName} · {formatBytes(fileSize)}</p>
          </div>
        </Card>
      )}

      {status === 'unsupported' && (
        <Card className="shadow-xs">
          <Alert
            type="error"
            showIcon
            icon={<XCircle className="w-5 h-5" />}
            message="This file is not supported"
            description={errorMsg}
          />
          <Button className="mt-4" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={reset}>
            Try another file
          </Button>
        </Card>
      )}

      {status === 'done' && (
        <Card className="shadow-xs">
          <div className="text-center space-y-4 py-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Conversion complete</p>
              <p className="text-[11px] text-slate-400 mt-1">
                {fileName} · {formatBytes(fileSize)} → {outputName}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Button
                type="primary"
                icon={<Download className="w-4 h-4" />}
                onClick={handleDownload}
                className="bg-rose-600 hover:!bg-rose-700 border-none"
              >
                Download MP4
              </Button>
              <Button icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={reset}>
                Convert another
              </Button>
            </div>
          </div>
        </Card>
      )}

      <AdContainer slotType="banner" />

      {/* SEO Text Block */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-3 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">How this MOV to MP4 converter works</h3>
        <p>
          Most .mov files exported by iPhones, cameras, and screen recorders already contain
          H.264 or HEVC video with AAC audio — codecs that MP4 supports natively. Instead of
          slow, lossy re-encoding, this tool repackages (remuxes) the existing video and audio
          streams directly into a standard MP4 container, entirely inside your browser. Files
          using unsupported codecs, such as Apple ProRes, will be flagged as unsupported rather
          than silently failing.
        </p>
      </div>
    </div>
  );
};