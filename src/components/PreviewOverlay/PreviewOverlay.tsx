import { createPortal } from 'react-dom';
import type { Presentation } from '../../types/presentation.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import { Button } from '../Button/Button.js';
import styles from './PreviewOverlay.module.css';

type PreviewOverlayProps = {
    presentation: Presentation;
    slideIndex: number;
    onClose: () => void;
    onPrevious: () => void;
    onNext: () => void;
};

function PreviewOverlay({
    presentation,
    slideIndex,
    onClose,
    onPrevious,
    onNext,
}: PreviewOverlayProps) {
    const { slides } = presentation;
    const slide = slides[slideIndex];
    if (!slide) return null;

    return createPortal(
        <div className={styles.overlay}>
            <div className={styles.content}>
                <SlidePreview slide={slide} />
            </div>
            <div className={styles.navigation}>
                <Button text="Назад" onClick={onPrevious} disabled={slideIndex === 0} />
                <span>
                    {slideIndex + 1} / {slides.length}
                </span>
                <Button text="Далее" onClick={onNext} disabled={slideIndex === slides.length - 1} />
                <Button text="Закрыть" onClick={onClose} />
            </div>
        </div>,
        document.getElementById('overlay')!,
    );
}

export { PreviewOverlay };
