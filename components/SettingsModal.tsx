"use client";

import { useState } from "react";
import { X, Check, Loader2, Settings } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCapital: number;
  onSuccess: () => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  currentCapital,
  onSuccess,
}: SettingsModalProps) {
  const [value, setValue] = useState(currentCapital.toString());
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [error, setError] = useState("");

  const handleSave = async () => {
    const parsed = parseFloat(value.replace(",", "."));
    if (isNaN(parsed)) {
      setError("Inserisci un valore numerico valido.");
      return;
    }
    setError("");
    setStatus("loading");

    const { data: rows } = await supabase
      .from("settings")
      .select("id")
      .limit(1);

    let dbError;

    if (rows && rows.length > 0) {
      const result = await supabase
        .from("settings")
        .update({ current_capital: parsed })
        .eq("id", rows[0].id);
      dbError = result.error;
    } else {
      const result = await supabase
        .from("settings")
        .insert({ current_capital: parsed });
      dbError = result.error;
    }

    if (dbError) {
      setError("Errore nel salvataggio. Riprova.");
      setStatus("idle");
      return;
    }

    setStatus("success");
    onSuccess();
    setTimeout(() => {
      setStatus("idle");
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-brand-600" />
            <h3 className="text-base font-semibold text-gray-900">
              Impostazioni
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-500 mb-1.5">
            Patrimonio base (€)
          </label>
          <p className="text-xs text-gray-400 mb-2">
            Questo è il saldo di partenza da cui vengono calcolate le entrate e
            le uscite.
          </p>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
              €
            </span>
            <input
              type="number"
              step="0.01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
              inputMode="decimal"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg mb-3">
            {error}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={status !== "idle"}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
            status === "success"
              ? "bg-emerald-500 text-white"
              : "bg-brand-600 hover:bg-brand-700 text-white active:scale-95"
          } disabled:opacity-70`}
        >
          {status === "loading" && (
            <Loader2 size={16} className="animate-spin" />
          )}
          {status === "success" && <Check size={16} />}
          {status === "loading"
            ? "Salvando..."
            : status === "success"
            ? "Salvato!"
            : "Salva Patrimonio"}
        </button>
      </div>
    </div>
  );
}
