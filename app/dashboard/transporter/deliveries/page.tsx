"use client";

import { useTranslation } from "react-i18next";

export default function TransporterDeliveriesPage() {
    const { t } = useTranslation();
    return (
        <div className="space-y-6 pb-8  p-6 lg:p-8">
            <div>
                <h1 className="section-title">{t("transporter.assignedDeliveries") || "Deliveries"}</h1>
                <p className="text-earth-500 text-sm mt-0.5">Manage your active and completed deliveries</p>
            </div>
            <div className="card text-center py-12">
                <p className="text-earth-500">Under Construction. This page will be functional soon!</p>
            </div>
        </div>
    );
}
