"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";
import { PlusCircle, Receipt } from "lucide-react";
import type { Expense, ExpenseCategory } from "@/types";
import { format } from "date-fns";

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  seeds: "#3a9038",
  fertilizer: "#f6a33a",
  pesticide: "#dc2626",
  labor: "#4a9dc7",
  irrigation: "#2d6e8a",
  equipment: "#a87d3a",
  other: "#c0b47a",
};

export default function ExpensesPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [category, setCategory] = useState<ExpenseCategory>("seeds");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);

  const { data: expenses = [] } = useQuery({
    queryKey: ["expenses", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("expenses")
        .select("*")
        .eq("farmer_id", user!.id)
        .order("date", { ascending: false });
      return data as Expense[];
    },
    enabled: !!user?.id,
  });

  const addExpense = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("expenses").insert({
        farmer_id: user!.id,
        category,
        amount: parseFloat(amount),
        date,
        description,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Expense added");
      setAmount("");
      setDescription("");
      setShowForm(false);
      qc.invalidateQueries({ queryKey: ["expenses"] });
    },
    onError: () => toast.error(t("errors.serverError")),
  });

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const pieData = Object.entries(
    expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6 pb-8 ">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">{t("farmer.expenses")}</h1>
          <p className="text-earth-500 text-sm mt-0.5">Track your farm costs</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary flex items-center gap-2">
          <PlusCircle size={18} />
          {t("farmer.addExpense")}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card border-2 border-forest-200">
          <h3 className="font-semibold text-earth-900 mb-4">{t("farmer.addExpense")}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                {t("farmer.expenseCategory")}
              </label>
              <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="input-field">
                {["seeds", "fertilizer", "pesticide", "labor", "irrigation", "equipment", "other"].map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                {t("farmer.expenseAmount")}
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-earth-500">₹</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field pl-8"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                {t("farmer.expenseDate")}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                placeholder="Optional notes"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => addExpense.mutate()} className="btn-primary flex-1">
              {t("common.save")}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">
              {t("common.cancel")}
            </button>
          </div>
        </div>
      )}

      {/* Summary + Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-earth-900 mb-2">Total Expenses</h3>
          <p className="font-display text-4xl font-bold text-earth-900 mb-4">
            ₹{totalExpenses.toLocaleString()}
          </p>
          <div className="space-y-2">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[item.name as ExpenseCategory] }}
                  />
                  <span className="capitalize text-earth-700">{item.name}</span>
                </div>
                <span className="font-medium text-earth-900">₹{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {pieData.length > 0 && (
          <div className="card flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[entry.name as ExpenseCategory]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => [`₹${val.toLocaleString()}`, ""]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Expense list */}
      <div className="card">
        <h3 className="font-semibold text-earth-900 mb-4">
          {t("farmer.expenses")} History
        </h3>
        {expenses.length === 0 ? (
          <div className="text-center py-10 text-earth-400">
            <Receipt size={40} className="mx-auto mb-3 opacity-50" />
            <p>No expenses recorded yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {expenses.map((exp) => (
              <div key={exp.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-earth-50 transition-colors">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg"
                  style={{ backgroundColor: CATEGORY_COLORS[exp.category] }}
                >
                  {exp.category === "seeds" ? "🌱" : exp.category === "fertilizer" ? "🧪" : exp.category === "labor" ? "👷" : "📦"}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-earth-900 capitalize text-sm">{exp.category}</p>
                  {exp.description && <p className="text-earth-400 text-xs">{exp.description}</p>}
                </div>
                <div className="text-right">
                  <p className="font-bold text-earth-900">₹{exp.amount.toLocaleString()}</p>
                  <p className="text-earth-400 text-xs">{format(new Date(exp.date), "MMM d, yyyy")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
