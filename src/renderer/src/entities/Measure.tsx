import React, { useRef } from 'react';

// Measure wrapper to support variable item heights in virtualization
export function Measure({
  children,
  onHeight,
}: {
  children: React.ReactNode;
  onHeight: (h: number) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const obs = new ResizeObserver(() => {
      if (ref.current) onHeight(ref.current.getBoundingClientRect().height);
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return <div ref={ref}>{children}</div>;
}
