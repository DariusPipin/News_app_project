import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NewsStateProvider } from './context/NewsStateProvider';
import { Home } from './pages/Home';
import { ArticleDetail } from './pages/ArticleDetail';
import { Saved } from './pages/Saved';
import { Comments } from './pages/Comments';

export default function App() {
  return (
    <NewsStateProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/article/:id" element={<ArticleDetail />} />
          <Route path="/article/:id/comments" element={<Comments />} />
          <Route path="/saved" element={<Saved />} />
        </Routes>
      </BrowserRouter>
    </NewsStateProvider>
  );
}
