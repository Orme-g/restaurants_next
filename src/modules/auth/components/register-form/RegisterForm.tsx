"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";

// UI
import { Button } from "@/shared/ui/buttons/button/Button";
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";

// Hooks
import { useRegister } from "../../api/useAuth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "@/shared/store/snackbar.store";
import { useRouter } from "next/navigation";


import styles from "./RegisterForm.module.scss";

import { TRegisterData, registerDataSchema } from "@/modules/auth/models/auth.validators";

export const RegisterForm = () => {
    const [passError, setPassError] = useState<null | string>(null);
    const [passwordCheck, setPasswordCheck] = useState<string>("");
    const [formError, setFormError] = useState<null | string>(null);
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const router = useRouter();
    const {
        register,
        reset,
        handleSubmit,
        formState: { errors },
    } = useForm<TRegisterData>({
        resolver: zodResolver(registerDataSchema),
        defaultValues: {
            username: "",
            email: "",
            name: "",
            surname: "",
            password: "",
        },
    });
    const { mutateAsync: registerUser, isPending } = useRegister();
    function onSubmit(data: TRegisterData) {
        setPassError(null);
        setFormError(null);
        if (data.password !== passwordCheck) {
            setPassError("Пароли не совпадают");
            return;
        }
        registerUser(data)
        .then(() => {
            reset();
            setPasswordCheck('');
            callSnackbar({text: 'Регистрация прошла успешно', type: 'success'});
            router.replace("/login");
        })
        .catch((error) => setFormError(error.message))
    }
    return (
        <form className={styles["register-form"]} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles["register-form__inputs-wrapper"]}>
                <CustomInput
                    label="Никнейм на WEATS *"
                    type="text"
                    className={styles["register-form__username"]}
                    {...register("username")}
                    error={errors.username?.message}
                />
                <CustomInput
                    label="Электронная почта *"
                    type="text"
                    className={styles["register-form__email"]}
                    {...register("email")}
                    error={errors.email?.message}
                />
                <CustomInput
                    label="Ваше имя *"
                    type="text"
                    className={styles["register-form__name"]}
                    {...register("name")}
                    error={errors.name?.message}
                />
                <CustomInput 
                label="Ваша фамилия" 
                type="text"
                className={styles["register-form__surname"]}
                {...register("surname")} 
                error={errors.surname?.message}
                />
                <CustomInput
                    label="Придумайте пароль *"
                    type="password"
                    className={styles["register-form__password"]}
                    {...register("password")}
                    error={errors.password?.message}
                />
                <CustomInput
                    label="Повторите пароль *"
                    type="password"
                    name="pass-repeat"
                    className={styles["register-form__password"]}
                    value={passwordCheck}
                    onChange={(e) => setPasswordCheck(e.target.value)}
                    error={passError || undefined}
                />
                { formError && <div className={styles["register-form__error"]}>{formError}</div> } 
            </div>
            <div className={styles["register-form__actions"]}>
                <Button 
                variant="green" 
                type="submit"
                disabled={isPending}
                >
                    { isPending ? 'Регистрация...' : 'Зарегистрироваться' }
                </Button>
            </div>
        </form>
    );
};

