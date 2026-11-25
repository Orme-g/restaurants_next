import { requireAdmin } from "@/modules/admin/guards/requireAdmin";

// UI
import { ButtonLink } from "@/shared/ui/buttons/button/ButtonLink";

import styles from './page.module.scss';

export default async function AdminArticles() {
    await requireAdmin();
    return (
        <section className={styles['admin-articles']}>
            <div className={styles['admin-articles__create-block']}>
                или <ButtonLink variant="green" href={'/admin/articles/new'}>Создайте новую статью</ButtonLink>
            </div>
        </section>
    );
}