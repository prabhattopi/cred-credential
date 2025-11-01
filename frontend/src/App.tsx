import React from 'react';
import Issuance from './pages/Issuance';
import Verification from './pages/Verification';

export default function App() {
  const [tab, setTab] = React.useState<'issue' | 'verify'>('issue');
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 20 }}>
      <header style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setTab('issue')} disabled={tab === 'issue'}>Issuance</button>
        <button onClick={() => setTab('verify')} disabled={tab === 'verify'}>Verification</button>
      </header>
      {tab === 'issue' ? <Issuance /> : <Verification />}
    </div>
  );
}