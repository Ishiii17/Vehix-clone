'use client';

import { useEffect, useState } from 'react';

export default function TestDbPage() {
  const [data, setData] = useState<{ message?: string; error?: string; details?: any } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We fetch our new backend's test DB route
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    fetch(`${apiUrl}/test-db`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
           throw new Error(json.error || 'Failed to fetch from backend');
        }
        return json;
      })
      .then((responseData) => {
        setData(responseData);
        setLoading(false);
      })
      .catch((err) => {
        setData({ error: err.message });
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-stone-900 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl bg-stone-800 p-8 rounded-xl shadow-2xl w-full">
        <h1 className="text-3xl font-bold mb-6 text-center text-red-500">Backend & Supabase Connection Test</h1>
        
        <div className="space-y-4">
          <div className="p-4 bg-stone-900 rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Status:</h2>
            {loading ? (
              <p className="text-yellow-400 animate-pulse">Testing connection...</p>
            ) : data?.error ? (
              <div className="text-red-400 break-words">
                <p className="font-bold">Error:</p>
                <p>{data.error}</p>
              </div>
            ) : (
              <div className="text-green-400 break-words">
                <p className="font-bold">Success:</p>
                <p>{data?.message}</p>
              </div>
            )}
          </div>
          
          <div className="mt-8 text-sm text-stone-400 bg-stone-900 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">Next Steps (How to use):</h3>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Open <code>vehix-backend/.env</code> and put your <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> there. You can create this file based on <code>.env.example</code>.</li>
              <li>Open a new terminal, cd into <code>vehix-backend</code>, and run <code>npm run dev</code>.</li>
              <li>Refresh this page (<code>http://localhost:3000/test-db</code>) to confirm the frontend can talk to the backend, and the backend has Supabase keys.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
