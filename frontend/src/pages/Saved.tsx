import { useNavigate } from 'react-router-dom';
import { NewsBlock } from '../components/NewsBlock';
import { useNewsState } from '../context/NewsStateProvider';
import type { NewsArticle } from '../api/graphql';

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: 'rgb(222, 222, 222)' },
  headerRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 40,
    padding: '0 16px',
    marginBottom: 8,
  },
  backButton: { padding: 4, cursor: 'pointer', background: 'none', border: 'none', fontSize: 16, color: 'rgb(3, 74, 207)' },
  title: { fontSize: 20, fontWeight: 'bold' },
  placeholder: { width: 60 },
  empty: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 },
  emptyText: { fontSize: 16, color: 'gray' },
};

export function Saved() {
  const navigate = useNavigate();
  const { apiData, savedArticleIds } = useNewsState();
  const savedArticles: NewsArticle[] = (apiData?.simplified ?? []).filter((a) =>
    savedArticleIds.has(a.id)
  );

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <button type="button" style={styles.backButton} onClick={() => navigate(-1)}>
          ← Back
        </button>
        <span style={styles.title}>Saved</span>
        <div style={styles.placeholder} />
      </div>
      {savedArticles.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyText}>No saved articles.</p>
        </div>
      ) : (
        <main
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 24,
            padding: 24,
            paddingBottom: 48,
            maxWidth: 1400,
            margin: '0 auto',
          }}
        >
          {savedArticles.map((item) => (
            <NewsBlock
              key={item.id}
              title={item.title}
              uri={item.image}
              id={item.id}
              publish_date={item.publish_date}
              url={item.url}
            />
          ))}
        </main>
      )}
    </div>
  );
}
