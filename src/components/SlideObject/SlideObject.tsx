import { useContext } from 'react';
import type { SlideObject as SlideObjectType } from '../../types/objects.js';
import { scale } from '../../functions/slideStyles.js';
import { EditingContext } from '../../hooks/useSlideEditing.js';
import styles from './SlideObject.module.css';

function SlideObject({ object }: { object: SlideObjectType }) {
    const editing = useContext(EditingContext);
    const selected = editing?.selected.includes(object.id);
    const position = {
        left: scale(object.x),
        top: scale(object.y),
        width: scale(object.width),
        height: scale(object.height),
    };

    return (
        <div
            className={`${styles.object} ${selected ? styles.selected : ''}`}
            style={position}
            onMouseDown={(event) => editing?.start(event, object.id)}
            onClick={(event) => editing?.select(event, object.id)}
        >
            {object.type === 'text' ? (
                <div
                    className={styles.text}
                    style={{
                        fontFamily: object.fontFamily,
                        fontSize: scale(object.fontSize),
                        color: object.fontColor,
                    }}
                >
                    {object.content}
                </div>
            ) : (
                <div
                    role="img"
                    className={styles.image}
                    style={{ backgroundImage: `url("${object.imageUrl}")` }}
                    aria-label="Объект слайда"
                />
            )}
            {selected && (
                <div
                    className={styles.handle}
                    onClick={(event) => event.stopPropagation()}
                    onMouseDown={(event) => editing?.start(event, object.id, true)}
                />
            )}
        </div>
    );
}
export { SlideObject };
