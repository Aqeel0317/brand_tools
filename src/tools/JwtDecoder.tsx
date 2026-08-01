// src/tools/JwtDecoder.tsx
import React, { useState } from 'react';
import { Input, Card, Button, Alert, message } from 'antd';
import { Copy, ShieldCheck, Clock, Key } from 'lucide-react';
import { AdContainer } from '../components/AdContainer';

const { TextArea } = Input;

export const JwtDecoder: React.FC = () => {
  const [token, setToken] = useState<string>('');
  const [header, setHeader] = useState<object | null>(null);
  const [payload, setPayload] = useState<object | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expiry, setExpiry] = useState<{ isExpired: boolean; dateString: string } | null>(null);

  const parseJwt = (jwtString: string) => {
    setToken(jwtString);
    setError(null);

    if (!jwtString.trim()) {
      setHeader(null);
      setPayload(null);
      setExpiry(null);
      return;
    }

    try {
      const parts = jwtString.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format. Must contain 3 parts separated by dots.');
      }

      // Decode Header
      const decodedHeader = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
      setHeader(decodedHeader);

      // Decode Payload
      const decodedPayload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      setPayload(decodedPayload);

      // Check Expiration
      if (decodedPayload.exp) {
        const expTimestamp = decodedPayload.exp * 1000;
        const expDate = new Date(expTimestamp);
        const isExpired = Date.now() > expTimestamp;
        setExpiry({
          isExpired,
          dateString: expDate.toLocaleString(),
        });
      } else {
        setExpiry(null);
      }
    } catch (err: any) {
      setHeader(null);
      setPayload(null);
      setExpiry(null);
      setError(err.message || 'Failed to decode token.');
    }
  };

  const copyToClipboard = (text: object) => {
    navigator.clipboard.writeText(JSON.stringify(text, null, 2));
    message.success('JSON copied to clipboard!');
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Key className="w-6 h-6 text-blue-600" /> JWT Token Inspector & Decoder
        </h2>
        <p className="text-slate-600 text-sm mt-1">
          Decode JSON Web Tokens locally in your browser. Tokens are never transmitted to any server.
        </p>
      </div>

      {/* Input Section */}
      <Card title="Paste Encoded JWT Token" className="shadow-xs">
        <TextArea
          rows={4}
          value={token}
          onChange={(e) => parseJwt(e.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ..."
          className="font-mono text-sm"
        />
        {error && <Alert type="error" message={error} showIcon className="mt-3" />}
      </Card>

      {/* Expiry Badge */}
      {expiry && (
        <Alert
          type={expiry.isExpired ? 'warning' : 'success'}
          showIcon
          icon={<Clock className="w-5 h-5" />}
          message={
            expiry.isExpired
              ? `Token Expired on ${expiry.dateString}`
              : `Token Valid until ${expiry.dateString}`
          }
        />
      )}

      {/* Results Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Header Output */}
        <Card
          title={
            <div className="flex justify-between items-center">
              <span>Header (Algorithm & Type)</span>
              {header && (
                <Button size="small" icon={<Copy className="w-3 h-3" />} onClick={() => copyToClipboard(header)}>
                  Copy
                </Button>
              )}
            </div>
          }
          className="shadow-xs"
        >
          {header ? (
            <pre className="p-3 bg-slate-900 text-emerald-400 rounded-md text-xs font-mono overflow-auto max-h-60">
              {JSON.stringify(header, null, 2)}
            </pre>
          ) : (
            <p className="text-slate-400 text-xs italic">Paste a valid token above to see header.</p>
          )}
        </Card>

        {/* Payload Output */}
        <Card
          title={
            <div className="flex justify-between items-center">
              <span>Payload (Data Claims)</span>
              {payload && (
                <Button size="small" icon={<Copy className="w-3 h-3" />} onClick={() => copyToClipboard(payload)}>
                  Copy
                </Button>
              )}
            </div>
          }
          className="shadow-xs"
        >
          {payload ? (
            <pre className="p-3 bg-slate-900 text-blue-300 rounded-md text-xs font-mono overflow-auto max-h-60">
              {JSON.stringify(payload, null, 2)}
            </pre>
          ) : (
            <p className="text-slate-400 text-xs italic">Paste a valid token above to see claims.</p>
          )}
        </Card>
      </div>

      <AdContainer slotType="in-page-push" />

      {/* SEO Section (Crucial for Google Indexing) */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-4 text-slate-600 text-sm">
        <h3 className="text-base font-bold text-slate-800">What is a JWT Token Inspector?</h3>
        <p>
          JSON Web Tokens (JWT) are an open standard (RFC 7519) for securely transmitting information between parties as a JSON object. This offline decoder lets developers verify header fields and payload data during app development without risking sensitive keys.
        </p>
        <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
          <ShieldCheck className="w-4 h-4" /> 100% Privacy Preserved: Runs strictly inside client browser memory.
        </div>
      </div>
    </div>
  );
};