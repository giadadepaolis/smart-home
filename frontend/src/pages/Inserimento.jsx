import React, { useState } from 'react';
import { FileUp, Calendar, Tag, Euro, Hash } from 'lucide-react';

export default function Inserimento() {
    const currentYear = new Date().getFullYear();
    const [form, setForm] = useState({ tipologia: 'Luce', mese: 'Gennaio', anno: currentYear, importo: '' });
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState({ type: '', msg: '' });

    const mesi = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
    const anni = [currentYear - 1, currentYear, currentYear + 1];

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(form).forEach(key => formData.append(key, form[key]));
        if (file) formData.append('file', file);

        try {
            const response = await fetch('http://localhost:8000/api/bollette', { method: 'POST', body: formData });
            if (response.ok) {
                setStatus({ type: 'success', msg: 'Dati salvati correttamente!' });

                setForm({ ...form, importo: '' });
                setFile(null);

                setTimeout(() => {
                    setStatus({ type: '', msg: '' });
                }, 3000);
            }
        } catch (err) {
            setStatus({ type: 'error', msg: 'Errore di connessione!' });
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-10">
            <h2 className="text-3xl font-bold mb-8 text-white">Nuova Bolletta</h2>

            <form onSubmit={handleSubmit} className="bg-slate-800 p-8 rounded-3xl border border-slate-700 space-y-6 shadow-2xl">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* TIPOLOGIA */}
                    <div>
                        <label className="text-slate-400 text-sm mb-2 flex items-center gap-2 font-medium"><Tag size={16} /> Tipologia</label>
                        <select
                            className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-blue-500"
                            value={form.tipologia}
                            onChange={(e) => setForm({ ...form, tipologia: e.target.value })}
                        >
                            <option>Luce</option><option>Gas</option><option>Acqua</option><option>Internet</option><option>Tari</option><option>Altro</option>
                        </select>
                    </div>

                    {/* ANNO */}
                    <div>
                        <label className="text-slate-400 text-sm mb-2 flex items-center gap-2 font-medium"><Hash size={16} /> Anno</label>
                        <select
                            className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-blue-500"
                            value={form.anno}
                            onChange={(e) => setForm({ ...form, anno: e.target.value })}
                        >
                            {anni.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                    </div>
                </div>

                {/* MESE */}
                <div>
                    <label className="text-slate-400 text-sm mb-2 flex items-center gap-2 font-medium"><Calendar size={16} /> Mese</label>
                    <select
                        className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-blue-500"
                        value={form.mese}
                        onChange={(e) => setForm({ ...form, mese: e.target.value })}
                    >
                        {mesi.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                </div>

                {/* IMPORTO */}
                <div>
                    <label className="text-slate-400 text-sm mb-2 flex items-center gap-2 font-medium"><Euro size={16} /> Importo (€)</label>
                    <input
                        type="number" step="0.01" required placeholder="0.00"
                        className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-blue-500"
                        value={form.importo}
                        onChange={(e) => setForm({ ...form, importo: e.target.value })}
                    />
                </div>

                {/* UPLOAD FILE */}
                <div className="pt-2">
                    <label className="text-slate-400 text-sm mb-2 block font-medium">Allega documento</label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-600 rounded-2xl cursor-pointer hover:bg-slate-700/50 transition">
                        <FileUp className="text-slate-500 mb-2" />

                        <span className="text-xs text-slate-400">
                            {file ? file.name : "Trascina o clicca qui"}
                        </span>

                        <input
                            type="file"
                            className="hidden"
                            onChange={(e) => setFile(e.target.files[0])}
                        />
                    </label>
                </div>

                {status.msg && (
                    <div className={`p-4 rounded-xl text-center font-bold ${status.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {status.msg}
                    </div>
                )}

                <button type="submit" className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg transition-all active:scale-95">
                    SALVA SPESA
                </button>
            </form>
        </div>
    );
}