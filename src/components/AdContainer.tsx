import React, { useEffect, useRef } from 'react';

interface AdContainerProps {
  slotType?: 'banner' | 'in-page-push';
}

export const AdContainer: React.FC<AdContainerProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear any previously injected ad elements to prevent duplicate renders
    containerRef.current.innerHTML = '';

    const adKey = '8243fcb98de319893e7cf8dce4e8215f';

    // 1. Set global atOptions object required by Adsterra
    const optionsScript = document.createElement('script');
    optionsScript.type = 'text/javascript';
    optionsScript.text = `
      atOptions = {
        'key' : '${adKey}',
        'format' : 'iframe',
        'height' : 90,
        'width' : 728,
        'params' : {}
      };
    `;

    // 2. Inject Adsterra invoke script
    const invokeScript = document.createElement('script');
    invokeScript.type = 'text/javascript';
    invokeScript.src = `//www.highperformanceformat.com/${adKey}/invoke.js`;

    containerRef.current.appendChild(optionsScript);
    containerRef.current.appendChild(invokeScript);
  }, []);

  return (
    <div className="my-6 flex justify-center items-center w-full min-h-[90px] overflow-hidden">
      <div ref={containerRef} className="max-w-full overflow-x-auto" />
    </div>
  );
};