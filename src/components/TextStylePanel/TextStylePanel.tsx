import { useEffect, useState } from 'react';
import { dispatch } from '../../editor.js';
import { updateSlide } from '../../functions/slide.js';
import { updateTextObjectStyle } from '../../functions/objects.js';
import type { Slide } from '../../types/slide.js';
import type { TextObject } from '../../types/objects.js';
import { TextInput } from '../TextInput/TextInput.js';
import { Button } from '../Button/Button.js';
import styles from './TextStylePanel.module.css';

function TextStylePanel({ slide, object }: { slide: Slide; object: TextObject }) {
    const [fontFamily, setFontFamily] = useState(object.fontFamily);
    const [fontColor, setFontColor] = useState(object.fontColor);
    const [size, setSize] = useState(String(object.fontSize));

    useEffect(() => {
        setFontFamily(object.fontFamily);
        setFontColor(object.fontColor);
        setSize(String(object.fontSize));
    }, [object]);

    function apply(change: Partial<Pick<TextObject, 'fontSize' | 'fontFamily' | 'fontColor'>>) {
        dispatch(
            updateSlide,
            updateTextObjectStyle(slide, {
                objectId: object.id,
                fontFamily,
                fontColor,
                fontSize: object.fontSize,
                ...change,
            }),
        );
    }

    function changeSize(value: string) {
        setSize(value);
        const fontSize = Number(value);
        if (fontSize >= 8 && fontSize <= 200 && fontSize !== object.fontSize) apply({ fontSize });
    }

    return (
        <div className={styles.panel}>
            <h3>Свойства текста</h3>
            <label>
                Шрифт
                <select
                    value={fontFamily}
                    onChange={(event) => apply({ fontFamily: event.target.value })}
                >
                    {[
                        'Arial',
                        'Times New Roman',
                        'Georgia',
                        'Verdana',
                        'Courier New',
                        'Tahoma',
                    ].map((font) => (
                        <option key={font}>{font}</option>
                    ))}
                </select>
            </label>
            <div>Размер шрифта</div>
            <div className={styles.size}>
                <Button
                    text="−"
                    disabled={object.fontSize <= 8}
                    onClick={() => changeSize(String(object.fontSize - 1))}
                />
                <TextInput
                    type="number"
                    aria-label="Размер шрифта"
                    min={8}
                    max={200}
                    value={size}
                    onChange={(event) => changeSize(event.target.value)}
                    onBlur={() => setSize(String(object.fontSize))}
                />
                <Button
                    text="+"
                    disabled={object.fontSize >= 200}
                    onClick={() => changeSize(String(object.fontSize + 1))}
                />
            </div>
            <label>
                Цвет текста
                <TextInput
                    type="color"
                    value={fontColor}
                    onChange={(event) => apply({ fontColor: event.target.value })}
                />
            </label>
        </div>
    );
}
export { TextStylePanel };
