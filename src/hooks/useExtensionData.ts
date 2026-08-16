// src/hooks/useExtensionData.ts
import { useCallback, useEffect, useState } from 'react';

export interface CapturedApiItem {
  id: string;
  url: string;
  timestamp: string;
  httpMethod: string;
  jsonPayload: unknown;
}

const REQUEST_MESSAGE = 'REQUEST_EXTENSION_DATA';
const RESPONSE_MESSAGE = 'EXTENSION_SELECTED_DATA';
const RELAY_TIMEOUT_MS = 2000;

/**
 * Reads `selectedDataForWebApp` that the "Silent API Collector" browser
 * extension writes to its own storage before redirecting the user here.
 *
 * A regular web page can't call browser.storage.local directly — that API
 * only exists inside extension contexts. So the extension injects a small
 * content script (webapp-relay.js) on this domain that listens for a
 * postMessage request and answers with the stored data. This hook sends
 * that request and listens for the reply.
 *
 * If no reply arrives within RELAY_TIMEOUT_MS, `extensionDetected` is set
 * to false so the UI can fall back to an install/download prompt instead
 * of spinning forever.
 */
export function useExtensionData() {
  const [data, setData] = useState<CapturedApiItem[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [extensionDetected, setExtensionDetected] = useState<boolean>(false);

  const requestData = useCallback(() => {
    setLoading(true);
    setError(null);
    window.postMessage({ type: REQUEST_MESSAGE }, window.location.origin);
  }, []);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.source !== window) return;
      if (event.origin !== window.location.origin) return;
      const msg = event.data;
      if (!msg || msg.type !== RESPONSE_MESSAGE) return;

      setExtensionDetected(true);

      if (msg.error) {
        setError(msg.error);
        setData(null);
      } else {
        setData(Array.isArray(msg.payload) ? msg.payload : []);
        setError(null);
      }
      setLoading(false);
    }

    window.addEventListener('message', handleMessage);
    requestData();

    const timeout = window.setTimeout(() => {
      setLoading(false);
    }, RELAY_TIMEOUT_MS);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.clearTimeout(timeout);
    };
  }, [requestData]);

  return { data, loading, error, extensionDetected, refresh: requestData };
}

export default useExtensionData;