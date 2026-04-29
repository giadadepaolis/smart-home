import React, { useEffect, useState } from 'react';
import { Tag, FileText, Trash2, Edit3, Check } from 'lucide-react';

export default function Storico() {
    const [bollette, setBollette] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [tempValue, setTempValue] = useState("");
    const [editFile, setEditFile] = useState(null);
    const [filtroAnno, setFiltroAnno] = useState("");

    const mesiOrdine = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];

    const fetchBollette = () => {
        fetch('http://localhost:8000/api/bollette')
            .then(res => res.json())
            .then(data => {
                setBollette(data);
                if (data.length > 0 && !filtroAnno) {
                    const anniUnici = [...new Set(data.map(b => b.anno.toString()))].sort((a, b) => b - a);
                    setFiltroAnno(anniUnici[0]);
                }
            });
    };

    useEffect(() => { fetchBollette(); }, []);

    const anniDisponibili = [...new Set(bollette.map(b => b.anno.toString()))].sort((a, b) => b - a);

    const bolletteFiltrate = bollette
        .filter(b => b.anno.toString() === filtroAnno)
        .sort((a, b) => mesiOrdine.indexOf(a.mese) - mesiOrdine.indexOf(b.mese));

    const raggruppate = bolletteFiltrate.reduce((acc, curr) => {
        if (!acc[curr.tipologia]) acc[curr.tipologia] = { items: [], totale: 0 };
        acc[curr.tipologia].items.push(curr);
        acc[curr.tipologia].totale += curr.importo;
        return acc;
    }, {});

    const granTotale = Object.values(raggruppate).reduce((acc, curr) => acc + curr.totale, 0);

    const handleDelete = async (id) => {
        if (confirm("Eliminare questa bolletta?")) {
            await fetch(`http://localhost:8000/api/bollette/${id}`, { method: 'DELETE' });
            fetchBollette();
        }
    };

    const saveEdit = async (id) => {
        const formData = new FormData();
        formData.append('importo', tempValue);
        if (editFile) formData.append('file', editFile);
        await fetch(`http://localhost:8000/api/bollette/${id}`, { method: 'PUT', body: formData });
        setEditingId(null);
        setEditFile(null);
        fetchBollette();
    };

    return (
        <div className="max-w-5xl mx-auto py-10 px-4 text-slate-200">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-10 bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
                <h2 className="text-xl font-semibold text-white tracking-tight">Storico Spese</h2>
                <div className="flex items-center gap-4">
                    <span className="text-slate-400 text-xs uppercase tracking-widest">Seleziona Anno</span>
                    <div className="flex gap-2">
                        {anniDisponibili.map(anno => (
                            <button
                                key={anno}
                                onClick={() => setFiltroAnno(anno)}
                                className={`px-4 py-1.5 rounded-lg text-sm transition-all ${filtroAnno === anno
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "bg-slate-900 text-slate-400 hover:bg-slate-700"
                                }`}
                            >
                                {anno}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* CATEGORIE */}
            {Object.entries(raggruppate).map(([categoria, dati]) => (
                <div key={categoria} className="mb-10">
                    <div className="flex justify-between items-center mb-3 px-1">
                        <h3 className="text-sm font-medium text-blue-400 uppercase tracking-widest flex items-center gap-2">
                            <Tag size={14}/> {categoria}
                        </h3>
                        <div className="text-right">
                            <span className="text-slate-500 text-[10px] uppercase block">Totale parziale</span>
                            <span className="text-lg text-white">€ {dati.totale.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="bg-slate-800/30 rounded-xl border border-slate-700 overflow-hidden">
                        <table className="w-full text-left">
                            <tbody className="divide-y divide-slate-700/50">
                                {dati.items.map((b) => (
                                    <tr key={b.id} className="hover:bg-slate-700/20 transition-colors">
                                        <td className="p-4 text-slate-300">{b.mese}</td>
                                        <td className="p-4 text-right">
                                            {editingId === b.id ? (
                                                <input
                                                    type="number" step="0.01" autoFocus
                                                    className="w-24 p-1.5 bg-slate-900 border border-blue-500 rounded text-right text-white outline-none"
                                                    value={tempValue}
                                                    onChange={(e) => setTempValue(e.target.value)}
                                                />
                                            ) : (
                                                <span className="text-white">€ {b.importo.toFixed(2)}</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex justify-end gap-3">
                                                {editingId === b.id ? (
                                                    <button onClick={() => saveEdit(b.id)} className="text-green-500 hover:text-green-400"><Check size={18} /></button>
                                                ) : (
                                                    <>
                                                        {b.file_path && <a href={`http://localhost:8000/${b.file_path}`} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-slate-300"><FileText size={16} /></a>}
                                                        <button onClick={() => { setEditingId(b.id); setTempValue(b.importo); }} className="text-slate-500 hover:text-yellow-500"><Edit3 size={16} /></button>
                                                        <button onClick={() => handleDelete(b.id)} className="text-slate-500 hover:text-red-500"><Trash2 size={16} /></button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}

            {/* FOOTER */}
            {bolletteFiltrate.length > 0 && (
                <div className="mt-16 mb-10 p-6 bg-slate-800/80 rounded-2xl border border-slate-700 flex justify-between items-center">
                    <div>
                        <h4 className="text-slate-400 text-xs uppercase tracking-wider">Riepilogo Annuale {filtroAnno}</h4>
                    </div>
                    <div className="text-right">
                        <span className="text-3xl text-white font-light">
                            € {granTotale.toLocaleString('it-IT', { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}