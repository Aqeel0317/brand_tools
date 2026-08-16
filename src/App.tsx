// src/App.tsx
import React, { useState, useEffect } from 'react';
import { ConfigProvider, Card, Tag, Input } from 'antd';
import { brandTheme } from './themeConfig';
import { Header } from './components/Header';
import { JwtDecoder } from './tools/JwtDecoder';
import { SvgConverter } from './tools/SvgConverter';
import { JsonFormatter } from './tools/JsonFormatter';
import { ImageResizer } from './tools/ImageResizer';
import { ColorContrastChecker } from './tools/ColorContrastChecker';
import { CsvJsonConverter } from './tools/CsvJsonConverter';
import { ImageCompressor } from './tools/ImageCompressor';
import { VideoConverter } from './tools/VideoConverter';
// import { ApiCollectorTool } from './tools/ApiCollectorTool';
import { 
  Key, 
  Image as ImageIcon, 
  Code, 
  Crop, 
  Search, 
  ShieldCheck, 
  Zap, 
  Lock, 
  Sparkles, 
  ArrowRight,
  Contrast,
  FileSpreadsheet,
  Minimize2,
  Film,
  Puzzle,
  SquarePlay,
  ExternalLink,
} from 'lucide-react';

interface ToolCard {
  id: string;
  title: string;
  description: string;
  category: 'Developer' | 'Design' | 'Utility' | 'Growth';
  icon: React.ReactNode;
  isReady: boolean;
  badge?: string;
  metaTitle: string;
  metaDesc: string;
  externalUrl?: string; // when set, the card opens this URL in a new tab instead of an in-app tool view
}

// Standalone YouTube Growth Copilot app — deployed on its own subdomain,
// its own login/onboarding/dashboard, own backend. This card just links out.
const YOUTUBE_APP_URL: string =
  (import.meta as any).env?.VITE_YOUTUBE_APP_URL || 'https://youtube.brandselevates.online';

// The extension redirects here after the user clicks "Show Result" in its popup.
// Keep this in sync with WEBAPP_URL in the extension's background.js.
const DASHBOARD_PATH = '/dashboard';
const DASHBOARD_TOOL_ID = 'api-collector';

const TOOLS_LIST: ToolCard[] = [
  {
    id: 'jwt-decoder',
    title: 'JWT Token Inspector',
    description: 'Instantly inspect, decode, and check expiration times for JSON Web Tokens with complete privacy.',
    category: 'Developer',
    icon: <Key className="w-5 h-5 text-blue-600" />,
    isReady: true,
    badge: 'Popular',
    metaTitle: 'Free JWT Token Inspector & Decoder | Brand Elevate Tools',
    metaDesc: 'Decode JSON Web Tokens (JWT) safely in your browser. Inspect header, payload, claims, and expiration timestamps offline.',
  },
  {
    id: 'svg-converter',
    title: 'SVG to PNG & WebP Converter',
    description: 'Transform vector SVG graphics into high-resolution transparent PNG or WebP images instantly.',
    category: 'Design',
    icon: <ImageIcon className="w-5 h-5 text-purple-600" />,
    isReady: true,
    badge: 'HD Quality',
    metaTitle: 'Free SVG to PNG & WebP Converter Online | Brand Elevate Tools',
    metaDesc: 'Convert vector SVG images into transparent PNG or lightweight WebP files. High resolution, zero server uploads.',
  },
  {
    id: 'json-formatter',
    title: 'JSON Formatter & Minifier',
    description: 'Validate, format, and compress raw JSON data into clean, readable code with zero delay.',
    category: 'Developer',
    icon: <Code className="w-5 h-5 text-emerald-600" />,
    isReady: true,
    badge: 'Essential',
    metaTitle: 'Online JSON Formatter, Validator & Minifier | Brand Elevate Tools',
    metaDesc: 'Format, beautify, validate, and minify JSON online. Fast client-side execution for software developers.',
  },
  {
    id: 'image-resizer',
    title: 'Image Resizer & Cropper',
    description: 'Resize, drag, and crop images from any handle with explicit pixel controls and zero server uploads.',
    category: 'Design',
    icon: <Crop className="w-5 h-5 text-indigo-600" />,
    isReady: true,
    badge: 'New Tool',
    metaTitle: 'Free Online Image Resizer & Multi-Point Cropper | Brand Elevate Tools',
    metaDesc: 'Resize photos, crop from any anchor point, and output high-res PNG/JPG files entirely within your web browser.',
  },
  {
    id: 'color-contrast-checker',
    title: 'Color Contrast Checker',
    description: 'Check foreground and background color pairs against WCAG AA/AAA accessibility thresholds instantly.',
    category: 'Design',
    icon: <Contrast className="w-5 h-5 text-sky-600" />,
    isReady: true,
    badge: 'Accessibility',
    metaTitle: 'Free WCAG Color Contrast Checker Online | Brand Elevate Tools',
    metaDesc: 'Test text and background color combinations against WCAG 2.1 AA and AAA contrast ratio requirements. Instant results, zero uploads.',
  },
  {
    id: 'csv-json-converter',
    title: 'CSV ⇄ JSON Converter',
    description: 'Convert CSV spreadsheet data to JSON, or JSON arrays back to clean CSV rows, entirely in your browser.',
    category: 'Developer',
    icon: <FileSpreadsheet className="w-5 h-5 text-teal-600" />,
    isReady: true,
    badge: 'Fast',
    metaTitle: 'Free CSV to JSON & JSON to CSV Converter | Brand Elevate Tools',
    metaDesc: 'Convert CSV files to JSON or JSON arrays to CSV instantly online. Client-side processing keeps spreadsheet data private.',
  },
  {
    id: 'image-compressor',
    title: 'Image Compressor',
    description: 'Reduce photo file size with an adjustable quality slider and live before/after size comparison.',
    category: 'Design',
    icon: <Minimize2 className="w-5 h-5 text-orange-600" />,
    isReady: true,
    badge: 'Popular',
    metaTitle: 'Free Online Image Compressor - Reduce Photo File Size | Brand Elevate Tools',
    metaDesc: 'Compress JPG, PNG, and WebP images online without losing control over quality. No file size limits, no uploads to a server.',
  },
  {
    id: 'video-converter',
    title: 'MOV to MP4 Converter',
    description: 'Convert QuickTime .mov videos into universally-playable .mp4 files instantly, up to 200MB, right in your browser.',
    category: 'Utility',
    icon: <Film className="w-5 h-5 text-rose-600" />,
    isReady: true,
    badge: 'New Tool',
    metaTitle: 'Free MOV to MP4 Converter Online | Brand Elevate Tools',
    metaDesc: 'Convert .mov video files to .mp4 online for free, up to 200MB. Fast, lossless, browser-based conversion with zero uploads.',
  },
  {
    id: DASHBOARD_TOOL_ID,
    title: 'API Collector Extension',
    description: 'Install our browser extension to silently capture JSON API requests, then review your selected data right here.',
    category: 'Utility',
    icon: <Puzzle className="w-5 h-5 text-indigo-600" />,
    isReady: true,
    badge: 'Extension',
    metaTitle: 'API Collector Browser Extension Dashboard | Brand Elevate Tools',
    metaDesc: 'Install the Silent API Collector extension to capture JSON API responses, then view your selected requests on this dashboard.',
  },
  {
    id: 'youtube-growth-copilot',
    title: 'YouTube Growth Copilot',
    description: 'AI-powered channel strategy: niche suggestions, real analytics, mistakes to avoid, and a weekly video roadmap with thumbnails, captions & hashtags.',
    category: 'Growth',
    icon: <SquarePlay className="w-5 h-5 text-red-600" />,
    isReady: true,
    badge: 'Premium',
    metaTitle: 'YouTube Growth Copilot - AI Channel Strategy Tool | Brand Elevate Tools',
    metaDesc: 'Get AI-powered YouTube channel analytics, mistakes to avoid, and a weekly content roadmap with thumbnail prompts, captions, and hashtags.',
    externalUrl: YOUTUBE_APP_URL,
  },
];

export default function App() {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // If the extension redirects the user to /dashboard (see WEBAPP_URL in the
  // extension's background.js), open the API Collector tool automatically
  // instead of landing on the home grid.
  useEffect(() => {
    if (window.location.pathname === DASHBOARD_PATH) {
      setActiveTool(DASHBOARD_TOOL_ID);
    }
  }, []);

  // Keep the URL in sync with the active tool so /dashboard is bookmarkable
  // and shareable, and so "Go Home" restores a clean URL.
  useEffect(() => {
    const targetPath = activeTool === DASHBOARD_TOOL_ID ? DASHBOARD_PATH : '/';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  }, [activeTool]);

  // Dynamic Page Title & Meta Description update for SEO
  useEffect(() => {
    const activeToolData = TOOLS_LIST.find((t) => t.id === activeTool);

    if (activeToolData) {
      document.title = activeToolData.metaTitle;
      updateMetaTag('description', activeToolData.metaDesc);
    } else {
      document.title = 'Brand Elevate Tools - Free Browser Utilities for Developers & Designers';
      updateMetaTag(
        'description',
        'Collection of fast, 100% private client-side utilities including JWT Decoder, SVG Converter, JSON Formatter, and Image Resizer.'
      );
    }
  }, [activeTool]);

  const updateMetaTag = (name: string, content: string) => {
    let element = document.querySelector(`meta[name="${name}"]`);
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute('name', name);
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  };

  const filteredTools = TOOLS_LIST.filter((tool) => {
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <ConfigProvider theme={brandTheme}>
      <div className="w-screen min-h-screen bg-slate-50 flex flex-col font-sans">
        <Header currentTool={activeTool || undefined} onGoHome={() => setActiveTool(null)} />

        <main
          className={`flex-1 flex flex-col overflow-y-auto ${
            !activeTool ? 'justify-between' : 'py-4'
          }`}
        >
          {activeTool === 'jwt-decoder' && <JwtDecoder />}
          {activeTool === 'svg-converter' && <SvgConverter />}
          {activeTool === 'json-formatter' && <JsonFormatter />}
          {activeTool === 'image-resizer' && <ImageResizer />}
          {activeTool === 'color-contrast-checker' && <ColorContrastChecker />}
          {activeTool === 'csv-json-converter' && <CsvJsonConverter />}
          {activeTool === 'image-compressor' && <ImageCompressor />}
          {activeTool === 'video-converter' && <VideoConverter />}
          {/* {activeTool === DASHBOARD_TOOL_ID && <ApiCollectorTool />} */}

          {!activeTool && (
            <div className="max-w-6xl w-full mx-auto px-6 py-4 flex-1 flex flex-col justify-between">
              {/* Compact Hero Banner */}
              <div className="text-center space-y-2 max-w-2xl mx-auto pt-2">
                <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold">
                  <Sparkles className="w-3 h-3" /> Free & Privacy-First Web Utilities
                </div>

                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Essential Tools for <span className="text-blue-600">Developers & Designers</span>
                </h1>

                <p className="text-slate-500 text-xs md:text-sm max-w-lg mx-auto">
                  Browser-based utilities for maximum productivity. Clean data, convert assets, crop photos, and debug code instantly without uploading files.
                </p>

                {/* Trust Badges */}
                <div className="pt-1 flex justify-center items-center gap-5 text-[11px] font-medium text-slate-500">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> 100% Private
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Instant Processing
                  </span>
                  <span className="flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-blue-500" /> No Account Needed
                  </span>
                </div>
              </div>

              {/* Compact Filter & Search Bar */}
              <div className="flex items-center justify-between gap-4 bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs my-2">
                <Input
                  prefix={<Search className="w-4 h-4 text-slate-400 mr-1.5" />}
                  placeholder="Search tools (e.g., JSON, Image, SVG, JWT)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="max-w-xs border-slate-200 text-xs"
                  size="middle"
                  allowClear
                />

                <div className="flex items-center gap-1.5">
                  {['All', 'Developer', 'Design', 'Utility', 'Growth'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tools Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 my-auto">
                {filteredTools.map((tool) => (
                  <Card
                    key={tool.id}
                    hoverable={tool.isReady}
                    onClick={() => {
                      if (!tool.isReady) return;
                      if (tool.externalUrl) {
                        window.open(tool.externalUrl, '_blank', 'noopener,noreferrer');
                      } else {
                        setActiveTool(tool.id);
                      }
                    }}
                    className={`transition-all duration-300 border-slate-200 rounded-xl overflow-hidden group ${
                      !tool.isReady ? 'opacity-60 cursor-not-allowed' : 'hover:shadow-md hover:border-blue-400'
                    } ${tool.externalUrl ? 'hover:border-red-400' : ''}`}
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="p-2 bg-slate-100 group-hover:bg-blue-50 rounded-lg transition">
                          {tool.icon}
                        </div>
                        {tool.badge && (
                          <Tag
                            color={tool.externalUrl ? 'red' : 'blue'}
                            className="rounded-full text-[10px] font-bold px-2 py-0 border-none"
                          >
                            {tool.badge}
                          </Tag>
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition flex items-center justify-between">
                          {tool.title}
                          {tool.externalUrl ? (
                            <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition text-red-600" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition transform -translate-x-2 group-hover:translate-x-0 text-blue-600" />
                          )}
                        </h3>
                        <p className="text-slate-500 text-[11px] mt-1 leading-normal line-clamp-2">{tool.description}</p>
                      </div>

                      <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-[10px] text-slate-400">
                        <span>Category: {tool.category}</span>
                        <span className={`font-semibold ${tool.externalUrl ? 'text-red-600' : 'text-blue-600'}`}>
                          {tool.externalUrl ? 'Open App →' : 'Launch Tool →'}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Compact SEO Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-3 text-slate-600 text-xs flex justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>100% Browser Execution:</strong> Your data and code never leave your device.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                  <span><strong>Zero Server Delays:</strong> Instant results with offline support.</span>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white py-2.5 text-center text-[11px] text-slate-500 shrink-0">
          <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
            <p>© {new Date().getFullYear()} Brand Elevate Tools.</p>
            <div className="flex gap-4">
              <a href="https://brandselevates.online" target="_blank" rel="noreferrer" className="hover:text-blue-600">
                Main Site
              </a>
              <span className="text-slate-300">|</span>
              <span className="text-slate-400">Privacy Preserved</span>
            </div>
          </div>
        </footer>
      </div>
    </ConfigProvider>
  );
}