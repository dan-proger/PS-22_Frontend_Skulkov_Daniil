import type { RecordModel } from 'pocketbase';
import { DocumentSchema, type DocumentData } from '../schemas/presentation.js';
import { pb, userId } from './pocketbase.js';

const presentations = pb.collection('presentations');

function readDocument(record: RecordModel): DocumentData {
    const result = DocumentSchema.safeParse(record.data);
    if (!result.success) throw Error('Не удалось прочитать презентацию');
    const { presentation, activeSlideId } = result.data;
    return {
        presentation: { ...presentation, id: record.id },
        activeSlideId,
    };
}

export async function list() {
    const records = await presentations.getFullList({ sort: '-updated' });
    return records.map(readDocument);
}

export async function open(id: string) {
    const record = await presentations.getOne(id);
    return readDocument(record);
}

export async function write(data: DocumentData, create = false) {
    const result = DocumentSchema.safeParse(data);
    if (!result.success) throw Error('Проверьте название и данные слайдов');

    const { id, name } = data.presentation;
    const fields = { name, data: result.data };
    const record = create
        ? await presentations.create({ ...fields, user_id: userId() })
        : await presentations.update(id, fields);
    return readDocument(record);
}

export async function remove(id: string) {
    await presentations.delete(id);
    return id;
}
