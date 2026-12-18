import { createRoot } from 'react-dom/client';
import { App } from './components/App/App.js';
import { createTestPresentation } from './data.js';
import {
    addEditorChangeHandler,
    getPreviewMode,
    getState,
    setInitialState,
    setPreviewMode,
} from './editor.js';

const initialData = createTestPresentation();
setInitialState(initialData);

const root = createRoot(document.getElementById('root')!);

function renderApp(): void {
    const presentation = getState();
    if (presentation) {
        root.render(<App presentation={presentation} />);
    }
}

renderApp();
addEditorChangeHandler(renderApp);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && getPreviewMode()) {
        setPreviewMode(false);
    }
});
