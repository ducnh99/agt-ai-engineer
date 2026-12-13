"use client";
import { useState } from 'react';
import { LuCheck, LuCopy } from 'react-icons/lu';

export default function CopyCodeButton({ targetId, locale }) {
  const [status, setStatus] = useState('idle');
  const vi = locale === 'vi';
  async function copy() {
    try {
      const code = document.getElementById(targetId);
      if (!code) throw new Error('Code unavailable');
      await navigator.clipboard.writeText(code.textContent);
      setStatus('copied');
    } catch { setStatus('error'); }
  }
  return <><button onClick={copy}>{status === 'copied' ? <LuCheck aria-hidden="true"/> : <LuCopy aria-hidden="true"/>}{status === 'copied' ? (vi ? 'Đã sao chép' : 'Copied') : (vi ? 'Sao chép' : 'Copy code')}</button>{status === 'error' && <span role="status">{vi ? 'Hãy chọn đoạn mã để sao chép.' : 'Select the code to copy it manually.'}</span>}</>;
}
