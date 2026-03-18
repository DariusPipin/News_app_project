import { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRelativeTimeString } from '../utils/relativeTime';
import { useNewsState } from '../context/NewsStateProvider';

const ACTIVE_ICON_BG = 'rgb(200, 220, 245)';

export interface SummaryBlockProps {
  id: string;
  title?: string;
  image?: string | null;
  publish_date?: string;
  url?: string;
  text?: string;
}

const styles: Record<string, React.CSSProperties> = {
  container: { backgroundColor: 'white', marginBottom: 12 },
  headerContainer: { padding: '12px 16px' },
  title: { fontSize: 32, fontWeight: 'bold' },
  published_text: { color: 'gray' },
  imageContainer: { height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  textContent: { paddingTop: 16, paddingLeft: 12, paddingRight: 12 },
  text: { fontSize: 20 },
  gradient: { height: 150, width: '100%', background: 'linear-gradient(transparent, white)' },
  buttonContainer: { width: '100%', display: 'flex', justifyContent: 'center', marginTop: 8, marginBottom: 16 },
  readButton: { padding: '10px 24px', backgroundColor: 'rgb(3, 74, 207)', color: 'white', border: 'none', borderRadius: 12, fontSize: 24, fontWeight: 500, cursor: 'pointer' },
  actionButtons: { display: 'flex', flexDirection: 'row', gap: 28, justifyContent: 'center', flexWrap: 'wrap' },
  iconWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, borderRadius: 6, gap: 4, cursor: 'pointer', border: 'none', background: 'transparent', fontSize: 'inherit' },
  iconWrapFixed: { minWidth: 36, width: 36 },
  iconWrapLike: { minWidth: 44, width: 44 },
  iconImg: { width: 30, height: 30, display: 'block' },
  likeCountText: { fontSize: 11, color: 'gray', minWidth: 14, textAlign: 'center' as const },
  comments_text: { fontSize: 20, color: 'rgb(141, 141, 141)' },
  comment_button: { backgroundColor: 'rgb(231, 231, 231)', borderRadius: 20, padding: '8px 54px', border: 'none', cursor: 'pointer', fontSize: 'inherit' },
};

function SummaryBlockComponent({ id, title, image, publish_date, url, text }: SummaryBlockProps) {
  const navigate = useNavigate();
  const { likedArticleIds, savedArticleIds, toggleLike, toggleSave } = useNewsState();
  const relativeTime = publish_date ? getRelativeTimeString(publish_date) : '';

  const goToArticle = useCallback(() => {
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  }, [url]);

  const handleShare = useCallback(() => {
    const message = title && url ? `${title}\n${url}` : url ?? title ?? '';
    if (navigator.share && url) {
      navigator.share({ title: title ?? 'Article', url, text: message }).catch(() => {});
    } else if (url) {
      navigator.clipboard?.writeText(url).catch(() => {});
    }
  }, [title, url]);

  const isLiked = likedArticleIds.has(id);
  const isSaved = savedArticleIds.has(id);
  const likeCount = isLiked ? 1 : 0;

  return (
    <div style={styles.container}>
      <div style={styles.headerContainer}>
        <h1 style={styles.title}>{title}</h1>
        <p style={styles.published_text}>Published {relativeTime || '—'}</p>
      </div>
      <div style={styles.imageContainer}>
        {image ? <img src={image} alt="" style={styles.image} /> : null}
      </div>
      <div>
        <div style={styles.textContent}>
          <p style={styles.text}>{text ? (text.length > 400 ? `${text.slice(0, 400)}…` : text) : ''}</p>
        </div>
        <div style={styles.gradient} />
      </div>
      <div>
        <div style={styles.buttonContainer}>
          <button type="button" style={styles.readButton} onClick={goToArticle}>
            Read Full Story
          </button>
        </div>
        <div style={styles.actionButtons}>
          <button
            type="button"
            style={styles.comment_button}
            onClick={() => navigate(`/article/${id}/comments`)}
          >
            <span style={styles.comments_text}>Comments</span>
          </button>
          <button
            type="button"
            style={{
              ...styles.iconWrap,
              ...styles.iconWrapLike,
              ...(isLiked ? { backgroundColor: ACTIVE_ICON_BG } : {}),
            }}
            onClick={() => toggleLike(id)}
          >
            <span style={styles.likeCountText}>{likeCount}</span>
            <img src="/assets/Like.png" alt="" style={styles.iconImg} />
          </button>
          <button type="button" style={styles.iconWrap} onClick={handleShare}>
            <img src="/assets/Share.png" alt="" style={styles.iconImg} />
          </button>
          <button
            type="button"
            style={{
              ...styles.iconWrap,
              ...styles.iconWrapFixed,
              ...(isSaved ? { backgroundColor: ACTIVE_ICON_BG } : {}),
            }}
            onClick={() => toggleSave(id)}
          >
            <img src="/assets/Folder.png" alt="" style={styles.iconImg} />
          </button>
        </div>
      </div>
    </div>
  );
}

export const SummaryBlock = memo(SummaryBlockComponent);
