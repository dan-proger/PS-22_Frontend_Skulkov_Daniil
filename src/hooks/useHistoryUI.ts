import { useEffect, useState } from 'react';
import { addEditorChangeHandler, getHistoryState, getPreviewMode, undo, redo } from '../editor.js';

function useHistoryUI() {
    const [history, setHistory] = useState(getHistoryState);

    useEffect(() => {
        const unsubscribe = addEditorChangeHandler(() => setHistory(getHistoryState()));
        function handleKey(event: KeyboardEvent) {
            if (getPreviewMode() || !event.ctrlKey || event.altKey) return;
            if (event.code !== 'KeyZ' && event.code !== 'KeyY') return;
            if (event.target instanceof HTMLInputElement && event.target.name === 'content') return;
            event.preventDefault();
            if (event.code === 'KeyZ') undo();
            else redo();
        }
        document.addEventListener('keydown', handleKey);
        return () => {
            unsubscribe();
            document.removeEventListener('keydown', handleKey);
        };
    }, []);

    return { ...history, onUndo: undo, onRedo: redo };
}

export { useHistoryUI };
