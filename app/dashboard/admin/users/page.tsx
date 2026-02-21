"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Users } from "lucide-react";
import type { User } from "@/types";

export default function AdminUsersPage() {
    const { t } = useTranslation();
    const qc = useQueryClient();

    const { data: pendingUsers = [] } = useQuery({
        queryKey: ["pending-users"],
        queryFn: async () => {
            const { data } = await supabase
                .from("users")
                .select("*")
                .eq("status", "pending")
                .order("created_at", { ascending: false });
            return data as User[];
        },
    });

    const updateUserStatus = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: string }) => {
            const { error } = await supabase.from("users").update({ status }).eq("id", id);
            if (error) throw error;
        },
        onSuccess: () => {
            toast.success("User status updated");
            qc.invalidateQueries({ queryKey: ["pending-users"] });
        },
        onError: () => toast.error(t("errors.serverError")),
    });

    return (
        <div className="space-y-6 pb-8 ">
            <div>
                <h1 className="section-title">{t("admin.approveUsers")}</h1>
                <p className="text-earth-500 text-sm mt-0.5">Review and manage pending user registrations</p>
            </div>

            <div className="card">
                <div className="flex items-center gap-2 mb-5">
                    <div className="w-6 h-6 bg-harvest-100 rounded-lg flex items-center justify-center">
                        <Users size={14} className="text-harvest-600" />
                    </div>
                    <h2 className="font-semibold text-earth-900">Pending Approvals</h2>
                    {pendingUsers.length > 0 && (
                        <span className="ml-auto badge-warning">{pendingUsers.length}</span>
                    )}
                </div>

                {pendingUsers.length === 0 ? (
                    <p className="text-earth-400 text-sm text-center py-6">No pending approvals</p>
                ) : (
                    <div className="space-y-3">
                        {pendingUsers.map((user) => (
                            <div key={user.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-2xl">
                                <div className="w-10 h-10 bg-earth-200 rounded-full flex items-center justify-center font-bold text-earth-600">
                                    {user.id.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-earth-900 text-sm">{user.id}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="badge-info">{t(`roles.${user.role}`)}</span>
                                        <span className="text-xs text-earth-400">
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => updateUserStatus.mutate({ id: user.id, status: "approved" })}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-600 text-white text-xs rounded-lg hover:bg-forest-700 transition-colors"
                                    >
                                        <CheckCircle size={14} />
                                        {t("admin.approve")}
                                    </button>
                                    <button
                                        onClick={() => updateUserStatus.mutate({ id: user.id, status: "rejected" })}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors"
                                    >
                                        <XCircle size={14} />
                                        {t("admin.reject")}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
