'use client';

import { useState, useEffect } from 'react';
import { TrendingDown, TrendingUp, Activity, BarChart3, Clock, Bell, Settings, ArrowLeft } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function Home() {
  const [price, setPrice] = useState<number | null>(null);
  const [change, setChange] = useState<number | null>(null);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_KEY = 'SR49HI6SCSE76DOC';

  const fetchRealData = async () => {
    try {
      // Fetch Real-Time Exchange Rate
      const response = await fetch(`https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=XAU&to_currency=USD&apikey=${API_KEY}`);
      const result = await response.json();
      
      const rateData = result['Realtime Currency Exchange Rate'];
      if (rateData) {
        const currentPrice = parseFloat(rateData['5. Exchange Rate']);
        setPrice(currentPrice);
        
        const now = new Date();
        const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        setData(prev => {
          const newData = [...prev, { time: timeStr, price: currentPrice }].slice(-12);
          return newData;
        });
        setLoading(false);
      } else if (result['Note']) {
        setError('API Rate Limit Reached (Alpha Vantage Free Tier)');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Connection Error');
    }
  };

  useEffect(() => {
    fetchRealData();
    const interval = setInterval(fetchRealData, 60000); // Update every 1 minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-yellow-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center border border-yellow-500/20">
              <span className="text-yellow-500 font-bold">X</span>
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight uppercase">XAUUSD Analytics</h1>
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest text-emerald-500">
                Live Market Data Active
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-zinc-500">
            <Bell className="w-4 h-4 hover:text-white cursor-pointer transition-colors" />
            <div className="h-4 w-[1px] bg-white/10"></div>
            <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              REAL-TIME
            </span>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-[2rem] space-y-2">
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Live Spot Price</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black tracking-tighter">
                {price ? `$${price.toLocaleString()}` : '...'}
              </span>
              <span className="text-zinc-500 font-bold text-sm uppercase">USD</span>
            </div>
          </div>
          <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-[2rem] space-y-2">
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Source Status</p>
            <div className="text-4xl font-black tracking-tighter flex items-center gap-2 text-emerald-500 uppercase italic">
              Connected
            </div>
          </div>
          <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-[2rem] space-y-2">
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Market Provider</p>
            <div className="text-4xl font-black tracking-tighter uppercase text-yellow-500">
              ALPHA V.
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-[2.5rem] min-h-[400px]">
          <div className="flex justify-between items-center mb-10">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-yellow-500" />
              <h2 className="text-xl font-bold tracking-tight">Real-Time Trajectory</h2>
            </div>
            {error && <span className="text-xs font-bold text-red-500 animate-pulse uppercase">{error}</span>}
          </div>
          <div className="h-[300px] w-full flex items-center justify-center">
            {loading && !data.length ? (
              <div className="text-zinc-700 animate-pulse font-black uppercase tracking-widest text-sm">Initializing Stream...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#eab308" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                  <XAxis dataKey="time" stroke="#52525b" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis hide domain={['auto', 'auto']} />
                  <Tooltip 
                    contentStyle={{ background: '#18181b', border: 'none', borderRadius: '1rem', fontSize: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="price" stroke="#eab308" strokeWidth={4} fillOpacity={1} fill="url(#colorPrice)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Alerts / Context */}
        <div className="grid md:grid-cols-2 gap-6 pb-10">
          <div className="p-8 bg-yellow-500/5 border border-yellow-500/10 rounded-[2rem] flex items-center justify-between group transition-colors">
             <div>
               <h3 className="font-bold mb-1">Global Spot Price</h3>
               <p className="text-xs text-zinc-500">Data provided by Alpha Vantage Global Market Feed.</p>
             </div>
          </div>
          <div className="p-8 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-between group transition-colors">
             <div>
               <h3 className="font-bold mb-1 text-emerald-500">Auto-Update Active</h3>
               <p className="text-xs text-zinc-500">Next data refresh in less than 60 seconds.</p>
             </div>
             <Clock className="w-5 h-5 text-zinc-500" />
          </div>
        </div>
      </main>

      <footer className="py-10 border-t border-white/5 text-center text-[10px] text-zinc-600 font-black uppercase tracking-[0.4em]">
        XAUUSD LIVE ENGINE • BUILT BY JASIM AI • © 2026
      </footer>
    </div>
  );
}
