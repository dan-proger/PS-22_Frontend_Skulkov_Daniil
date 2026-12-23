import { z } from 'zod';
export const Credentials = z.object({
    email: z.string().trim().email('Проверьте адрес почты').toLowerCase(),
    password: z.string().min(6, 'Пароль должен содержать минимум 6 символов').max(128),
});
export const Registration = Credentials.extend({ passwordConfirm: z.string() }).refine(
    (data) => data.password === data.passwordConfirm,
    { message: 'Пароли не совпадают', path: ['passwordConfirm'] },
);
