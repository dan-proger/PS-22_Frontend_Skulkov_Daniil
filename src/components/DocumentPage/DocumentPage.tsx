import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { createDocument, fetchDocument } from '../../store/slices/serverSlice.js';
import { createPresentation } from '../../functions/presentation.js';
import { useAutosave } from '../../hooks/useAutosave.js';
import { Button } from '../Button/Button.js';
import { App } from '../App/App.js';
import { PreviewOverlay } from '../PreviewOverlay/PreviewOverlay.js';
import type { Presentation } from '../../types/presentation.js';
import styles from './DocumentPage.module.css';


export function DocumentPage({ view = false }: { view?: boolean }) {
    const { id } = useParams();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { loading, error } = useAppSelector((state) => state.server);
    const model = useAppSelector((state) => state.presentation.presentation);
    const [ready, setReady] = useState('');

    async function load() {
        setReady('');
        if (!id) {
            const result = await dispatch(createDocument(createPresentation('Без названия')));
            if (createDocument.fulfilled.match(result))
                navigate('/editor/' + result.payload.presentation.id, { replace: true });
            return;
        }
        const result = await dispatch(fetchDocument(id));
        if (fetchDocument.fulfilled.match(result)) setReady(id);
    }

    useEffect(() => {
        load();
    }, [id, view]);
    if (!id || ready !== id || model?.id !== id)
        return (
            <div className={styles.message}>
                {!loading && error ? (
                    <>
                        <p role="alert">{error}</p>
                        <Button text="Повторить" onClick={load} />
                    </>
                ) : (
                    'Загрузка…'
                )}{' '}
                <Link to="/">К списку</Link>
            </div>
        );
    return view ? <Show presentation={model} /> : <Editor />;
}

function Editor() {
    const { dirty, saving, error, save } = useAutosave();
    const preview = useAppSelector((state) => state.presentation.isPreviewMode);
    return (
        <div className={styles.editor}>
            {!preview && (
                <div className={styles.line}>
                    <Link to="/">← Мои презентации</Link>
                    <span>{saving ? 'Сохранение…' : dirty ? 'Есть изменения' : 'Сохранено'}</span>
                    {error && <span role="alert">{error}</span>}
                    <Button
                        disabled={saving || !dirty}
                        onClick={save}
                        text={error ? 'Повторить сохранение' : 'Сохранить'}
                    />
                </div>
            )}
            <App />
        </div>
    );
}

function Show({ presentation }: { presentation: Presentation }) {
    const [index, setIndex] = useState(0);
    const navigate = useNavigate();
    const last = presentation.slides.length - 1;

    useEffect(() => {
        function key(event: KeyboardEvent) {
            if (event.key === 'Escape') navigate('/');
            if (event.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
            if (event.key === 'ArrowRight' || event.key === ' ') {
                event.preventDefault();
                setIndex((i) => Math.min(last, i + 1));
            }
        }
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [navigate, last]);
    return (
        <PreviewOverlay
            presentation={presentation}
            slideIndex={index}
            onPrevious={() => setIndex(index - 1)}
            onNext={() => setIndex(index + 1)}
            onClose={() => navigate('/')}
        />
    );
}
