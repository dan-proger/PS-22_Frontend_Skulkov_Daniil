import type { CSSProperties } from 'react';
import type { Background } from '../types/slide.js';

const slideWidth = 800;

function scale(value: number): string {
    return `${(value / slideWidth) * 100}cqw`;
}

function getBackgroundStyle(background?: Background): CSSProperties {
    switch (background?.type) {
        case 'color':
            return { backgroundColor: background.color };
        case 'image':
            return {
                backgroundImage: `url("${background.imageUrl}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            };
        case 'gradient':
            if (background.kind === 'radial')
                return { background: `radial-gradient(${background.colors.join(', ')})` };
            return {
                background: `linear-gradient(${background.angle}deg, ${background.colors.join(', ')})`,
            };
        default:
            return {};
    }
}

export { scale, getBackgroundStyle };
