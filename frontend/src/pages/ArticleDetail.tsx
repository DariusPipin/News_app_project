import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SummaryHeader } from '../components/SummaryHeader';
import { SummaryBlock } from '../components/SummaryBlock';
import { NewsBlock } from '../components/NewsBlock';
import { useNewsState } from '../context/NewsStateProvider';
import type { NewsArticle } from '../api/graphql';

const containerStyle: React.CSSProperties = { minHeight: '100vh', backgroundColor: 'rgb(222, 222, 222)' };

export function ArticleDetail() {
  const { id: articleId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { apiData, sortedArticles } = useNewsState();

  const info = useMemo(() => {
    if (!articleId || !apiData?.simplified) return undefined;
    return apiData.simplified.find((a) => a.id === articleId);
  }, [articleId, apiData?.simplified]);

  const articlesBelow = useMemo(() => {
    const i = sortedArticles.findIndex((a) => a.id === articleId);
    if (i === -1) return sortedArticles;
    return [...sortedArticles.slice(i + 1), ...sortedArticles.slice(0, i)];
  }, [sortedArticles, articleId]);

  if (!articleId) {
    navigate('/');
    return null;
  }

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 24,
    padding: 24,
    paddingBottom: 48,
    maxWidth: 1400,
    margin: '0 auto',
  };

  return (
    <div style={containerStyle}>
      <SummaryHeader onPressBack={() => navigate(-1)} onPressHome={() => navigate('/')} />
      <main style={{ maxWidth: 1400, margin: '0 auto', padding: 24, paddingBottom: 48 }}>
        <SummaryBlock
          id={info?.id ?? articleId}
          title={info?.title}
          image={info?.image}
          text={info?.text}
          url={info?.url}
          publish_date={info?.publish_date}
        />
        <div style={gridStyle}>
          {articlesBelow.map((item: NewsArticle) => (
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
        </div>
      </main>
    </div>
  );
}
