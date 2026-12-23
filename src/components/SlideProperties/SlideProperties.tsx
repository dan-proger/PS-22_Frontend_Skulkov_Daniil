import { useState } from 'react';
import type { Slide } from '../../types/slide.js';
import { useAppDispatch } from '../../store/hooks.js';
import {
    clearSlideBackground,
    setSlideBackgroundImage,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    addTextObject,
} from '../../store/slices/presentationSlice.js';
import { useImageFile } from '../../hooks/useImageFile.js';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import { ColorField } from '../ColorField/ColorField.js';
import styles from './SlideProperties.module.css';

function SlideProperties({ slide }: { slide: Slide }) {
    const dispatch = useAppDispatch();
    const [showBackground, setShowBackground] = useState(true);
    const background = slide.background;
    const gradient = background?.type === 'gradient' ? background : null;
    const backgroundColor = background?.type === 'color' ? background.color : '#ffffff';
    const image = useImageFile((url) =>
        dispatch(setSlideBackgroundImage({ slideId: slide.id, url })),
    );

    function addText(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const content = new FormData(form).get('content')?.toString().trim();
        if (!content) return;
        dispatch(addTextObject(slide, content));
        form.reset();
    }

    function changeGradient(colors: string[], angle: number, kind: 'linear' | 'radial' = 'linear') {
        dispatch(setSlideBackgroundGradient({ colors, angle, kind }));
    }

    return (
        <div className={styles.properties}>
            <h3>Свойства слайда</h3>
            <form className={styles.textForm} onSubmit={addText}>
                <TextInput name="content" placeholder="Введите текст" />
                <Button type="submit" text="Добавить текст" />
            </form>
            <Button
                text={showBackground ? 'Скрыть настройки фона' : 'Настроить фон'}
                onClick={() => setShowBackground(!showBackground)}
            />
            {showBackground && (
                <>
                    <ColorField
                        key={`${background?.type}:${backgroundColor}`}
                        label="Цвет фона"
                        value={backgroundColor}
                        onApply={(color) => dispatch(setSlideBackgroundColor(color))}
                    />
                    <TextInput
                        ref={image.input}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={image.readFile}
                    />
                    <Button text="Добавить фоновое изображение" onClick={image.chooseFile} />
                    {!gradient ? (
                        <Button
                            text="Градиент"
                            onClick={() => changeGradient(['#dbeafe', '#ffffff'], 45)}
                        />
                    ) : (
                        <>
                            <label>
                                Тип градиента
                                <select
                                    value={gradient.kind ?? 'linear'}
                                    onChange={(event) =>
                                        changeGradient(
                                            gradient.colors,
                                            gradient.angle,
                                            event.target.value === 'radial' ? 'radial' : 'linear',
                                        )
                                    }
                                >
                                    <option value="linear">Линейный</option>
                                    <option value="radial">Радиальный</option>
                                </select>
                            </label>
                            <div className={styles.colors}>
                                {gradient.colors.map((color, index) => (
                                    <ColorField
                                        key={`${index}:${color}`}
                                        label={`Цвет ${index + 1}`}
                                        value={color}
                                        onApply={(newColor) =>
                                            changeGradient(
                                                gradient.colors.map((item, i) =>
                                                    i === index ? newColor : item,
                                                ),
                                                gradient.angle,
                                                gradient.kind,
                                            )
                                        }
                                    />
                                ))}
                            </div>
                            {gradient.kind !== 'radial' && (
                                <label>
                                    Угол {gradient.angle}°
                                    <TextInput
                                        type="range"
                                        min={0}
                                        max={360}
                                        value={gradient.angle}
                                        onChange={(event) =>
                                            changeGradient(
                                                gradient.colors,
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                </label>
                            )}
                        </>
                    )}
                    <Button text="Убрать фон" onClick={() => dispatch(clearSlideBackground())} />
                </>
            )}
        </div>
    );
}

export { SlideProperties };
