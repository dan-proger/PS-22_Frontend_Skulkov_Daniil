import type { Presentation } from '../../types/presentation.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import styles from './SlideList.module.css';

type SlideListProps = {
    presentation: Presentation;
    activeSlideId: string | null;
    onSelectSlide: (slideId: string) => void;
    onDeleteSlide: (slideId: string) => void;
};

function SlideList({ presentation, activeSlideId, onSelectSlide, onDeleteSlide }: SlideListProps) {
    return (
        <div className={styles.slideList}>
            {presentation.slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`${styles.slideItem} ${activeSlideId === slide.id ? styles.active : ''}`}
                    onClick={() => onSelectSlide(slide.id)}
                    onContextMenu={(event) => {
                        event.preventDefault();
                        if (window.confirm(`Удалить слайд «${slide.name}»?`)) {
                            onDeleteSlide(slide.id);
                        }
                    }}
                >
                    <span>Слайд {index + 1}</span>
                    <SlidePreview slide={slide} />
                </div>
            ))}
        </div>
    );
}

export { SlideList };
