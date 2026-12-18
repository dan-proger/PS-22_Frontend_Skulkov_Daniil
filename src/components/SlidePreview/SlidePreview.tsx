import { useContext } from 'react';
import { EditingContext } from '../../hooks/useSlideEditing.js';
import type { Slide } from '../../types/slide.js';
import { getBackgroundStyle } from '../../functions/slideStyles.js';
import { SlideObject } from '../SlideObject/SlideObject.js';
import styles from './SlidePreview.module.css';

type SlidePreviewProps = {
    slide: Slide;
};

function SlidePreview({ slide }: SlidePreviewProps) {
    const editing = useContext(EditingContext);
    return (
        <div
            data-slide=""
            onClick={editing?.clear}
            className={styles.preview}
            style={getBackgroundStyle(slide.background)}
        >
            {slide.objects.map((object) => (
                <SlideObject key={object.id} object={object} />
            ))}
        </div>
    );
}

export { SlidePreview };
