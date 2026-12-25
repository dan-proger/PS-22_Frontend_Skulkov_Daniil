import { pb } from '../../services/pocketbase.js';
import { useEffect, useRef, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import {
    fetchList,
    createDocument,
    deleteDocument,
    signOut,
    notify,
} from '../../store/slices/serverSlice.js';
import { loadPresentation } from '../../functions/presentation.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import { Button } from '../Button/Button.js';
import styles from './Library.module.css';

export function Library() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const input = useRef<HTMLInputElement>(null);
    const { items, loading, error } = useAppSelector((state) => state.server);

    useEffect(() => {
        dispatch(fetchList());
    }, [dispatch]);

    function logout() {
        pb.authStore.clear();
        dispatch(signOut());
        navigate('/login', { replace: true });
    }

    async function importFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
            if (file.size > 5 * 1024 * 1024) throw Error('Файл больше 5 МБ');
            const model = loadPresentation(await file.text());
            const result = await dispatch(createDocument(model));
            if (createDocument.fulfilled.match(result))
                navigate('/editor/' + result.payload.presentation.id);
        } catch (error) {
            dispatch(
                notify(
                    error instanceof Error && !(error instanceof SyntaxError)
                        ? error.message
                        : 'Не удалось прочитать JSON',
                ),
            );
        }
    }
    return (
        <main className={styles.library}>
            <header>
                <strong>Presentation Maker</strong>
                <Button text="Выйти" onClick={logout} />
            </header>
            <div className={styles.body}>
                <div className={styles.tools}>
                    <h1>Мои презентации</h1>
                    <input
                        hidden
                        ref={input}
                        type="file"
                        accept=".json,application/json"
                        onChange={importFile}
                    />
                    <Button
                        text="Импорт JSON"
                        disabled={loading}
                        onClick={() => input.current?.click()}
                    />
                    <Button
                        text="+ Создать"
                        disabled={loading}
                        onClick={() => navigate('/editor')}
                    />
                </div>
                {loading && <p>Загрузка…</p>}
                {error && (
                    <p role="alert">
                        {error} <Button text="Повторить" onClick={() => dispatch(fetchList())} />
                    </p>
                )}
                {!loading && !error && !items.length && (
                    <div className={styles.empty}>
                        <h2>Пока нет презентаций</h2>Создайте первую презентацию или импортируйте
                        JSON-файл.
                    </div>
                )}
                <div className={styles.grid}>
                    {items.map(({ presentation, activeSlideId }) => {
                        const { id, name, slides } = presentation;
                        const slide = slides.find((item) => item.id === activeSlideId) ?? slides[0];
                        return (
                            <div className={styles.card} key={id}>
                                <Link to={'/editor/' + id}>
                                    <SlidePreview slide={slide} />
                                    <h3>{name}</h3>
                                </Link>
                                <div className={styles.links}>
                                    <span>Слайдов: {slides.length}</span>
                                    <Link to={'/view/' + id}>Просмотр</Link>
                                    <button
                                        disabled={loading}
                                        onClick={() => {
                                            if (confirm('Удалить «' + name + '»?'))
                                                dispatch(deleteDocument(id));
                                        }}
                                    >
                                        Удалить
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </main>
    );
}
