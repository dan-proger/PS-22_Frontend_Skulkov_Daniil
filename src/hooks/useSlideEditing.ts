import { createContext, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { Slide } from '../types/slide.js';
import { transformSlide } from '../functions/transform.js';
import type { Gesture } from '../functions/transform.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { getSelectedObjectIds } from '../store/slices/selectors.js';
import {
    setSelection,
    transformObjects,
    removeSelectedObjects,
} from '../store/slices/presentationSlice.js';

function useSlideEditing(slide: Slide) {
    const dispatch = useAppDispatch();
    const selected = useAppSelector(getSelectedObjectIds);
    const setSelected = (ids: string[]) => dispatch(setSelection(ids));
    const gesture = useRef<Gesture | null>(null);
    const dragged = useRef(false);
    const [draft, setDraft] = useState<Slide | null>(null);

    function start(event: MouseEvent<HTMLDivElement>, id: string, resize = false) {
        if (event.button !== 0) return;
        event.stopPropagation();
        dragged.current = false;
        if (event.shiftKey && !resize) return;
        const ids = selected.includes(id) && !resize ? selected : [id];
        if (!selected.includes(id)) setSelected(ids);
        const canvas = event.currentTarget.closest('[data-slide]');
        if (!canvas) return;
        gesture.current = {
            ids,
            resize,
            startX: event.clientX,
            startY: event.clientY,
            scale: 800 / canvas.getBoundingClientRect().width,
        };
    }

    function select(event: MouseEvent, id: string) {
        event.stopPropagation();
        if (dragged.current) return;
        if (!event.shiftKey) setSelected([id]);
        else if (selected.includes(id)) setSelected(selected.filter((item) => item !== id));
        else setSelected([...selected, id]);
    }

    useEffect(() => {
        function move(event: globalThis.MouseEvent) {
            if (!gesture.current) return;
            const updated = transformSlide(slide, gesture.current, event.clientX, event.clientY);
            if (updated !== slide) dragged.current = true;
            setDraft(updated);
        }
        function finish(event: globalThis.MouseEvent) {
            const current = gesture.current;
            gesture.current = null;
            setDraft(null);
            if (current && dragged.current)
                dispatch(
                    transformObjects({
                        slideId: slide.id,
                        gesture: current,
                        x: event.clientX,
                        y: event.clientY,
                    }),
                );
        }
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', finish);
        return () => {
            gesture.current = null;
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', finish);
        };
    }, [slide, dispatch]);

    useEffect(() => {
        function remove(event: KeyboardEvent) {
            if (!selected.length || !['Delete', 'Backspace'].includes(event.key)) return;
            if (
                event.target instanceof HTMLElement &&
                event.target.closest('input, textarea, select, [contenteditable]')
            )
                return;
            event.preventDefault();
            dispatch(removeSelectedObjects());
        }
        document.addEventListener('keydown', remove);
        return () => document.removeEventListener('keydown', remove);
    }, [selected, dispatch]);

    return { selected, select, start, clear: () => setSelected([]), slide: draft ?? slide };
}

const EditingContext = createContext<ReturnType<typeof useSlideEditing> | null>(null);

export { useSlideEditing, EditingContext };
