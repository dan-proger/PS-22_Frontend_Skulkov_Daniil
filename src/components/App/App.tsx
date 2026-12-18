import type { Presentation } from '../../types/presentation.js';
import {
    dispatch,
    getActiveSlideId,
    getPreviewMode,
    setActiveSlideId,
    setPreviewMode,
} from '../../editor.js';
import { removeSlides } from '../../functions/slide.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { PreviewOverlay } from '../PreviewOverlay/PreviewOverlay.js';
import { SlideList } from '../SlideList/SlideList.js';
import { Toolbar } from '../Toolbar/Toolbar.js';
import { Workspace } from '../Workspace/Workspace.js';
import styles from './App.module.css';

function App({ presentation }: { presentation: Presentation }) {
    const history = useHistoryUI();
    const activeSlideId = getActiveSlideId();
    const slideIndex = presentation.slides.findIndex((slide) => slide.id === activeSlideId);
    const activeSlide = presentation.slides[slideIndex];

    if (getPreviewMode())
        return (
            <PreviewOverlay
                presentation={presentation}
                slideIndex={slideIndex}
                onClose={() => setPreviewMode(false)}
                onPrevious={() => setActiveSlideId(presentation.slides[slideIndex - 1].id)}
                onNext={() => setActiveSlideId(presentation.slides[slideIndex + 1].id)}
            />
        );

    return (
        <div className={styles.appContainer}>
            <Toolbar presentation={presentation} slide={activeSlide} {...history} />
            <div className={styles.mainArea}>
                <SlideList
                    presentation={presentation}
                    activeSlideId={activeSlideId}
                    onSelectSlide={setActiveSlideId}
                    onDeleteSlide={(id) => dispatch(removeSlides, [id])}
                />
                <Workspace key={activeSlide.id} slide={activeSlide} />
            </div>
        </div>
    );
}

export { App };
