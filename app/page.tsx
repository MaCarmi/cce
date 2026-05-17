"use client";

import { useEffect, useState, useCallback } from "react";
import { Settings, RefreshCw, Cross } from "lucide-react";
import { supabase } from "@/lib/supabase";
import BalanceCard from "@/components/BalanceCard";
import TransactionForm from "@/components/TransactionForm";
import TransactionList from "@/components/TransactionList";
import SettingsModal from "@/components/SettingsModal";
import type { User, Transaction, Settings as SettingsType } from "@/lib/types";

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<SettingsType>({
    id: 1,
    current_capital: 0,
  });
  const [loading, setLoading] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const [usersRes, txRes, settingsRes] = await Promise.all([
      supabase.from("users").select("*").order("name"),
      supabase
        .from("transactions")
        .select("*, users(name)")
        .order("created_at", { ascending: false }),
      supabase.from("settings").select("*").limit(1),
    ]);

    if (usersRes.data) setUsers(usersRes.data);
    if (txRes.data) setTransactions(txRes.data as Transaction[]);
    if (settingsRes.data && settingsRes.data.length > 0) {
      setSettings(settingsRes.data[0]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();

    // Real-time subscription
    const channel = supabase
      .channel("transactions-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        () => fetchData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const totalIncome = transactions
    .filter((t) => t.type === "entrata")
    .reduce((s, t) => s + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "uscita")
    .reduce((s, t) => s + t.amount, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Caricamento...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-brand-700 pt-safe px-4 pt-4 pb-24">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Cross size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-tight">
                CCE Dashboard
              </h1>
              <p className="text-white/60 text-xs">Comunità Cristiana</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition"
              title="Aggiorna"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition"
              title="Impostazioni"
            >
              <Settings size={17} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content — overlaps header for card effect */}
      <main className="max-w-lg mx-auto px-4 -mt-20 pb-10 space-y-4">
        <BalanceCard
          currentCapital={settings.current_capital}
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
        />

        <TransactionForm
          users={users}
          onSuccess={fetchData}
        />

        <TransactionList transactions={transactions} users={users} onRefresh={fetchData} />
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentCapital={settings.current_capital}
        onSuccess={fetchData}
      />
    </div>
  );
}
