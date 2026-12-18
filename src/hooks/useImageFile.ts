import { useCallback, useRef } from 'react';
import type { ChangeEvent } from 'react';

function useImageFile(onLoad: (url: string) => void) {
    const input = useRef<HTMLInputElement>(null);
    const chooseFile = useCallback(() => input.current?.click(), []);
    const readFile = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (!file || !file.type.startsWith('image/')) return;
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') onLoad(reader.result);
            };
            reader.onerror = () => window.alert('Не удалось прочитать изображение');
            reader.readAsDataURL(file);
        },
        [onLoad],
    );

    return { input, chooseFile, readFile };
}

export { useImageFile };
