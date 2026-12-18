import type { Presentation } from './types/presentation.js';
import { createPresentation } from './functions/presentation.js';
import { addSlide, setSlideBackgroundColor } from './functions/slide.js';
import { addTextObject } from './functions/objects.js';

function createTestPresentation(): Presentation {
    let presentation = createPresentation('Тестовая презентация');

    let slide1 = setSlideBackgroundColor(presentation.slides[0], '#f0f0f0');
    slide1 = addTextObject(slide1, {
        type: 'text',
        content: 'Добро пожаловать!',
        x: 50,
        y: 50,
        width: 400,
        height: 60,
        fontFamily: 'Arial',
        fontSize: 32,
        fontColor: '#333333',
    });
    slide1 = addTextObject(slide1, {
        type: 'text',
        content: 'Лабораторная работа #2',
        x: 50,
        y: 120,
        width: 400,
        height: 40,
        fontFamily: 'Arial',
        fontSize: 20,
        fontColor: '#666666',
    });

    presentation = addSlide(presentation, 'Список');
    let slide2 = setSlideBackgroundColor(presentation.slides[1], '#ffffff');
    slide2 = addTextObject(slide2, {
        type: 'text',
        content: 'Список задач:',
        x: 50,
        y: 50,
        width: 300,
        height: 40,
        fontFamily: 'Arial',
        fontSize: 24,
        fontColor: '#000000',
    });
    slide2 = addTextObject(slide2, {
        type: 'text',
        content: '1. Разработать интерфейс',
        x: 50,
        y: 100,
        width: 300,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 18,
        fontColor: '#333333',
    });
    slide2 = addTextObject(slide2, {
        type: 'text',
        content: '2. Добавить интерактивность',
        x: 50,
        y: 140,
        width: 300,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 18,
        fontColor: '#333333',
    });
    slide2 = addTextObject(slide2, {
        type: 'text',
        content: '3. Выделить общие компоненты',
        x: 50,
        y: 180,
        width: 300,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 18,
        fontColor: '#333333',
    });

    presentation = addSlide(presentation, 'Итоги');
    let slide3 = setSlideBackgroundColor(presentation.slides[2], '#e8f5e9');
    slide3 = addTextObject(slide3, {
        type: 'text',
        content: 'Итоги работы:',
        x: 50,
        y: 50,
        width: 300,
        height: 40,
        fontFamily: 'Arial',
        fontSize: 24,
        fontColor: '#2e7d32',
    });
    slide3 = addTextObject(slide3, {
        type: 'text',
        content: 'Готово!',
        x: 50,
        y: 120,
        width: 200,
        height: 60,
        fontFamily: 'Arial',
        fontSize: 36,
        fontColor: '#4caf50',
    });

    return { ...presentation, slides: [slide1, slide2, slide3] };
}

export { createTestPresentation };
