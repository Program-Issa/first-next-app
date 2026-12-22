// import path from 'path';
import { DataSource } from 'typeorm';
import { User } from '@/entities/user';
import { Post } from '@/entities/post';

// const DB_PATH = path.join(process.cwd(),'database.sqlite');

const globalForTypeorm = global as unknown as {
    dataSource: DataSource | undefined;
};

export const AppDataSource = 
    globalForTypeorm.dataSource ??
    new DataSource({
        type: 'postgres',
        url: process.env.DATABASE_URL,
        // database: DB_PATH,
        synchronize: true,
        logging: false,
        entities: [User,Post],
        ssl: { rejectUnauthorized: false}
    })

if (process.env.NODE_ENV !== 'production') {
    globalForTypeorm.dataSource = AppDataSource;
}

export async function getDataSource(): Promise<DataSource> {
    if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
    }
    return AppDataSource;
}