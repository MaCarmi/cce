"use client";

import { useState, useMemo } from "react";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  Receipt,
  MoreVertical,
  Pencil,
  Trash2,
  Loader2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import EditTransactionModal from "@/components/EditTransactionModal";
import type { Transaction, User } from "@/lib/types";

const MONTHS_IT = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];
const MONTHS_SHORT = [
  "Gen", "Feb", "Mar", "Apr", "Mag", "Giu",
  "Lug", "Ago", "Set", "Ott", "Nov", "Dic",
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("it-IT", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayDate(dateStr: string) {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Oggi";
  if (date.toDateString() === yesterday.toDateString()) return "Ieri";
  return date.toLocaleDateString("it-IT", { day: "numeric", month: "short" });
}

interface MonthGroup {
  key: string;
  label: string;
  transactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
}

type TypeFilter = "all" | "entrata" | "uscita";

interface Props {
  transactions: Transaction[];
  users: User[];
  onRefresh: () => void;
}

export default function TransactionList({ transactions, users, onRefresh }: Props) {
  // ── Filters ──────────────────────────────────────────────────────────────
  const [filterType, setFilterType] = useState<TypeFilter>("all");
  const [filterUserId, setFilterUserId] = useState<number | "all">("all");
  const [filterYear, setFilterYear] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");

  // ── Row actions ───────────────────────────────────────────────────────────
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // ── Filter logic ──────────────────────────────────────────────────────────
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    transactions.forEach((t) =>
      years.add(new Date(t.created_at).getFullYear().toString())
    );
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [transactions]);

  const preMonthFiltered = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.created_at);
        if (filterType !== "all" && t.type !== filterType) return false;
        if (filterUserId !== "all" && t.user_id !== filterUserId) return false;
        if (filterYear !== "all" && d.getFullYear().toString() !== filterYear)
          return false;
        return true;
      }),
    [transactions, filterType, filterUserId, filterYear]
  );

  const monthPills = useMemo(() => {
    const map = new Map<string, string>();
    preMonthFiltered.forEach((t) => {
      const d = new Date(t.created_at);
      const month = d.getMonth();
      const year = d.getFullYear();
      const key = `${year}-${String(month + 1).padStart(2, "0")}`;
      const label =
        filterYear !== "all"
          ? MONTHS_SHORT[month]
          : `${MONTHS_SHORT[month]} '${String(year).slice(2)}`;
      map.set(key, label);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [preMonthFiltered, filterYear]);

  const filtered = useMemo(
    () =>
      preMonthFiltered.filter((t) => {
        if (filterMonth === "all") return true;
        const d = new Date(t.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        return key === filterMonth;
      }),
    [preMonthFiltered, filterMonth]
  );

  const groups = useMemo<MonthGroup[]>(() => {
    const map = new Map<string, MonthGroup>();
    filtered.forEach((t) => {
      const d = new Date(t.created_at);
      const year = d.getFullYear();
      const month = d.getMonth();
      const key = `${year}-${String(month + 1).padStart(2, "0")}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: `${MONTHS_IT[month]} ${year}`,
          transactions: [],
          totalIncome: 0,
          totalExpenses: 0,
        });
      }
      const g = map.get(key)!;
      g.transactions.push(t);
      if (t.type === "entrata") g.totalIncome += t.amount;
      else g.totalExpenses += t.amount;
    });
    return Array.from(map.values()).sort((a, b) => b.key.localeCompare(a.key));
  }, [filtered]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleYearChange = (year: string) => {
    setFilterYear(year);
    setFilterMonth("all");
  };

  const toggleMonth = (key: string) =>
    setFilterMonth((prev) => (prev === key ? "all" : key));

  const toggleMenu = (id: number) => {
    if (openMenuId === id) {
      setOpenMenuId(null);
      setConfirmDeleteId(null);
    } else {
      setOpenMenuId(id);
      setConfirmDeleteId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    await supabase.from("transactions").delete().eq("id", id);
    setDeletingId(null);
    setConfirmDeleteId(null);
    setOpenMenuId(null);
    onRefresh();
  };

  const activeFiltersCount = [
    filterType !== "all",
    filterUserId !== "all",
    filterYear !== "all",
    filterMonth !== "all",
  ].filter(Boolean).length;

  const resetFilters = () => {
    setFilterType("all");
    setFilterUserId("all");
    setFilterYear("all");
    setFilterMonth("all");
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <div className="rounded-2xl shadow-sm border border-gray-100 bg-white">
        {/* Filter section */}
        <div className="px-5 pt-4 pb-3 space-y-3 border-b border-gray-50">
          {/* Title */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-800">
                Cronologia
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {filtered.length} moviment{filtered.length === 1 ? "o" : "i"}
                {activeFiltersCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="ml-2 text-brand-600 font-medium hover:underline"
                  >
                    Rimuovi filtri
                  </button>
                )}
              </p>
            </div>
          </div>

          {/* Type toggle */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
            {(["all", "entrata", "uscita"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 ${
                  filterType === t
                    ? t === "entrata"
                      ? "bg-white shadow-sm text-emerald-600"
                      : t === "uscita"
                      ? "bg-white shadow-sm text-red-500"
                      : "bg-white shadow-sm text-gray-700"
                    : "text-gray-500 hover:text-gray-600"
                }`}
              >
                {t === "all" ? "Tutti" : t === "entrata" ? "Entrate" : "Uscite"}
              </button>
            ))}
          </div>

          {/* User + Year selects */}
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <select
                value={filterUserId === "all" ? "all" : filterUserId}
                onChange={(e) =>
                  setFilterUserId(
                    e.target.value === "all" ? "all" : Number(e.target.value)
                  )
                }
                className={`w-full pl-3 pr-7 py-2 text-xs rounded-xl border bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500 transition appearance-none ${
                  filterUserId !== "all"
                    ? "border-brand-400 text-brand-700 font-medium"
                    : "border-gray-200"
                }`}
              >
                <option value="all">Tutti i membri</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                ▾
              </span>
            </div>

            {availableYears.length > 0 && (
              <div className="relative w-24 flex-shrink-0">
                <select
                  value={filterYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className={`w-full pl-3 pr-6 py-2 text-xs rounded-xl border bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500 transition appearance-none ${
                    filterYear !== "all"
                      ? "border-brand-400 text-brand-700 font-medium"
                      : "border-gray-200"
                  }`}
                >
                  <option value="all">Tutti</option>
                  {availableYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                  ▾
                </span>
              </div>
            )}
          </div>

          {/* Month pills */}
          {monthPills.length > 0 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5 -mx-1 px-1">
              <button
                onClick={() => setFilterMonth("all")}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filterMonth === "all"
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Tutti
              </button>
              {monthPills.map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => toggleMonth(key)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    filterMonth === key
                      ? "bg-brand-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Transaction groups */}
        {groups.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2.5">
              <Receipt size={18} className="text-gray-400" />
            </div>
            <p className="text-sm text-gray-500 font-medium">
              {transactions.length === 0
                ? "Nessuna transazione ancora"
                : "Nessun risultato"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {transactions.length === 0
                ? "Usa il modulo sopra per aggiungerne una"
                : "Prova a modificare i filtri"}
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.key}>
              {/* Sticky month header */}
              <div className="sticky top-0 z-10 bg-gray-50 border-y border-gray-100 px-5 py-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-700">
                  {group.label}
                </span>
                <div className="flex items-center gap-3">
                  {group.totalIncome > 0 && (
                    <span className="text-xs font-semibold text-emerald-600">
                      +{formatCurrency(group.totalIncome)}
                    </span>
                  )}
                  {group.totalExpenses > 0 && (
                    <span className="text-xs font-semibold text-red-500">
                      −{formatCurrency(group.totalExpenses)}
                    </span>
                  )}
                </div>
              </div>

              {/* Transaction rows */}
              <ul className="divide-y divide-gray-50">
                {group.transactions.map((tx) => (
                  <li key={tx.id}>
                    {/* Main row */}
                    <div className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50/70 transition-colors">
                      {/* Icon */}
                      <div
                        className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
                          tx.type === "entrata" ? "bg-emerald-50" : "bg-red-50"
                        }`}
                      >
                        {tx.type === "entrata" ? (
                          <ArrowUpCircle
                            size={18}
                            className="text-emerald-500"
                          />
                        ) : (
                          <ArrowDownCircle
                            size={18}
                            className="text-red-400"
                          />
                        )}
                      </div>

                      {/* Description + meta */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {tx.description}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          <span className="font-semibold text-gray-500">
                            {tx.users?.name ?? "—"}
                          </span>
                          {" · "}
                          {formatDayDate(tx.created_at)}{" "}
                          {formatTime(tx.created_at)}
                        </p>
                      </div>

                      {/* Amount */}
                      <span
                        className={`flex-shrink-0 text-sm font-bold tabular-nums ${
                          tx.type === "entrata"
                            ? "text-emerald-600"
                            : "text-red-500"
                        }`}
                      >
                        {tx.type === "entrata" ? "+" : "−"}
                        {formatCurrency(tx.amount)}
                      </span>

                      {/* Menu toggle */}
                      <button
                        onClick={() => toggleMenu(tx.id)}
                        className={`flex-shrink-0 p-1.5 rounded-lg transition-colors ${
                          openMenuId === tx.id
                            ? "text-gray-600 bg-gray-100"
                            : "text-gray-300 hover:text-gray-500 hover:bg-gray-100"
                        }`}
                        aria-label="Azioni"
                      >
                        {openMenuId === tx.id ? (
                          <X size={15} />
                        ) : (
                          <MoreVertical size={15} />
                        )}
                      </button>
                    </div>

                    {/* Expanded action bar */}
                    {openMenuId === tx.id && (
                      <div className="bg-gray-50 border-t border-gray-100 px-5 py-2.5 flex items-center gap-2">
                        {confirmDeleteId === tx.id ? (
                          <>
                            <p className="flex-1 text-xs text-gray-500 font-medium">
                              Eliminare questo movimento?
                            </p>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-white transition"
                            >
                              Annulla
                            </button>
                            <button
                              onClick={() => handleDelete(tx.id)}
                              disabled={deletingId === tx.id}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600 transition flex items-center gap-1.5 disabled:opacity-60"
                            >
                              {deletingId === tx.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Trash2 size={12} />
                              )}
                              Elimina
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setEditingTx(tx);
                                setOpenMenuId(null);
                              }}
                              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-white transition"
                            >
                              <Pencil size={13} />
                              Modifica
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(tx.id)}
                              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition"
                            >
                              <Trash2 size={13} />
                              Elimina
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      {/* Edit modal — rendered outside the list container */}
      <EditTransactionModal
        transaction={editingTx}
        users={users}
        onClose={() => setEditingTx(null)}
        onSuccess={() => {
          setEditingTx(null);
          onRefresh();
        }}
      />
    </>
  );
}
