import Fastify from 'fastify';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import files from '@fastify/static';
import helmet from '@fastify/helmet';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { uploads, secret } from './db.js';
import { auth } from './auth.js';
import { presentations } from './presentations.js';
const app = Fastify({ bodyLimit: 5 * 1024 * 1024 });
await app.register(helmet);
await app.register(jwt, { secret, sign: { expiresIn: '7d' } });
await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
await app.register(files, { root: uploads, prefix: '/uploads/', decorateReply: false });
await app.register(auth);
await app.register(presentations, { prefix: '/api' });
if (existsSync('dist/index.html')) {
    await app.register(files, { root: resolve('dist') });
    app.setNotFoundHandler((req, reply) => {
        if (req.method === 'GET' && req.headers.accept?.includes('text/html'))
            return reply.sendFile('index.html');
        return reply.code(404).send({ message: 'Не найдено' });
    });
}
console.log(await app.listen({ port: Number(process.env.PORT || 3000), host: '127.0.0.1' }));
