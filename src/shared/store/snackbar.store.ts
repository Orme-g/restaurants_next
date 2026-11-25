import { create } from "zustand";

interface ISnackbarData {
    text: string;
    type: "error" | "info" | "success" | "warning";
    duration?: number;
}
interface ISnackbarStore {
    displaySnackbar: boolean;
    snackbarData: ISnackbarData;
    queue: ISnackbarData[];
    callSnackbar: (data: ISnackbarData) => void;
    hideSnackbar: () => void;
}

export const useSnackbar = create<ISnackbarStore>((set) => ({
    displaySnackbar: false,
    snackbarData: {text: '', type: 'success'},
    queue: [],
    callSnackbar: (data) => {
        set((state) => {
            if (state.displaySnackbar) {
                return {
                    queue: [...state.queue, data]
                };
            }
            return {
                snackbarData: {...data},
                displaySnackbar: true,
            };
        });
    },
    hideSnackbar: () => {
        set((state) => {
            const [next, ...remaining] = state.queue;
            if (next) {
                return {
                    snackbarData: {...next},
                    queue: remaining,
                };
            }
            return {
                displaySnackbar: false,
            };
        });
    },
}));