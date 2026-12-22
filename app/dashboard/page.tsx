import Link from "next/link";
import "./page.css";
import { verifyToken } from '@/lib/jwt';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPosts } from '@/lib/queries';
import { deletePost } from '@/lib/actions';
import Pagination  from '@/components/Pagination';

interface Props {
  searchParams: Promise< { page?: string } >
}

export default async function DashboardPage( {searchParams}: Props ) {

  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const user = verifyToken(token!);
  if (!user) redirect('/auth/signin');

  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1');
  const { posts,totalPages } = await getPosts( { isOwn: true, page});

  return (
    <div className="page">
      <div className="dashboard-header">
        <h1 className="page-title">My Articles</h1>
        <Link href="/posts/new" className="new-post-button">
          ＋ 新規作成
        </Link>
      </div>

      
      {posts.length === 0 ? (
      <p className="empty">まだ記事がありません。最初の記事を書いてみましょう。</p>
     ) : (
      <div className="article-list">

          {posts.map((post) => (
            <div className="article-row" key={post.id}>
              <span className={`status-badge ${post.published ? 'status-published' : 'status-draft'}`}>
                <span className={`status-dot ${post.published ? 'status-dot-published' : 'status-dot-draft'}`} />
                {post.published ? '公開' : '下書き'}
              </span>
              <Link href={`/posts/${post.id}`} className="article-title">
                {post.title}
              </Link>
              <span className="article-date">{post.updatedAt.toLocaleDateString('ja-JP')}</span>
              <div className="article-actions">
                <Link href={`/posts/${post.id}/edit`} className="icon-button" title="編集">
                  ✎
                </Link>
                <form action={deletePost.bind(null,post.id)}>
                  <button type="submit" className="icon-button icon-button-danger" title="削除">
                    🗑
                  </button>
                </form>
              </div>
            </div>
          ))}

      </div>
      )}

      {totalPages > 1 && (
      <Pagination 
      currentPage={page}
      totalPages={totalPages}
      basePath={'/dashboard'}/>
      )}
    </div>
  );
}
