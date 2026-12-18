import styles from './Button.module.css';

type ButtonProps = {
    text: string;
    onClick?: () => void;
    disabled?: boolean;
    type?: 'button' | 'submit';
    className?: string;
};

function Button({ text, onClick, className = '', disabled, type = 'button' }: ButtonProps) {
    return (
        <button
            type={type}
            className={`${styles.button} ${className}`}
            onClick={onClick}
            disabled={disabled}
        >
            {text}
        </button>
    );
}

export { Button };
