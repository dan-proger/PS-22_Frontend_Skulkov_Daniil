import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { getPresentation, getActiveSlide, getIsPreviewMode } from '../../store/slices/selectors.js';
import { setActiveSlide, setPreviewMode } from '../../store/slices/presentationSlice.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { PreviewOverlay } from '../PreviewOverlay/PreviewOverlay.js';
import { SlideList } from '../SlideList/SlideList.js';
import { Toolbar } from '../Toolbar/Toolbar.js';
import { Workspace } from '../Workspace/Workspace.js';
import styles from './App.module.css';

function App() {
    const dispatch = useAppDispatch();
    const presentation = useAppSelector(getPresentation);
    const activeSlide = useAppSelector(getActiveSlide);
    const preview = useAppSelector(getIsPreviewMode);
    const history = useHistoryUI();

    if (!presentation || !activeSlide) return <div>Загрузка...</div>;
    if (preview) {
        const { slides } = presentation;
        const slideIndex = slides.indexOf(activeSlide);
        return (
            <PreviewOverlay
                presentation={presentation}
                slideIndex={slideIndex}
                onClose={() => dispatch(setPreviewMode(false))}
                onPrevious={() => dispatch(setActiveSlide(slides[slideIndex - 1].id))}
                onNext={() => dispatch(setActiveSlide(slides[slideIndex + 1].id))}
            />
        );
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar presentation={presentation} slide={activeSlide} {...history} />
            <div className={styles.mainArea}>
                <SlideList presentation={presentation} />
                <Workspace key={activeSlide.id} slide={activeSlide} />
            </div>
        </div>
    );
}
export { App };
