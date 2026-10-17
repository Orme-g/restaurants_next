import { create } from "zustand";

interface ISnackbarData {
    text: string;
    type: "error" | "info" | "success" | "warning";
    duration?: number;
}
interface ISnackbarStore {
    displaySnackbar: boolean;
    snackbarData: ISnackbarData;
    callSnackbar: (data: ISnackbarData) => void;
    hideSnackbar: () => void;
}

export const useSnackbar = create<ISnackbarStore>((set, get) => ({
    displaySnackbar: false,
    snackbarData: {text: '', type: 'success'},
    callSnackbar: (data) => {
    const isOpen = get().displaySnackbar;
        if (!isOpen) {
            set({
                snackbarData: data,
                displaySnackbar: true,
            });
            return;
        }
        set({displaySnackbar: false});
        setTimeout(() => {
            set({
                snackbarData: data,
                displaySnackbar: true,
            });
        }, 400);
    },
    hideSnackbar: () => set({ displaySnackbar: false }),
}));