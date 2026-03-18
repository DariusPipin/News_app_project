import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useNewsState } from '../context/NewsStateProvider';
import type { NewsArticle } from '../api/graphql';

const BUBBLE_BG = 'rgb(230, 232, 235)';

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: 'white' },
  header: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid rgb(220, 220, 220)',
  },
  backButton: { padding: 4, cursor: 'pointer', background: 'none', border: 'none', fontSize: 16, color: 'rgb(3, 74, 207)' },
  titleBlock: { flex: 1, textAlign: 'center' as const },
  title: { fontSize: 18, fontWeight: 600 },
  articleTitle: { fontSize: 12, color: 'gray', marginTop: 2 },
  placeholder: { width: 52 },
  scroll: { padding: 16, paddingBottom: 24 },
  empty: { color: 'gray', textAlign: 'center' as const, marginTop: 24 },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    backgroundColor: BUBBLE_BG,
    borderRadius: 18,
    padding: '10px 14px',
    marginBottom: 10,
  },
  bubbleText: { fontSize: 15 },
  inputRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    borderTop: '1px solid rgb(220, 220, 220)',
  },
  input: {
    flex: 1,
    border: '1px solid #ccc',
    borderRadius: 20,
    padding: '10px 14px',
    fontSize: 15,
  },
  postButton: {
    backgroundColor: 'rgb(3, 74, 207)',
    color: 'white',
    padding: '10px 18px',
    borderRadius: 20,
    border: 'none',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export function Comments() {
  const { id: articleId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { apiData, commentsByArticleId, addComment } = useNewsState();
  const [commentDraft, setCommentDraft] = useState('');

  const comments = articleId ? (commentsByArticleId[articleId] ?? []) : [];
  const articleTitle = useMemo(() => {
    if (!articleId || !apiData?.simplified) return undefined;
    const a = apiData.simplified.find((n: NewsArticle) => n.id === articleId);
    return a?.title;
  }, [articleId, apiData?.simplified]);

  const handlePost = useCallback(() => {
    const trimmed = commentDraft.trim();
    if (trimmed && articleId) {
      addComment(articleId, trimmed);
      setCommentDraft('');
    }
  }, [articleId, commentDraft, addComment]);

  if (!articleId) {
    navigate('/');
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button type="button" style={styles.backButton} onClick={() => navigate(-1)}>
          ← Back
        </button>
        <div style={styles.titleBlock}>
          <h2 style={styles.title}>Comments</h2>
          {articleTitle ? (
            <p style={styles.articleTitle} title={articleTitle}>
              {articleTitle.length > 50 ? `${articleTitle.slice(0, 50)}…` : articleTitle}
            </p>
          ) : null}
        </div>
        <div style={styles.placeholder} />
      </div>
      <div style={styles.scroll}>
        {comments.length === 0 ? (
          <p style={styles.empty}>No comments yet.</p>
        ) : (
          comments.map((c, i) => (
            <div key={i} style={styles.bubble}>
              <span style={styles.bubbleText}>{c}</span>
            </div>
          ))
        )}
      </div>
      <div style={styles.inputRow}>
        <input
          type="text"
          style={styles.input}
          placeholder="Add a comment..."
          value={commentDraft}
          onChange={(e) => setCommentDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handlePost()}
        />
        <button type="button" style={styles.postButton} onClick={handlePost}>
          Post
        </button>
      </div>
    </div>
  );
}
