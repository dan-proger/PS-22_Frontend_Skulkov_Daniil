import { z } from 'zod';
import { DocumentSchema, type DocumentData } from '../schemas/presentation.js';
const path = '/presentations';

export async function request(url: string, method = 'GET', data?: unknown) {
    const headers = new Headers();
    const token = localStorage.getItem('token');
    if (token) headers.set('Authorization', 'Bearer ' + token);
    const form = data instanceof FormData;
    if (data && !form) headers.set('Content-Type', 'application/json');
    let response: Response;
    try {
        response = await fetch('/api' + url, {
            method,
            headers,
            body: form ? data : JSON.stringify(data),
        });
    } catch {
        throw Error('Нет связи с сервером');
    }
    if (response.status === 401 && url !== '/login') {
        localStorage.removeItem('token');
        location.replace('/login');
        throw Error('Сессия истекла');
    }
    if (response.status === 413) throw Error('Размер файла превышает 5 МБ');
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw Error(result?.message || 'Сервер недоступен');
    return result as unknown;
}

export async function authenticate(
    mode: 'login' | 'register',
    data: { email: string; password: string },
) {
    const { token } = z
        .object({ token: z.string() })
        .parse(await request('/' + mode, 'POST', { email: data.email, password: data.password }));
    localStorage.setItem('token', token);
}

export async function list() {
    return DocumentSchema.array().parse(await request(path));
}

export async function open(id: string) {
    return DocumentSchema.parse(await request(path + '/' + id));
}

export async function write(data: DocumentData, create = false) {
    const parsed = DocumentSchema.safeParse(data);
    if (!parsed.success) throw Error('Проверьте название и данные слайдов');
    const url = create ? path : path + '/' + data.presentation.id;
    return DocumentSchema.parse(await request(url, create ? 'POST' : 'PUT', parsed.data));
}

export async function remove(id: string) {
    await request(path + '/' + id, 'DELETE');
    return id;
}

export async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) throw Error('Изображение больше 5 МБ');
    const form = new FormData();
    form.append('file', file);
    return z.object({ url: z.string() }).parse(await request('/upload', 'POST', form)).url;
}
