import { expect, it, vi } from 'vitest';
import { TextInput } from '../components/TextInput/TextInput.js';

it('passes input attributes and the original change handler through without controlling the value', () => {
    const onChange = vi.fn();
    const input = TextInput({ name: 'title', defaultValue: 'Test', onChange });

    expect(input.type).toBe('input');
    expect(input.props.name).toBe('title');
    expect(input.props.defaultValue).toBe('Test');
    expect(input.props.value).toBeUndefined();
    expect(input.props.onChange).toBe(onChange);
});
