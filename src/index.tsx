import { pb } from './services/pocketbase.js';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { store } from './store/index.js';
import { AuthPage } from './components/AuthPage/AuthPage.js';
import { Library } from './components/Library/Library.js';
import { DocumentPage } from './components/DocumentPage/DocumentPage.js';
import { Toast } from './components/Toast/Toast.js';

function ProtectedRoute() {
    return pb.authStore.isValid ? <Outlet /> : <Navigate to="/login" replace />;
}

const router = createBrowserRouter([
    { path: '/login', element: <AuthPage key="login" mode="login" /> },
    { path: '/register', element: <AuthPage key="register" mode="register" /> },
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/', element: <Library /> },
            { path: '/editor/:id?', element: <DocumentPage /> },
            { path: '/view/:id', element: <DocumentPage view /> },
        ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
]);
createRoot(document.getElementById('root')!).render(
    <Provider store={store}>
        <RouterProvider router={router} />
        <Toast />
    </Provider>,
);
