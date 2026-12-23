import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { notify } from '../../store/slices/serverSlice.js';
import styles from './Toast.module.css';
export function Toast() {
    const message = useAppSelector((state) => state.server.notice);
    const dispatch = useAppDispatch();
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => dispatch(notify('')), 3000);
        return () => clearTimeout(timer);
    }, [message, dispatch]);
    return message ? (
        <div role="status" className={styles.toast}>
            {message}
        </div>
    ) : null;
}
