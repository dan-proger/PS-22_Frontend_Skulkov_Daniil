import { useRef, type ChangeEvent } from 'react';
import { upload } from '../services/storage.js';
import { useAppDispatch } from '../store/hooks.js';
import { notify } from '../store/slices/serverSlice.js';
function useImageFile(onLoad: (url: string) => void) {
    const input = useRef<HTMLInputElement>(null);
    const dispatch = useAppDispatch();
    async function readFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;
        dispatch(notify('Загружаем изображение…'));
        try {
            const url = await upload(file);
            if (input.current) {
                onLoad(url);
                dispatch(notify('Изображение загружено'));
            }
        } catch (error) {
            dispatch(notify(error instanceof Error ? error.message : 'Ошибка загрузки'));
        }
    }
    return { input, chooseFile: () => input.current?.click(), readFile };
}
export { useImageFile };
