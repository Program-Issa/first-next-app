import PostCard from "@/components/PostCard";
import Pagination from "@/components/Pagination";
import "./page.css";
import { getPosts } from '@/lib/queries';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/jwt'; 

interface Props {
  searchParams: Promise<{ page?: string }>,
}

export default async function HomePage({ searchParams }: Props) {
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1');

  const { posts,totalPages } = await getPosts({ page });
  
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const user = verifyToken(token);

  return (
    <main>
      <section className="hero">
        <h1 className="hero-title">
          ようこそ！　{user ? (`${user.name}さん`) : ('')}
          <br />
         まずは今日の出来事を書いてみよう
        </h1>
        <p className="hero-subtitle">
          Next.jsで構築したモダンなブログです
        </p>
      </section>

      
      {posts.length === 0 ? (
      <p className="empty">まだ記事がありません</p>
      ) : (
      <div className="grid">
        {posts.map( (post) => (
          <PostCard key={post.id} post={post}/>
        ))}
        
      </div>
      )}

      {totalPages > 1 && (<Pagination currentPage={page} totalPages={totalPages} basePath={'/'}/>)}
      
    </main>
  );
}
