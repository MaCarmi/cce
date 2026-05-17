"use client";

import { TrendingUp, TrendingDown, Wallet } from "lucide-react";

interface BalanceCardProps {
  currentCapital: number;
  totalIncome: number;
  totalExpenses: number;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export default function BalanceCard({
  currentCapital,
  totalIncome,
  totalExpenses,
}: BalanceCardProps) {
  const balance = currentCapital + totalIncome - totalExpenses;
  const isPositive = balance >= 0;

  return (
    <div className="bg-brand-700 rounded-2xl p-6 text-white shadow-lg">
      <div className="flex items-center gap-2 mb-1">
        <Wallet size={16} className="opacity-70" />
        <p className="text-sm font-medium opacity-70 uppercase tracking-wider">
          Saldo Attuale
        </p>
      </div>

      <p
        className={`text-4xl font-bold tracking-tight mt-1 ${
          isPositive ? "text-white" : "text-red-300"
        }`}
      >
        {formatCurrency(balance)}
      </p>

      <div className="flex gap-4 mt-5 pt-4 border-t border-white/20">
        <div className="flex items-center gap-2">
          <div className="bg-white/15 rounded-full p-1.5">
            <TrendingUp size={14} className="text-emerald-300" />
          </div>
          <div>
            <p className="text-xs opacity-60">Entrate</p>
            <p className="text-sm font-semibold text-emerald-300">
              +{formatCurrency(totalIncome)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-white/15 rounded-full p-1.5">
            <TrendingDown size={14} className="text-red-300" />
          </div>
          <div>
            <p className="text-xs opacity-60">Uscite</p>
            <p className="text-sm font-semibold text-red-300">
              -{formatCurrency(totalExpenses)}
            </p>
          </div>
        </div>

        <div className="ml-auto text-right">
          <p className="text-xs opacity-60">Patrimonio base</p>
          <p className="text-sm font-semibold opacity-90">
            {formatCurrency(currentCapital)}
          </p>
        </div>
      </div>
    </div>
  );
}
