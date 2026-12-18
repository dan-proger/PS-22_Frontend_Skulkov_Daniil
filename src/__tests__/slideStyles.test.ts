import { expect, it } from 'vitest';
import { getBackgroundStyle, scale } from '../functions/slideStyles.js';

it('scales slide coordinates relative to the width of the preview', () => {
    expect(scale(400)).toBe('50cqw');
});

it('renders each background type without changing the original gradient', () => {
    expect(getBackgroundStyle()).toEqual({});
    expect(getBackgroundStyle({ type: 'none' })).toEqual({});
    expect(getBackgroundStyle({ type: 'color', color: 'red' })).toEqual({ backgroundColor: 'red' });
    expect(getBackgroundStyle({ type: 'image', imageUrl: 'slide.png' }).backgroundImage).toBe(
        'url("slide.png")',
    );
    const colors = ['red', 'blue'];
    const style = getBackgroundStyle({ type: 'gradient', colors, angle: 45 });
    expect(style.background).toBe('linear-gradient(45deg, red, blue)');
    expect(colors).toEqual(['red', 'blue']);
});
