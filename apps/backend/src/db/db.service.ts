import { Injectable } from '@nestjs/common';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Database } from '../types';

const DB_PATH = join(process.cwd(), 'data', 'db.json');
const MOCK_PATH = join(process.cwd(), 'data', 'mock_data.json');

@Injectable()
export class DbService {
    constructor() {
        if (!existsSync(DB_PATH)) {
            copyFileSync(MOCK_PATH, DB_PATH);
        }
    }

    getAll<K extends keyof Database>(key: K): Database[K] {
        return this.readDb()[key];
    }

    saveAll<K extends keyof Database>(key: K, items: Database[K]): void {
        const db = this.readDb();
        db[key] = items;
        writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
    }

    private readDb(): Database {
        return JSON.parse(readFileSync(DB_PATH, 'utf-8')) as Database;
    }
}