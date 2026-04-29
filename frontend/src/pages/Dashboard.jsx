import React, { useEffect, useState } from 'react';
import { Zap, Flame, Droplets } from 'lucide-react';
import { LineChart, Line, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [anniDisponibili, setAnniDisponibili] = useState([]);
  const [filtroAnno, setFiltroAnno] = useState("");

  //prende gli anni disponibili
  useEffect(() => {
    fetch('http://localhost:8000/api/bollette')
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          const anni = [...new Set(data.map(b => b.anno.toString()))].sort((a, b) => b - a);
          setAnniDisponibili(anni);
          setFiltroAnno(anni[0]);
        }
      });
  }, []);

  //reload dei dati dopo aver selezionato la data
  useEffect(() => {
    if (filtroAnno) {
      fetch(`http://localhost:8000/api/dashboard/stats?anno=${filtroAnno}`)
        .then(res => res.json())
        .then(data => setStats(data));

      fetch(`http://localhost:8000/api/dashboard/chart?anno=${filtroAnno}`)
        .then(res => res.json())
        .then(data => setChartData(data));
    }
  }, [filtroAnno]);

  if (!stats) return <div className="p-10 text-slate-500 font-light">In attesa di dati...</div>;

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-8">
      
      {/* SELETTORE ANNO */}
      <div className="flex justify-between items-center bg-slate-800/40 p-5 rounded-2xl border border-slate-700">
        <h2 className="text-lg font-medium text-white">Dashboard {filtroAnno}</h2>
        <div className="flex gap-2">
          {anniDisponibili.map(anno => (
            <button
              key={anno}
              onClick={() => setFiltroAnno(anno)}
              className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
                filtroAnno === anno ? "bg-blue-600 text-white shadow-md" : "bg-slate-900 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {anno}
            </button>
          ))}
        </div>
      </div>

      {/* UTENZE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {["Luce", "Gas", "Acqua"].map((cat) => (
          <div key={cat} className="bg-slate-800/30 border border-slate-700/50 p-6 rounded-2xl transition-all hover:bg-slate-800/50">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-slate-900 rounded-xl">
                {cat === "Luce" && <Zap size={18} className="text-yellow-400" />}
                {cat === "Gas" && <Flame size={18} className="text-orange-400" />}
                {cat === "Acqua" && <Droplets size={18} className="text-blue-400" />}
              </div>
              <div className={`text-xs px-2 py-1 rounded-md ${stats[cat].variazione > 0 ? "text-red-400 bg-red-400/10" : "text-green-400 bg-green-400/10"}`}>
                {stats[cat].variazione > 0 ? "+" : ""}{stats[cat].variazione}%
              </div>
            </div>
            <h3 className="text-slate-500 text-xs uppercase tracking-wider mb-1">{cat}</h3>
            <p className="text-2xl text-white font-light">€ {stats[cat].attuale.toFixed(2)}</p>
          </div>
        ))}
      </div>

      {/* GRAFICO */}
      <div className="bg-slate-800/30 border border-slate-700/50 p-8 rounded-3xl">
        <h3 className="text-white font-medium mb-8 text-sm uppercase tracking-widest text-slate-400">Trend Mensile {filtroAnno}</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                itemStyle={{ color: '#3b82f6', fontSize: '12px' }}
              />
              <Line type="monotone" dataKey="totale" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}