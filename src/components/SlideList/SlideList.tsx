import type { Presentation } from '../../types/presentation.js';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { getActiveSlideId } from '../../store/slices/selectors.js';
import {
    setActiveSlide,
    moveSlide,
    duplicateSlide,
    removeSlides,
} from '../../store/slices/presentationSlice.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import { Button } from '../Button/Button.js';
import styles from './SlideList.module.css';

function SlideList({ presentation }: { presentation: Presentation }) {
    const dispatch = useAppDispatch();
    const activeSlideId = useAppSelector(getActiveSlideId);
    const { slides } = presentation;
    const index = slides.findIndex((slide) => slide.id === activeSlideId);

    function move(newIndex: number) {
        if (activeSlideId) dispatch(moveSlide({ slideId: activeSlideId, newIndex }));
    }

    return (
        <div className={styles.slideList}>
            <div className={styles.actions}>
                <Button text="Вверх" disabled={index <= 0} onClick={() => move(index - 1)} />
                <Button
                    text="Вниз"
                    disabled={index >= slides.length - 1}
                    onClick={() => move(index + 1)}
                />
                <Button
                    text="Копия"
                    onClick={() => dispatch(duplicateSlide(presentation, slides[index].id))}
                />
            </div>
            {slides.map((slide, i) => (
                <div
                    key={slide.id}
                    className={`${styles.slideItem} ${activeSlideId === slide.id ? styles.active : ''}`}
                    onClick={() => dispatch(setActiveSlide(slide.id))}
                    onContextMenu={(event) => {
                        event.preventDefault();
                        if (window.confirm(`Удалить слайд «${slide.name}»?`))
                            dispatch(removeSlides(presentation, [slide.id]));
                    }}
                >
                    <span>Слайд {i + 1}</span>
                    <SlidePreview slide={slide} />
                </div>
            ))}
        </div>
    );
}
export { SlideList };
