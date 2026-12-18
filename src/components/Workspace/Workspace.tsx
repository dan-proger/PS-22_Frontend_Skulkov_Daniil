import { useState, useMemo, useEffect } from 'react';
import type { Slide } from '../../types/slide.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import { SlideProperties } from '../SlideProperties/SlideProperties.js';
import { TextStylePanel } from '../TextStylePanel/TextStylePanel.js';
import { useSlideEditing, EditingContext } from '../../hooks/useSlideEditing.js';
import styles from './Workspace.module.css';

function Workspace({ slide }: { slide: Slide }) {
    const [selected, setSelected] = useState<string[]>([]);
    const editing = useSlideEditing(slide, selected, setSelected);
    const objects = useMemo(
        () => slide.objects.filter((object) => selected.includes(object.id)),
        [slide, selected],
    );

    useEffect(() => {
        if (objects.length !== selected.length) setSelected(objects.map((object) => object.id));
    }, [objects, selected]);

    return (
        <>
            <main className={styles.workspace}>
                <h2>{slide.name}</h2>
                <EditingContext.Provider value={editing}>
                    <SlidePreview slide={editing.slide} />
                </EditingContext.Provider>
            </main>
            {objects.length === 0 && <SlideProperties slide={slide} />}
            {objects.length === 1 && objects[0].type === 'text' && (
                <TextStylePanel object={objects[0]} slide={slide} />
            )}
            {(objects.length > 1 || objects[0]?.type === 'image') && (
                <div className={styles.selection}>Выбрано объектов: {objects.length}</div>
            )}
        </>
    );
}
export { Workspace };
