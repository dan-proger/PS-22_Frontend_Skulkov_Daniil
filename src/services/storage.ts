import { pb, userId } from './pocketbase.js';

export async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) throw Error('Изображение больше 5 МБ');
    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type))
        throw Error('Выберите PNG, JPEG, GIF или WebP');

    const form = new FormData();
    form.append('user_id', userId());
    form.append('file', file);
    const image = await pb.collection('images').create(form);
    return new URL(pb.files.getURL(image, image.file), window.location.origin).pathname;
}
