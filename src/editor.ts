import type { Presentation } from './types/presentation.js';

type Modifier<P> = (model: Presentation, params: P) => Presentation;
type Snapshot = { presentation: Presentation; activeSlideId: string | null };

let currentPresentation: Presentation | null = null;
let activeSlideId: string | null = null;
let isPreviewMode = false;
const past: Snapshot[] = [];
const future: Snapshot[] = [];
const handlers = new Set<() => void>();

function notify() {
    handlers.forEach((handler) => handler());
}

function addEditorChangeHandler(handler: () => void) {
    handlers.add(handler);
    return () => {
        handlers.delete(handler);
    };
}

function setInitialState(presentation: Presentation) {
    currentPresentation = presentation;
    activeSlideId = presentation.slides[0]?.id ?? null;
    isPreviewMode = false;
    past.length = 0;
    future.length = 0;
}

function getState() {
    return currentPresentation;
}

function dispatch<P>(modifier: Modifier<P>, params: P) {
    if (!currentPresentation) return;
    const updated = modifier(currentPresentation, params);
    if (updated === currentPresentation) return;

    past.push({ presentation: currentPresentation, activeSlideId });
    future.length = 0;
    const { slides } = updated;
    if (slides.length > currentPresentation.slides.length) {
        activeSlideId = slides[slides.length - 1].id;
    } else if (!slides.some((slide) => slide.id === activeSlideId)) {
        activeSlideId = slides[0]?.id ?? null;
    }
    currentPresentation = updated;
    notify();
}

function restore(from: Snapshot[], to: Snapshot[]) {
    if (!currentPresentation || !from.length) return;
    const snapshot = from.pop()!;
    to.push({ presentation: currentPresentation, activeSlideId });
    currentPresentation = snapshot.presentation;
    activeSlideId = snapshot.activeSlideId;
    notify();
}

function undo() {
    restore(past, future);
}
function redo() {
    restore(future, past);
}

function getHistoryState() {
    return { canUndo: past.length > 0, canRedo: future.length > 0 };
}

function setActiveSlideId(id: string) {
    activeSlideId = id;
    notify();
}

function getActiveSlideId() {
    return activeSlideId;
}

function setPreviewMode(mode: boolean) {
    isPreviewMode = mode;
    notify();
}

function getPreviewMode() {
    return isPreviewMode;
}

export {
    setInitialState,
    getState,
    dispatch,
    addEditorChangeHandler,
    setActiveSlideId,
    getActiveSlideId,
    setPreviewMode,
    getPreviewMode,
    undo,
    redo,
    getHistoryState,
};
