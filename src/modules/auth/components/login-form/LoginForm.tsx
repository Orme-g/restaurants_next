"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";

// UI
import { Button } from "@/shared/ui/buttons/button/Button";
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";

// Hooks
import { useLogin } from "../../api/useAuth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "@/shared/store/snackbar.store";

// Types
import { TLoginData, loginDataSchema } from "../../models/auth.validators";


import styles from "./LoginForm.module.scss";

export const LoginForm = () => {
    const [formError, setFormError] = useState<string | null>(null);
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const router = useRouter();
    const { mutateAsync: login, isPending } = useLogin();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginDataSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });
    async function onSubmit(data: TLoginData) {
        setFormError(null);
        login(data)
        .then((response) => {
            callSnackbar({text: `Здравствуйте, ${response.name}`, type: 'success'});
            const redirect = new URLSearchParams(window.location.search).get("redirect");
            const redirectPath = redirect?.startsWith('/') && !redirect.startsWith('//') ? redirect : '/';
            router.replace(redirectPath);
        })
        .catch((error) => setFormError(error.message));
    }
    return (
        <form className={styles["login__form"]} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles["login__inputs-wrapper"]}>
                <CustomInput 
                    className={styles["login__username"]}
                    label="Логин"
                    type="text"
                    placeholder="Введите логин..."
                    {...register("username")}
                    error={errors.username?.message}
                />
                <CustomInput
                    className={styles["login__password"]}
                    label="Пароль"
                    type="password"
                    placeholder="Введите пароль..."
                    {...register("password")}
                    error={errors.password?.message}
                />
                { formError && <div className={styles["login__error"]}>{formError}</div> }
            </div>
                <div className={styles["login__actions"]}>
                    <Button 
                    variant="green" 
                    type="submit"
                    disabled={isPending}
                    >
                        {isPending ? 'Входим...' : 'Войти'}
                    </Button>
                    <Link href={"/register"} className={styles["login__link"]}>
                        Регистрация
                    </Link>
                </div>
        </form>
    );
};
