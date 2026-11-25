import { z } from 'zod';

export const loginDataSchema = z.object({
    username: z.string({error: 'Неверный формат логина'}).trim().min(1, {error: 'Введите логин'}).max(50, {error: 'Слишком длинный логин'}),
    password: z.string({error: 'Неверный формат пароля'}).min(1, {error: 'Введите пароль'}).max(128, {error: 'Пароль слишком длинный'}),
});

export type TLoginData = z.infer<typeof loginDataSchema>;

export const registerDataSchema = z.object({
    username: z.string({error: 'Неверный формат записи'}).trim().min(3, {error: 'Минимум 3 символа'}).max(50, {error: 'Максимум 50 символов'}),
    email: z.email({error: 'Введите корректный адрес почты'}).trim().toLowerCase(),
    name: z.string({error: 'Неверный формат записи'}).trim().min(1, {error: 'Введите имя'}).max(50, {error: 'Максимум 50 символов'}),
    surname: z.string({error: 'Неверный формат записи'}).trim().max(50, {error: 'Максимум 50 символов'}).optional(),
    password: z.string({error: 'Неверный формат записи'}).min(8, {error: 'Минимум 8 символов'}).max(128, {error: 'Пароль слишком длинный'}),
})

export type TRegisterData = z.infer<typeof registerDataSchema>;
