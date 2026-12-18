import { useState } from 'react';
import type { Slide } from '../../types/slide.js';
import { dispatch } from '../../editor.js';
import {
    clearSlideBackground,
    setSlideBackgroundImage,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    updateSlide,
} from '../../functions/slide.js';
import { addTextObject } from '../../functions/objects.js';
import { useImageFile } from '../../hooks/useImageFile.js';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import styles from './SlideProperties.module.css';

function SlideProperties({ slide }: { slide: Slide }) {
    const [showBackground, setShowBackground] = useState(true);
    const background = slide.background;
    const gradient = background?.type === 'gradient' ? background : null;
    const image = useImageFile((url) => dispatch(updateSlide, setSlideBackgroundImage(slide, url)));

    function addText(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const content = new FormData(form).get('content')?.toString().trim();
        if (!content) return;
        dispatch(
            updateSlide,
            addTextObject(slide, {
                type: 'text',
                content,
                x: 100,
                y: 260,
                width: 400,
                height: 60,
                fontFamily: 'Arial',
                fontSize: 24,
                fontColor: '#222222',
            }),
        );
        form.reset();
    }

    function changeGradient(colors: string[], angle: number, kind: 'linear' | 'radial' = 'linear') {
        dispatch(updateSlide, setSlideBackgroundGradient(slide, { colors, angle, kind }));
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
                    <label>
                        Цвет фона
                        <TextInput
                            type="color"
                            value={background?.type === 'color' ? background.color : '#ffffff'}
                            onChange={(event) =>
                                dispatch(
                                    updateSlide,
                                    setSlideBackgroundColor(slide, event.target.value),
                                )
                            }
                        />
                    </label>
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
                                    <label key={index}>
                                        Цвет {index + 1}
                                        <TextInput
                                            type="color"
                                            value={color}
                                            onChange={(event) =>
                                                changeGradient(
                                                    gradient.colors.map((item, i) =>
                                                        i === index ? event.target.value : item,
                                                    ),
                                                    gradient.angle,
                                                    gradient.kind,
                                                )
                                            }
                                        />
                                    </label>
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
                    <Button
                        text="Убрать фон"
                        onClick={() => dispatch(updateSlide, clearSlideBackground(slide))}
                    />
                </>
            )}
        </div>
    );
}

export { SlideProperties };
