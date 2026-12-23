import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { FastifyInstance } from 'fastify';
import { Credentials } from '../../src/schemas/auth.js';
import { db } from './db.js';
declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: { id: number };
        user: { id: number };
    }
}
const derive = promisify(scrypt);

export async function auth(app: FastifyInstance) {

    app.post('/api/register', async (req, reply) => {
        const input = Credentials.safeParse(req.body);
        if (!input.success) return reply.code(400).send({ message: 'Проверьте почту и пароль' });
        const { email, password } = input.data;
        const salt = randomBytes(16).toString('hex');
        const hash = (await derive(password, salt, 64)) as Buffer;
        const row = db
            .prepare('INSERT OR IGNORE INTO users(email,salt,hash) VALUES(?,?,?)')
            .run(email, salt, hash.toString('hex'));
        if (!row.changes)
            return reply.code(409).send({ message: 'Такая почта уже зарегистрирована' });
        return { token: app.jwt.sign({ id: Number(row.lastInsertRowid) }) };
    });

    app.post('/api/login', async (req, reply) => {
        const input = Credentials.safeParse(req.body);
        if (!input.success) return reply.code(400).send({ message: 'Проверьте почту и пароль' });
        const { email, password } = input.data;
        const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
        const hash = (await derive(password, String(user?.salt), 64)) as Buffer;
        if (!user || !timingSafeEqual(hash, Buffer.from(String(user.hash), 'hex')))
            return reply.code(401).send({ message: 'Неверная почта или пароль' });
        return { token: app.jwt.sign({ id: Number(user.id) }) };
    });
}
