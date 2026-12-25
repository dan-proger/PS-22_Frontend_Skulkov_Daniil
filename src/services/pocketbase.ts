import PocketBase, { ClientResponseError } from 'pocketbase';

export const pb = new PocketBase('/');

export function userId() {
    const user = pb.authStore.record;
    if (!user || !pb.authStore.isValid) throw Error('Войдите в аккаунт заново');
    return user.id;
}

export async function authenticate(
    mode: 'login' | 'register',
    { email, password }: { email: string; password: string },
) {
    const users = pb.collection('users');
    try {
        if (mode === 'register') {
            await users.create({ email, password, passwordConfirm: password });
        } else {
            await users.authWithPassword(email, password);
        }
    } catch (error) {
        if (error instanceof ClientResponseError && !error.status)
            throw Error('Нет связи с PocketBase');
        if (mode === 'login') throw Error('Неверная почта или пароль');
        throw Error('Проверьте почту и пароль. Возможно, почта уже зарегистрирована');
    }
}
