import Editor from "@/shared/ui/editor/Editor";

import styles from "./page.module.scss";

const EditorPage = () => {
    return (
        <div className={styles["editor"]}>
            <Editor />
        </div>
    );
};
export default EditorPage;
