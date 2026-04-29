import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { LayoutDashboard, History, PlusCircle, Settings } from 'lucide-react';

import Home from './pages/Dashboard';
import Inserimento from './pages/Inserimento';
import Storico from './pages/Storico';

function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-slate-900 text-white">
        
        {/* SIDEBAR LATERALE */}
        <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-blue-400">SmartHome</h1>
          </div>
          
          <nav className="flex-1 px-4 space-y-2">
            <Link to="/" className="flex items-center gap-3 p-3 hover:bg-slate-700 rounded-xl transition">
              <LayoutDashboard size={20} /> Dashboard
            </Link>
            <Link to="/nuova" className="flex items-center gap-3 p-3 hover:bg-slate-700 rounded-xl transition">
              <PlusCircle size={20} /> Nuova Bolletta
            </Link>
            <Link to="/storico" className="flex items-center gap-3 p-3 hover:bg-slate-700 rounded-xl transition">
              <History size={20} /> Storico Mensile
            </Link>
          </nav>

          <div className="p-4 border-t border-slate-700 text-xs text-slate-500">
            v2.0 - Dashboard Attiva
          </div>
        </aside>

        {/* CONTENUTO PRINCIPALE */}
        <main className="flex-1 p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/nuova" element={<Inserimento />} />
            <Route path="/storico" element={<Storico />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}

export default App;