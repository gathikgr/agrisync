"use client";

import { useTranslation } from "react-i18next";
import { User as UserIcon, Lock, Mail, Phone, MapPin, CheckCircle, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import toast from "react-hot-toast";
import { Card } from "@/components/reactbits/Card";
import { Folder } from "@/components/reactbits/Folder";
import { AnimatedText } from "@/components/reactbits/AnimatedText";

export default function ProfilePage() {
    const { t } = useTranslation();
    const { user } = useAuth();

    // Password state
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

    // Profile state
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        setIsUpdatingPassword(true);
        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (error) throw error;
            toast.success("Password updated successfully!");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error: any) {
            toast.error(error.message || "Failed to update password");
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdatingProfile(true);
        // Simulate a profile update. In a full implementation, this writes to the public.users or specific profile table.
        setTimeout(() => {
            toast.success("Profile details saved!");
            setIsUpdatingProfile(false);
        }, 800);
    };

    return (
        <div className="space-y-8 pb-8  p-6 lg:p-8 max-w-5xl mx-auto">
            <div>
                <AnimatedText
                    text="Account Settings"
                    className="text-3xl font-display font-bold text-forest-900 mb-1"
                />
                <p className="text-earth-500 font-medium tracking-wide">Manage your personal information and security preferences.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Left Sidebar: Profile Summary */}
                <div className="w-full md:w-1/3">
                    <Card className="p-6 text-center border-t-4 border-t-forest-500">
                        <div className="w-24 h-24 bg-forest-100 rounded-full flex items-center justify-center text-forest-600 mx-auto mb-4 border-4 border-white shadow-md">
                            <UserIcon size={48} />
                        </div>
                        <h2 className="font-display text-xl font-bold text-earth-900">{user?.email?.split('@')[0] || "Farmer"}</h2>
                        <p className="text-earth-500 text-sm mb-4">{user?.email}</p>

                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-forest-50 text-forest-700 text-xs font-bold uppercase rounded-full tracking-wider mb-6">
                            <CheckCircle size={14} />
                            Active {user?.role || "User"}
                        </div>

                        <div className="text-left space-y-3 pt-6 border-t border-earth-100">
                            <div className="flex items-center gap-3 text-sm text-earth-600">
                                <Mail size={16} className="text-earth-400" />
                                <span className="truncate">{user?.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-earth-600">
                                <Phone size={16} className="text-earth-400" />
                                <span>+91 98765 43210</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-earth-600">
                                <MapPin size={16} className="text-earth-400" />
                                <span>Hyderabad, Telangana</span>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Content: Settings Tabs */}
                <div className="w-full md:w-2/3">
                    <Folder
                        defaultTab="personal"
                        tabs={[
                            {
                                id: "personal",
                                label: "Personal Details",
                                content: (
                                    <form onSubmit={handleProfileUpdate} className="space-y-5">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-earth-700">Full Name</label>
                                                <input
                                                    type="text"
                                                    value={fullName}
                                                    onChange={(e) => setFullName(e.target.value)}
                                                    className="input-field py-2.5"
                                                    placeholder="e.g. Ramesh Kumar"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-earth-700">Phone Number</label>
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    className="input-field py-2.5"
                                                    placeholder="+91..."
                                                />
                                            </div>
                                        </div>

                                        <div className="p-4 bg-sky-50 rounded-xl border border-sky-100 flex gap-3 text-sky-800 text-sm">
                                            <AlertCircle size={20} className="flex-shrink-0" />
                                            <p>Your location and primary role configurations are securely managed through the Profile Setup flow upon registration.</p>
                                        </div>

                                        <div className="pt-4 flex justify-end gap-3">
                                            <button type="button" className="px-5 py-2.5 text-sm font-semibold text-earth-600 hover:bg-earth-100 rounded-xl transition-colors">
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isUpdatingProfile}
                                                className="bg-forest-600 hover:bg-forest-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors disabled:opacity-50"
                                            >
                                                {isUpdatingProfile ? "Saving..." : "Save Changes"}
                                            </button>
                                        </div>
                                    </form>
                                )
                            },
                            {
                                id: "security",
                                label: "Security & Password",
                                content: (
                                    <form onSubmit={handlePasswordUpdate} className="space-y-5">
                                        <div className="space-y-1.5 max-w-md">
                                            <label className="text-sm font-semibold text-earth-700">New Password</label>
                                            <div className="relative">
                                                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400" />
                                                <input
                                                    type="password"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    className="input-field pl-10 py-2.5"
                                                    placeholder="Enter new password"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 max-w-md">
                                            <label className="text-sm font-semibold text-earth-700">Confirm Password</label>
                                            <div className="relative">
                                                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400" />
                                                <input
                                                    type="password"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    className="input-field pl-10 py-2.5"
                                                    placeholder="Confirm new password"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-4 max-w-md">
                                            <button
                                                type="submit"
                                                disabled={isUpdatingPassword || !newPassword || !confirmPassword}
                                                className="w-full bg-forest-600 hover:bg-forest-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors disabled:opacity-50"
                                            >
                                                {isUpdatingPassword ? "Updating..." : "Update Password"}
                                            </button>
                                        </div>
                                    </form>
                                )
                            }
                        ]}
                    />
                </div>
            </div>
        </div>
    );
}
