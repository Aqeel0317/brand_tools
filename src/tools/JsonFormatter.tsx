// src/tools/JsonFormatter.tsx
import React, { useState } from 'react';
import { Card, Input, Button, Radio, Alert, message, Space } from 'antd';
import { Code, Copy, Download, CheckCircle,  Trash2 } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

const { TextArea } = Input;

export const JsonFormatter: React.FC = () => {
  const [inputJson, setInputJson] = useState<string>('');
  const [formattedJson, setFormattedJson] = useState<string>('');
  const [indentSize, setIndentSize] = useState<number>(2);
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const processJson = (raw: string, indent: number) => {
    setError(null);
    setIsValid(null);

    if (!raw.trim()) {
      setFormattedJson('');
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      setIsValid(true);
      if (indent === 0) {
        // Minify
        setFormattedJson(JSON.stringify(parsed));
      } else {
        // Format with indentation
        setFormattedJson(JSON.stringify(parsed, null, indent));
      }
    } catch (err: any) {
      setIsValid(false);
      setFormattedJson('');
      setError(err.message || 'Invalid JSON format.');
    }
  };

  const handleInputChange = (value: string) => {
    setInputJson(value);
    processJson(value, indentSize);
  };

  const handleIndentChange = (newIndent: number) => {
    setIndentSize(newIndent);
    processJson(inputJson, newIndent);
  };

  const handleCopy = () => {
    if (!formattedJson) return;
    navigator.clipboard.writeText(formattedJson);
    message.success('Formatted JSON copied to clipboard!');
  };

  const handleDownload = () => {
    if (!formattedJson) return;

    // Trigger Monetag ad if present
    if ((window as any).show_monetag_ad) {
      (window as any).show_monetag_ad();
    }

    const blob = new Blob([formattedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message.success('JSON file downloaded!');
  };

  const handleClear = () => {
    setInputJson('');
    setFormattedJson('');
    setError(null);
    setIsValid(null);
  };

  const loadSampleJson = () => {
    const sample = `{"app":"Brand Elevate Tools","status":"active","metrics":{"users":15000,"rating":4.9},"tags":["developer","utility","fast"]}`;
    setInputJson(sample);
    processJson(sample, indentSize);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Code className="w-6 h-6 text-emerald-600" /> JSON Formatter & Minifier
        </h2>
        <p className="text-slate-600 text-sm mt-1">
          Validate, format, and minify raw JSON payloads locally in your browser with zero latency.
        </p>
      </div>

      {/* Toolbar Controls */}
      <Card className="shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Indentation:</span>
            <Radio.Group
              value={indentSize}
              onChange={(e) => handleIndentChange(e.target.value)}
              buttonStyle="solid"
            >
              <Radio.Button value={2}>2 Spaces</Radio.Button>
              <Radio.Button value={4}>4 Spaces</Radio.Button>
              <Radio.Button value={0}>Minify (1 Line)</Radio.Button>
            </Radio.Group>
          </div>

          <Space>
            <Button size="small" onClick={loadSampleJson}>
              Load Sample
            </Button>
            <Button size="small" danger icon={<Trash2 className="w-3.5 h-3.5" />} onClick={handleClear}>
              Clear
            </Button>
          </Space>
        </div>
      </Card>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input TextArea */}
        <Card title="Raw JSON Input" className="shadow-xs">
          <TextArea
            rows={14}
            value={inputJson}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Paste raw or messy JSON string here..."
            className="font-mono text-xs bg-slate-50"
          />
          {error && <Alert type="error" message={error} showIcon className="mt-3" />}
          {isValid && (
            <Alert
              type="success"
              message="Valid JSON Syntax"
              showIcon
              icon={<CheckCircle className="w-4 h-4 text-emerald-600" />}
              className="mt-3"
            />
          )}
        </Card>

        {/* Output TextArea */}
        <Card
          title={
            <div className="flex justify-between items-center">
              <span>Formatted Output</span>
              {formattedJson && (
                <Space>
                  <Button size="small" icon={<Copy className="w-3.5 h-3.5" />} onClick={handleCopy}>
                    Copy
                  </Button>
                  <Button
                    size="small"
                    type="primary"
                    icon={<Download className="w-3.5 h-3.5" />}
                    onClick={handleDownload}
                    className="bg-emerald-600 hover:bg-emerald-700 border-none"
                  >
                    Download
                  </Button>
                </Space>
              )}
            </div>
          }
          className="shadow-xs"
        >
          {formattedJson ? (
            <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg text-xs font-mono overflow-auto max-h-[350px] whitespace-pre-wrap">
              {formattedJson}
            </pre>
          ) : (
            <div className="py-24 text-center text-slate-400 text-xs italic">
              Formatted JSON output will render here...
            </div>
          )}
        </Card>
      </div>

      <AdContainer slotType="in-page-push" />

      {/* SEO Text Block */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-3 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">Why use a Client-Side JSON Formatter?</h3>
        <p>
          Parsing API responses requires readable JSON formatting. This tool validates raw JSON syntax, fixes indentation, and minifies files for production deployment without uploading sensitive configuration data to an external server.
        </p>
      </div>
    </div>
  );
};