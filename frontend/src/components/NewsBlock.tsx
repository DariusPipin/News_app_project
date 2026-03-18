import { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRelativeTimeString } from '../utils/relativeTime';
import { useNewsState } from '../context/NewsStateProvider';

const ACTIVE_ICON_BG = 'rgb(200, 220, 245)';

export interface NewsBlockParams {
  title: string;
  uri: string | null;
  publish_date: string;
  id: string;
  url?: string | null;
}

const ICON_SIZE = 25;

const styles: Record<string, React.CSSProperties> = {
  news_block: { backgroundColor: 'white', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  image_block: { height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  text_block: { paddingLeft: '5%', paddingRight: '5%', paddingTop: '2%', paddingBottom: '4%' },
  text: { fontSize: 20, fontWeight: 'bold' },
  bottomRow: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconsRow: { display: 'flex', flexDirection: 'row', gap: 12, alignItems: 'center' },
  iconWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, borderRadius: 6, gap: 2, cursor: 'pointer', border: 'none', background: 'transparent', fontSize: 'inherit' },
  iconWrapLike: { minWidth: 44, width: 44 },
  iconWrapFixed: { minWidth: 36, width: 36 },
  iconImg: { width: ICON_SIZE, height: ICON_SIZE, display: 'block' },
  likeCountText: { fontSize: 11, color: 'gray', minWidth: 14, textAlign: 'center' as const },
  cardLink: { color: 'inherit', textDecoration: 'none', display: 'block' },
};

function NewsBlockComponent({ title, uri, publish_date, id, url }: NewsBlockParams) {
  const navigate = useNavigate();
  const { likedArticleIds, savedArticleIds, toggleLike, toggleSave } = useNewsState();
  const timeText = getRelativeTimeString(publish_date);
  const isLiked = likedArticleIds.has(id);
  const isSaved = savedArticleIds.has(id);
  const likeCount = isLiked ? 1 : 0;

  const handleShare = useCallback(() => {
    const message = title && url ? `${title}\n${url}` : url ?? title ?? '';
    if (navigator.share && url) {
      navigator.share({ title: title ?? 'Article', url, text: message }).catch(() => {});
    } else if (url) {
      navigator.clipboard?.writeText(url).catch(() => {});
    }
  }, [title, url]);

  return (
    <article style={styles.news_block}>
      <a
        href={`/article/${id}`}
        style={styles.cardLink}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/article/${id}`);
        }}
      >
        <div style={styles.image_block}>
          {uri ? <img src={uri} alt="" style={styles.image} /> : null}
        </div>
        <div style={styles.text_block}>
          <div style={{ paddingBottom: 16 }}>
            <h2 style={styles.text}>{title}</h2>
          </div>
          <div style={styles.bottomRow}>
            <span>{timeText}</span>
            <div style={styles.iconsRow}>
              <button
                type="button"
                style={styles.iconWrap}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/article/${id}/comments`);
                }}
                aria-label="Comments"
              >
                <img src="/assets/Comment.png" alt="" style={styles.iconImg} />
              </button>
              <button
                type="button"
                style={{
                  ...styles.iconWrap,
                  ...styles.iconWrapLike,
                  ...(isLiked ? { backgroundColor: ACTIVE_ICON_BG } : {}),
                }}
                onClick={(e) => {
                  e.preventDefault();
                  toggleLike(id);
                }}
                aria-label="Like"
              >
                <span style={styles.likeCountText}>{likeCount}</span>
                <img src="/assets/Like.png" alt="" style={styles.iconImg} />
              </button>
              <button type="button" style={styles.iconWrap} onClick={(e) => { e.preventDefault(); handleShare(); }} aria-label="Share">
                <img src="/assets/Share.png" alt="" style={styles.iconImg} />
              </button>
              <button
                type="button"
                style={{
                  ...styles.iconWrap,
                  ...styles.iconWrapFixed,
                  ...(isSaved ? { backgroundColor: ACTIVE_ICON_BG } : {}),
                }}
                onClick={(e) => {
                  e.preventDefault();
                  toggleSave(id);
                }}
                aria-label="Save"
              >
                <img src="/assets/Folder.png" alt="" style={styles.iconImg} />
              </button>
            </div>
          </div>
        </div>
      </a>
    </article>
  );
}

export const NewsBlock = memo(NewsBlockComponent);
