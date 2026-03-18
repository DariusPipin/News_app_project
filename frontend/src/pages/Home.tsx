import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { NewsBlock } from '../components/NewsBlock';
import { useNewsState } from '../context/NewsStateProvider';
import type { NewsArticle } from '../api/graphql';

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
  gap: 24,
  padding: 24,
  paddingBottom: 48,
  maxWidth: 1400,
  margin: '0 auto',
};

export function Home() {
  const navigate = useNavigate();
  const { sortedArticles } = useNewsState();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'rgb(222, 222, 222)' }}>
      <Header onPressSaved={() => navigate('/saved')} />
      <main style={gridStyle}>
        {sortedArticles.map((item: NewsArticle) => (
          <div key={item.id}>
            <NewsBlock
              title={item.title}
              uri={item.image}
              id={item.id}
              publish_date={item.publish_date}
              url={item.url}
            />
          </div>
        ))}
      </main>
    </div>
  );
}
