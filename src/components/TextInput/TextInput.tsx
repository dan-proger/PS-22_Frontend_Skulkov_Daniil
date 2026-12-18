import type { ComponentProps } from 'react';
import styles from './TextInput.module.css';

type TextInputProps = ComponentProps<'input'>;

function TextInput({ className = '', ...props }: TextInputProps) {
    return <input {...props} className={`${styles.input} ${className}`.trim()} />;
}

export { TextInput };
