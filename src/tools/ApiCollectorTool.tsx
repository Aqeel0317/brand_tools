// src/tools/ApiCollectorTool.tsx
import React, { useMemo, useState } from 'react';
import { Card, Button, Alert, Tag, Empty, message } from 'antd';
import {
  Puzzle,
  Download,
  RefreshCw,
  ShieldCheck,
  Copy,
  Globe,
  Trash2,
} from 'lucide-react';
import { useExtensionData, type CapturedApiItem } from '../hooks/useExtensionData';

// TODO: replace with your real published store listings once live.
const CHROME_STORE_URL = 'https://chromewebstore.google.com/detail/YOUR_EXTENSION_ID';
const FIREFOX_ADDON_URL = 'https://addons.mozilla.org/en-US/firefox/addon/YOUR_EXTENSION_SLUG/';

const formatTime = (iso: string) => {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const methodColor = (method: string) => {
  switch (method?.toUpperCase()) {
    case 'GET':
      return 'blue';
    case 'POST':
      return 'green';
    case 'PUT':
    case 'PATCH':
      return 'gold';
    case 'DELETE':
      return 'red';
    default:
      return 'default';
  }
};

const ResultItem: React.FC<{ item: CapturedApiItem }> = ({ item }) => {
  const copyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(item.jsonPayload, null, 2));
    message.success('JSON payload copied!');
  };

  return (
    <Card size="small" className="shadow-xs border-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Tag color={methodColor(item.httpMethod)} className="font-bold text-[10px]">
              {item.httpMethod}
            </Tag>
            <span className="text-[10px] text-slate-400">{formatTime(item.timestamp)}</span>
          </div>
          <p className="text-xs text-slate-700 truncate" title={item.url}>
            {item.url}
          </p>
        </div>
        <Button size="small" icon={<Copy className="w-3 h-3" />} onClick={copyPayload}>
          Copy
        </Button>
      </div>
      <pre className="mt-3 p-3 bg-slate-900 text-emerald-400 rounded-md text-[11px] font-mono overflow-auto max-h-56">
        {JSON.stringify(item.jsonPayload, null, 2)}
      </pre>
    </Card>
  );
};

export const ApiCollectorTool: React.FC = () => {
  const { data, loading, error, extensionDetected, refresh } = useExtensionData();
  const [dismissed, setDismissed] = useState<string[]>([]);

  const visibleItems = useMemo(
    () => (data || []).filter((item) => !dismissed.includes(item.id)),
    [data, dismissed]
  );

  const hasResults = visibleItems.length > 0;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Puzzle className="w-6 h-6 text-indigo-600" /> API Collector — Extension Dashboard
        </h2>
        <p className="text-slate-600 text-sm mt-1">
          View the API requests you selected in the Silent API Collector browser extension.
          Data is relayed directly from your local extension storage — nothing is uploaded to a server.
        </p>
      </div>

      {/* Case 1: no extension detected at all -> show install prompt */}
      {!loading && !extensionDetected && (
        <Card className="shadow-xs border-indigo-200">
          <div className="text-center space-y-4 py-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-indigo-100 flex items-center justify-center">
              <Puzzle className="w-7 h-7 text-indigo-600" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-800">
                Install the Silent API Collector extension to get started
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Once installed, capture JSON API requests on any site, select the ones you want,
                and click "Show Result" in the extension popup — this page will display them here automatically.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                type="primary"
                size="large"
                icon={<Globe className="w-4 h-4" />}
                onClick={() => window.open(CHROME_STORE_URL, '_blank', 'noreferrer')}
                className="bg-indigo-600 hover:!bg-indigo-700 border-none"
              >
                Add to Chrome
              </Button>
              <Button
                size="large"
                icon={<Download className="w-4 h-4" />}
                onClick={() => window.open(FIREFOX_ADDON_URL, '_blank', 'noreferrer')}
              >
                Add to Firefox
              </Button>
            </div>
            <button
              onClick={refresh}
              className="text-[11px] text-indigo-600 hover:underline inline-flex items-center gap-1 pt-1"
            >
              <RefreshCw className="w-3 h-3" /> Already installed? Check again
            </button>
          </div>
        </Card>
      )}

      {/* Case 2: extension detected but relay returned an error */}
      {extensionDetected && error && (
        <Alert
          type="error"
          showIcon
          message="Couldn't load data from the extension"
          description={error}
          action={
            <Button size="small" icon={<RefreshCw className="w-3 h-3" />} onClick={refresh}>
              Retry
            </Button>
          }
        />
      )}

      {/* Case 3: extension detected, no error, but nothing selected yet */}
      {extensionDetected && !error && !loading && !hasResults && (
        <Card className="shadow-xs">
          <Empty
            description={
              <span className="text-xs text-slate-500">
                No data selected yet. Open the extension popup, select some captured requests,
                and click "Show Result".
              </span>
            }
          />
          <div className="text-center mt-3">
            <Button size="small" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={refresh}>
              Refresh
            </Button>
          </div>
        </Card>
      )}

      {/* Case 4: we have results */}
      {hasResults && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {visibleItems.length} item{visibleItems.length === 1 ? '' : 's'} received from extension
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={refresh}
                className="text-[11px] text-indigo-600 hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
              <button
                onClick={() => setDismissed(visibleItems.map((i) => i.id))}
                className="text-[11px] text-rose-600 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear view
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleItems.map((item) => (
              <ResultItem key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* SEO / explainer section, matching the other tools' style */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-4 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">How the API Collector extension works</h3>
        <p>
          The Silent API Collector browser extension watches JSON responses from <code>fetch</code> and{' '}
          <code>XMLHttpRequest</code> calls on the pages you visit, without injecting any visible UI into
          those pages. Open the extension popup to review captured requests, select the ones you care
          about, and click "Show Result" — the extension opens this dashboard and hands over only the
          items you picked.
        </p>
        <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
          <ShieldCheck className="w-4 h-4" /> Only data you explicitly select is ever sent to this page.
        </div>
      </div>
    </div>
  );
};

export default ApiCollectorTool;