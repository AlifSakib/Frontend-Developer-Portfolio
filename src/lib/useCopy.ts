import { useEffect, useRef, useState } from 'react';

/** Copies text and reports success for two seconds; calls `onFail` when the clipboard is blocked. */
export function useCopy(onFail?: (text: string) => void) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      onFail?.(text);
    }
  };
  return { copied, copy };
}
