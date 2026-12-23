import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { setPresentation } from './store/slices/presentationSlice.js';
import { createTestPresentation } from './data.js';
import { App } from './components/App/App.js';

store.dispatch(setPresentation(createTestPresentation()));

createRoot(document.getElementById('root')!).render(
    <Provider store={store}>
        <App />
    </Provider>,
);
