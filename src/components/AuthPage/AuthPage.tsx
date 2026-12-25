import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Credentials, Registration } from '../../schemas/auth.js';
import { authenticate } from '../../services/pocketbase.js';
import { TextInput } from '../TextInput/TextInput.js';
import { Button } from '../Button/Button.js';
import styles from './AuthPage.module.css';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
    const navigate = useNavigate();
    const login = mode === 'login';
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = (login ? Credentials : Registration).safeParse(
            Object.fromEntries(new FormData(event.currentTarget)),
        );
        if (!data.success) {
            setError(data.error.issues[0].message);
            return;
        }
        setBusy(true);
        try {
            await authenticate(mode, data.data);
            navigate(login ? '/' : '/login', { replace: true });
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Ошибка входа');
        } finally {
            setBusy(false);
        }
    }
    return (
        <main className={styles.page}>
            <form onSubmit={submit} className={styles.card}>
                <strong>Presentation Maker</strong>
                <h1>{login ? 'Вход' : 'Регистрация'}</h1>
                <label>
                    Электронная почта
                    <TextInput
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        placeholder="name@example.com"
                    />
                </label>
                <label>
                    Пароль
                    <TextInput
                        type="password"
                        name="password"
                        required
                        autoComplete={login ? 'current-password' : 'new-password'}
                        placeholder="Минимум 6 символов"
                    />
                </label>
                {!login && (
                    <label>
                        Повторите пароль
                        <TextInput
                            type="password"
                            name="passwordConfirm"
                            required
                            autoComplete="new-password"
                        />
                    </label>
                )}
                {error && <div role="alert">{error}</div>}
                <Button
                    type="submit"
                    disabled={busy}
                    text={busy ? 'Подождите…' : login ? 'Войти' : 'Создать аккаунт'}
                />
                <Link to={login ? '/register' : '/login'}>
                    {login ? 'Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
                </Link>
            </form>
        </main>
    );
}
