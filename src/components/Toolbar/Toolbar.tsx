import type { Presentation } from '../../types/presentation.js';
import type { Slide } from '../../types/slide.js';
import { useAppDispatch } from '../../store/hooks.js';
import {
    addImageObject,
    addSlide,
    setPreviewMode,
    updatePresentationName,
} from '../../store/slices/presentationSlice.js';
import { savePresentation } from '../../functions/presentation.js';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import { useImageFile } from '../../hooks/useImageFile.js';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import styles from './Toolbar.module.css';

type ToolbarProps = {
    presentation: Presentation;
    slide: Slide;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
};

function Toolbar({ presentation, slide, canUndo, canRedo, onUndo, onRedo }: ToolbarProps) {
    const { snapshot, pages, exportToPdf } = usePdfExport();
    const dispatch = useAppDispatch();
    const image = useImageFile((url) => dispatch(addImageObject(slide, url)));

    function handleSave() {
        const file = new Blob([savePresentation(presentation)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = presentation.name + '.json';
        link.click();
        URL.revokeObjectURL(link.href);
    }

    return (
        <header className={styles.toolbar}>
            <TextInput
                maxLength={200}
                value={presentation.name}
                placeholder="Название презентации"
                onChange={(event) => dispatch(updatePresentationName(event.target.value))}
            />
            <Button text="Отменить" onClick={onUndo} disabled={!canUndo} />
            <Button text="Повторить" onClick={onRedo} disabled={!canRedo} />
            <Button text="Добавить слайд" onClick={() => dispatch(addSlide(presentation))} />
            <TextInput
                ref={image.input}
                type="file"
                accept="image/*"
                hidden
                onChange={image.readFile}
            />
            <Button text="Добавить изображение" onClick={image.chooseFile} />
            <Button disabled={!presentation.name.trim()} text="Экспорт JSON" onClick={handleSave} />
            <Button
                text={snapshot ? 'Экспорт…' : 'Экспорт PDF'}
                disabled={!!snapshot}
                onClick={() => exportToPdf(presentation)}
            />
            <Button
                text="Предпросмотр"
                disabled={!!snapshot}
                onClick={() => dispatch(setPreviewMode(true))}
            />
            {snapshot && (
                <div ref={pages} className={styles.pages} aria-hidden="true">
                    {snapshot.slides.map((item) => (
                        <SlidePreview key={item.id} slide={item} />
                    ))}
                </div>
            )}
        </header>
    );
}
export { Toolbar };
