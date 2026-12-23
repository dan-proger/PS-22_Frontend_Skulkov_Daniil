import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import styles from './ColorField.module.css';

type ColorFieldProps = {
    label: string;
    value: string;
    onApply: (color: string) => void;
};

function ColorField({ label, value, onApply }: ColorFieldProps) {
    const [draft, setDraft] = useState(value);
    const changed = draft !== value;

    return (
        <div className={styles.field}>
            <label>
                {label}
                <TextInput
                    type="color"
                    value={draft}
                    onChange={(event) => setDraft(event.currentTarget.value)}
                />
            </label>
            {changed && (
                <div className={styles.actions}>
                    <Button text="Применить" onClick={() => onApply(draft)} />
                    <Button text="Сбросить выбор" onClick={() => setDraft(value)} />
                </div>
            )}
        </div>
    );
}

export { ColorField };
