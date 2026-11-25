import React from "react";
import { requireAdmin } from "@/modules/admin/guards/requireAdmin";

// UI
import { AdminMenu } from "@/modules/admin/components/admin-menu/AdminMenu";
import styles from "./layout.module.scss";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await requireAdmin();
    return (
        <div className={styles["admin-layout"]}>
            <aside className={styles["admin-layout__menu"]}>
                <AdminMenu />
            </aside>
            <div className={styles["admin-layout__content"]}>{children}</div>
        </div>
    );

}
