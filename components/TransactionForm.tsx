"use client";

import { useState } from "react";
import { ArrowUpCircle, ArrowDownCircle, Check, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { TransactionType, User } from "@/lib/types";

interface TransactionFormProps {
  users: User[];
  onSuccess: () => void;
}

export default function TransactionForm({
  users,
  onSuccess,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>("entrata");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [userId, setUserId] = useState<number | "">(
    users.length > 0 ? users[0].id : ""
  );
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedAmount = parseFloat(amount.replace(",", "."));
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Inserisci un importo valido.");
      return;
    }
    if (!userId) {
      setError("Seleziona un membro.");
      return;
    }
    if (!description.trim()) {
      setError("Inserisci una descrizione.");
      return;
    }

    setStatus("loading");

    const { error: dbError } = await supabase.from("transactions").insert({
      amount: parsedAmount,
      type,
      description: description.trim(),
      user_id: userId as number,
    });

    if (dbError) {
      setError("Errore nel salvataggio. Riprova.");
      setStatus("idle");
      return;
    }

    setStatus("success");
    setAmount("");
    setDescription("");
    onSuccess();

    setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <h2 className="text-base font-semibold text-gray-800 mb-4">
        Nuova Transazione
      </h2>

      {/* Type toggle */}
      <div className="flex gap-2 mb-4 p-1 bg-gray-100 rounded-xl">
        <button
          type="button"
          onClick={() => setType("entrata")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            type === "entrata"
              ? "bg-white text-emerald-600 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <ArrowUpCircle size={16} />
          Entrata
        </button>
        <button
          type="button"
          onClick={() => setType("uscita")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            type === "uscita"
              ? "bg-white text-red-500 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <ArrowDownCircle size={16} />
          Uscita
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Amount */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">
            Importo (€)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
              €
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
              inputMode="decimal"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">
            Descrizione
          </label>
          <input
            type="text"
            placeholder="es. Offerta domenicale"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={100}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
          />
        </div>

        {/* User */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">
            Inserito da
          </label>
          <select
            value={userId}
            onChange={(e) => setUserId(Number(e.target.value))}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition bg-white appearance-none"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={status !== "idle"}
          className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
            status === "success"
              ? "bg-emerald-500 text-white"
              : type === "entrata"
              ? "bg-brand-600 hover:bg-brand-700 text-white active:scale-95"
              : "bg-red-500 hover:bg-red-600 text-white active:scale-95"
          } disabled:opacity-70`}
        >
          {status === "loading" && <Loader2 size={16} className="animate-spin" />}
          {status === "success" && <Check size={16} />}
          {status === "idle" &&
            (type === "entrata" ? (
              <ArrowUpCircle size={16} />
            ) : (
              <ArrowDownCircle size={16} />
            ))}
          {status === "loading"
            ? "Salvando..."
            : status === "success"
            ? "Salvato!"
            : `Aggiungi ${type === "entrata" ? "Entrata" : "Uscita"}`}
        </button>
      </form>
    </div>
  );
}
