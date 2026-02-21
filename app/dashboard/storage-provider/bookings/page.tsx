"use client";

import { useTranslation } from "react-i18next";

export default function StorageBookingsPage() {
    const { t } = useTranslation();
    return (
        <div className="space-y-6 pb-8  p-6 lg:p-8">
            <div>
                <h1 className="section-title">{t("storage.bookingRequests") || "Bookings"}</h1>
                <p className="text-earth-500 text-sm mt-0.5">Manage space and storage requests</p>
            </div>
            <div className="card text-center py-12">
                <p className="text-earth-500">Under Construction. This page will be functional soon!</p>
            </div>
        </div>
    );
}
