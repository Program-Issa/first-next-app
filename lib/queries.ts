import { Post } from '@/entities/post';
import { getDataSource } from './db';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { generateToken,verifyToken } from './jwt';
import { FindOptionsWhere } from 'typeorm';




export async function getPosts( options: {
    page?: number;
    limit?: number;
    isOwn?: boolean;
}) {
    const { page = 1, limit = 2,isOwn = false } = options;

    const ds = await getDataSource();
    const postRepo = ds.getRepository(Post);

    let where: FindOptionsWhere<Post> = { published: true };
    
    if(isOwn) {
        const cookieStore = await cookies();
        const token = cookieStore.get('token')?.value;
        const user = verifyToken(token);

        if(!user) {
            redirect('/auth/signin');
        }
        where = { userId: user.id };
    }

    const [posts,total] = await postRepo.findAndCount({
        where,
        relations: { user: true },
        order: {createdAt: 'DESC'},
        skip: (page - 1) * limit,
        take: limit,
    });

    return { posts,total,page,totalPages: Math.ceil(total / limit) };
}



export async function getPostById(id: number) {
    const ds = await getDataSource();
    const postRepo = ds.getRepository(Post);
    const post = await postRepo.findOne({
        where: { id },
        relations: {user: true},
    })

    if(!post) return null;

    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    const user = verifyToken(token);

    if (!user || user.id !== post.userId) {
        if (!post.published) return null;
    }

    return post;

}