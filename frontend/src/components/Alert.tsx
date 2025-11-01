import React from 'react';

export function Alert({ kind = 'info', children }: { kind?: 'info' | 'error' | 'success'; children: React.ReactNode }) {
  const colors = {
    info: '#e8f1ff',
    success: '#e8ffef',
    error: '#ffe8e8'
  } as const;
  const border = {
    info: '#87a8ff',
    success: '#4caf50',
    error: '#e53935'
  } as const;
  return (
    <div style={{ background: colors[kind], border: `1px solid ${border[kind]}`, padding: '10px', borderRadius: 6, marginTop: 12 }}>
      {children}
    </div>
  );
}
