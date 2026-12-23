import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DocumentSchema } from '../../src/schemas/presentation.js';
import { db, uploads } from './db.js';
const missing = { message: 'Презентация не найдена' };
type Params = { Params: { id: string } };

export async function presentations(app: FastifyInstance) {

    app.addHook('onRequest', async (req, reply) => {
        try {
            await req.jwtVerify();
        } catch {
            return reply.code(401).send({ message: 'Войдите заново' });
        }
    });

    app.get('/presentations', async (req) =>
        db
            .prepare('SELECT data FROM presentations WHERE owner=? ORDER BY changed DESC')
            .all(req.user.id)
            .map((row) => JSON.parse(String(row.data))),
    );

    app.get<Params>('/presentations/:id', async (req, reply) => {
        const row = db
            .prepare('SELECT data FROM presentations WHERE id=? AND owner=?')
            .get(req.params.id, req.user.id);
        return row ? JSON.parse(String(row.data)) : reply.code(404).send(missing);
    });

    app.post('/presentations', async (req, reply) => {
        const input = DocumentSchema.safeParse(req.body);
        if (!input.success) return reply.code(400).send({ message: 'Некорректная презентация' });
        const data = input.data;
        data.presentation.id = randomUUID();
        db.prepare('INSERT INTO presentations VALUES(?,?,?,?)').run(
            data.presentation.id,
            req.user.id,
            JSON.stringify(data),
            Date.now(),
        );
        return reply.code(201).send(data);
    });

    app.put<Params>('/presentations/:id', async (req, reply) => {
        const input = DocumentSchema.safeParse(req.body);
        if (!input.success || input.data.presentation.id !== req.params.id)
            return reply.code(400).send({ message: 'Проверьте данные презентации' });
        const row = db
            .prepare('UPDATE presentations SET data=?,changed=? WHERE id=? AND owner=?')
            .run(JSON.stringify(input.data), Date.now(), req.params.id, req.user.id);
        return row.changes ? input.data : reply.code(404).send(missing);
    });

    app.delete<Params>('/presentations/:id', async (req, reply) => {
        const row = db
            .prepare('DELETE FROM presentations WHERE id=? AND owner=?')
            .run(req.params.id, req.user.id);
        return row.changes ? { id: req.params.id } : reply.code(404).send(missing);
    });

    app.post('/upload', async (req, reply) => {
        const file = await req.file();
        if (!file) return reply.code(400).send({ message: 'Выберите файл' });
        const bytes = await file.toBuffer();
        const header = bytes.subarray(0, 12).toString('hex');
        let ext = '';
        if (header.startsWith('89504e470d0a1a0a')) ext = 'png';
        if (header.startsWith('ffd8ff')) ext = 'jpg';
        if (header.startsWith('47494638')) ext = 'gif';
        if (header.startsWith('52494646') && header.endsWith('57454250')) ext = 'webp';
        if (!ext) return reply.code(400).send({ message: 'Выберите PNG, JPEG, GIF или WebP' });
        const name = randomUUID() + '.' + ext;
        await writeFile(join(uploads, name), bytes);
        return { url: '/uploads/' + name };
    });
}
