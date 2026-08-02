// src/tools/CsvJsonConverter.tsx
import React, { useState } from 'react';
import { Card, Input, Button, Radio, Alert, message, Space, Upload as AntUpload } from 'antd';
import { FileSpreadsheet, Copy, Download, Upload, Trash2, ArrowLeftRight, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';
import { AdContainer } from '../components/AdContainer';

const { TextArea } = Input;

type Direction = 'csvToJson' | 'jsonToCsv';

export const CsvJsonConverter: React.FC = () => {
  const [direction, setDirection] = useState<Direction>('csvToJson');
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const convert = (raw: string, dir: Direction) => {
    setError(null);
    setIsValid(null);
    setOutput('');

    if (!raw.trim()) return;

    try {
      if (dir === 'csvToJson') {
        const result = Papa.parse(raw.trim(), {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
        });

        if (result.errors.length > 0) {
          throw new Error(result.errors[0].message || 'Failed to parse CSV.');
        }

        setOutput(JSON.stringify(result.data, null, 2));
        setIsValid(true);
      } else {
        const parsed = JSON.parse(raw);
        const dataArray = Array.isArray(parsed) ? parsed : [parsed];
        const csv = Papa.unparse(dataArray);
        setOutput(csv);
        setIsValid(true);
      }
    } catch (err: any) {
      setIsValid(false);
      setOutput('');
      setError(err.message || 'Conversion failed. Check your input format.');
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    convert(value, direction);
  };

  const handleDirectionChange = (newDirection: Direction) => {
    setDirection(newDirection);
    // Swap input/output so users can chain conversions back and forth
    setInput(output);
    convert(output, newDirection);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      convert(content, direction);
    };
    reader.readAsText(file);
    return false; // prevent antd auto-upload
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    message.success('Output copied to clipboard!');
  };

  const handleDownload = () => {
    if (!output) return;

    if ((window as any).show_monetag_ad) {
      (window as any).show_monetag_ad();
    }

    const isCsv = direction === 'csvToJson' ? false : true;
    const blob = new Blob([output], {
      type: isCsv ? 'text/csv' : 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isCsv ? 'converted-data.csv' : 'converted-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message.success('File downloaded!');
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setError(null);
    setIsValid(null);
  };

  const loadSample = () => {
    if (direction === 'csvToJson') {
      const sample = `name,role,active\nAda Lovelace,Engineer,true\nGrace Hopper,Admiral,true\nAlan Turing,Mathematician,false`;
      setInput(sample);
      convert(sample, direction);
    } else {
      const sample = `[\n  {"name": "Ada Lovelace", "role": "Engineer", "active": true},\n  {"name": "Grace Hopper", "role": "Admiral", "active": true}\n]`;
      setInput(sample);
      convert(sample, direction);
    }
  };

  const inputLabel = direction === 'csvToJson' ? 'Raw CSV Input' : 'Raw JSON Input';
  const outputLabel = direction === 'csvToJson' ? 'JSON Output' : 'CSV Output';
  const inputPlaceholder =
    direction === 'csvToJson'
      ? 'name,role,active\nAda Lovelace,Engineer,true'
      : '[{"name": "Ada Lovelace", "role": "Engineer"}]';

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6 text-teal-600" /> CSV ⇄ JSON Converter
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Convert CSV spreadsheet data to JSON, or JSON arrays back to CSV — validated and
          processed locally, no file ever leaves your browser.
        </p>
      </div>

      {/* Toolbar Controls */}
      <Card className="shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Direction:</span>
            <Radio.Group
              value={direction}
              onChange={(e) => handleDirectionChange(e.target.value)}
              buttonStyle="solid"
            >
              <Radio.Button value="csvToJson">
                <span className="flex items-center gap-1.5">CSV → JSON</span>
              </Radio.Button>
              <Radio.Button value="jsonToCsv">
                <span className="flex items-center gap-1.5">JSON → CSV</span>
              </Radio.Button>
            </Radio.Group>
            <ArrowLeftRight className="w-4 h-4 text-slate-300" />
          </div>

          <Space wrap>
            <AntUpload beforeUpload={handleFileUpload} showUploadList={false} accept={direction === 'csvToJson' ? '.csv' : '.json'}>
              <Button size="small" icon={<Upload className="w-3.5 h-3.5" />}>
                Upload File
              </Button>
            </AntUpload>
            <Button size="small" onClick={loadSample}>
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
        <Card title={inputLabel} className="shadow-xs">
          <TextArea
            rows={14}
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={inputPlaceholder}
            className="font-mono text-xs bg-slate-50"
          />
          {error && <Alert type="error" message={error} showIcon className="mt-3" />}
          {isValid && (
            <Alert
              type="success"
              message="Converted successfully"
              showIcon
              icon={<CheckCircle className="w-4 h-4 text-emerald-600" />}
              className="mt-3"
            />
          )}
        </Card>

        <Card
          title={
            <div className="flex justify-between items-center">
              <span>{outputLabel}</span>
              {output && (
                <Space>
                  <Button size="small" icon={<Copy className="w-3.5 h-3.5" />} onClick={handleCopy}>
                    Copy
                  </Button>
                  <Button
                    size="small"
                    type="primary"
                    icon={<Download className="w-3.5 h-3.5" />}
                    onClick={handleDownload}
                    className="bg-teal-600 hover:bg-teal-700 border-none"
                  >
                    Download
                  </Button>
                </Space>
              )}
            </div>
          }
          className="shadow-xs"
        >
          {output ? (
            <pre className="p-3 bg-slate-900 text-teal-300 rounded-lg text-xs font-mono overflow-auto max-h-[350px] whitespace-pre-wrap">
              {output}
            </pre>
          ) : (
            <div className="py-24 text-center text-slate-400 text-xs italic">
              Converted output will render here...
            </div>
          )}
        </Card>
      </div>

      <AdContainer slotType="in-page-push" />

      {/* SEO Text Block */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-3 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">Convert spreadsheet data without uploading it anywhere</h3>
        <p>
          CSV exports from spreadsheets and databases are often the fastest way to move tabular
          data, but many APIs and front-end apps expect JSON. This converter parses CSV headers
          into JSON keys automatically, and flattens JSON arrays back into clean comma-separated
          rows — all inside your browser tab, so sensitive spreadsheet data never touches a server.
        </p>
      </div>
    </div>
  );
};