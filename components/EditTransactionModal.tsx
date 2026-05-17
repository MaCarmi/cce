"use client";

import { useState, useEffect } from "react";
import { X, Check, Loader2, Pencil, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Transaction, TransactionType, User } from "@/lib/types";

interface Props {
  transaction: Transaction | null;
  users: User[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditTransactionModal({
  transaction,
  users,
  onClose,
  onSuccess,
}: Props) {
  const [type, setType] = useState<TransactionType>("entrata");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [userId, setUserId] = useState<number>(users[0]?.id ?? 1);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (transaction) {
      setType(transaction.type as TransactionType);
      setAmount(transaction.amount.toString());
      setDescription(transaction.description);
      setUserId(transaction.user_id);
      setStatus("idle");
      setError("");
    }
  }, [transaction]);

  const handleSave = async () => {
    if (!transaction) return;
    setError("");

    const parsedAmount = parseFloat(amount.replace(",", "."));
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Inserisci un importo valido.");
      return;
    }
    if (!description.trim()) {
      setError("Inserisci una descrizione.");
      return;
    }

    setStatus("loading");

    const { error: dbError } = await supabase
      .from("transactions")
      .update({
        amount: parsedAmount,
        type,
        description: description.trim(),
        user_id: userId,
      })
      .eq("id", transaction.id);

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
    }, 800);
  };

  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Pencil size={17} className="text-brand-600" />
            <h3 className="text-base font-semibold text-gray-900">
              Modifica Transazione
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Type toggle */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-xl mb-4">
          <button
            type="button"
            onClick={() => setType("entrata")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              type === "entrata"
                ? "bg-white text-emerald-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <ArrowUpCircle size={15} />
            Entrata
          </button>
          <button
            type="button"
            onClick={() => setType("uscita")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              type === "uscita"
                ? "bg-white text-red-500 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <ArrowDownCircle size={15} />
            Uscita
          </button>
        </div>

        <div className="space-y-3">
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
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                inputMode="decimal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Descrizione
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={100}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
            />
          </div>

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
        </div>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg mt-3">
            {error}
          </p>
        )}

        <div className="flex gap-2 mt-5">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-semibold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition"
          >
            Annulla
          </button>
          <button
            onClick={handleSave}
            disabled={status !== "idle"}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm text-white transition-all flex items-center justify-center gap-2 ${
              status === "success"
                ? "bg-emerald-500"
                : "bg-brand-600 hover:bg-brand-700"
            } disabled:opacity-70`}
          >
            {status === "loading" && (
              <Loader2 size={15} className="animate-spin" />
            )}
            {status === "success" && <Check size={15} />}
            {status === "loading"
              ? "Salvando..."
              : status === "success"
              ? "Salvato!"
              : "Salva modifiche"}
          </button>
        </div>
      </div>
    </div>
  );
}
