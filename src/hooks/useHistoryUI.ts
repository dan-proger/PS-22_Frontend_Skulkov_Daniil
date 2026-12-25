import { undo, redo } from '../store/slices/historySlice.js';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { getCanUndo, getCanRedo, getIsPreviewMode } from '../store/slices/selectors.js';
import { setPreviewMode } from '../store/slices/presentationSlice.js';

function useHistoryUI() {
    const dispatch = useAppDispatch();
    const canUndo = useAppSelector(getCanUndo);
    const canRedo = useAppSelector(getCanRedo);
    const preview = useAppSelector(getIsPreviewMode);

    useEffect(() => {
        function handleKey(event: KeyboardEvent) {
            if (preview) {
                if (event.key === 'Escape') dispatch(setPreviewMode(false));
                return;
            }
            if (!event.ctrlKey || event.altKey || !['KeyZ', 'KeyY'].includes(event.code)) return;
            if (event.target instanceof HTMLInputElement && event.target.name === 'content') return;
            event.preventDefault();
            dispatch(event.code === 'KeyZ' ? undo() : redo());
        }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [dispatch, preview]);

    return { canUndo, canRedo, onUndo: () => dispatch(undo()), onRedo: () => dispatch(redo()) };
}
export { useHistoryUI };
