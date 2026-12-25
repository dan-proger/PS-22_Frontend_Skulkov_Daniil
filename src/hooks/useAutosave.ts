import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { saveDocument } from '../store/slices/serverSlice.js';

export function useAutosave() {
    const dispatch = useAppDispatch();
    const { presentation, activeSlideId } = useAppSelector((state) => state.presentation);
    const saved = useAppSelector((state) => state.history.saved);
    const { saving, error } = useAppSelector((state) => state.server);
    const dirty =
        !!presentation &&
        (presentation !== saved?.presentation || activeSlideId !== saved.activeSlideId);

    function save() {
        if (presentation && activeSlideId && !saving)
            dispatch(saveDocument({ presentation, activeSlideId }));
    }

    useEffect(() => {
        if (!dirty || saving || error) return;
        const timer = setTimeout(save, 2000);
        return () => clearTimeout(timer);
    }, [presentation, activeSlideId, dirty, saving, error]);

    useEffect(() => {
        if (!dirty && !saving) return;
        function warn(event: BeforeUnloadEvent) {
            event.preventDefault();
            event.returnValue = true;
        }
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty, saving]);
    const blocker = useBlocker(dirty || saving);

    useEffect(() => {
        if (blocker.state !== 'blocked') return;
        if (saving) return;
        if (!dirty) {
            blocker.proceed();
            return;
        }
        if (error) {
            if (window.confirm('Сохранить не удалось. Выйти без изменений?')) blocker.proceed();
            else blocker.reset();
        } else save();
    }, [blocker, saving, dirty, error]);
    return { save, dirty, saving, error };
}
