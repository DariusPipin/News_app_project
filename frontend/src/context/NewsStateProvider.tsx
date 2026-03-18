import {
  createContext,
  useState,
  useContext,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import { GET_ALL_NEWS_QUERY, API_BASE_URL, type NewsArticle, type NewsBlockData } from '../api/graphql';

const FETCH_INTERVAL_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 60 * 1000;
const STORAGE_KEY = 'news_app_state';

export interface NewsContextValue {
  apiData: NewsBlockData | undefined;
  sortedArticles: NewsArticle[];
  likedArticleIds: Set<string>;
  savedArticleIds: Set<string>;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  commentsByArticleId: Record<string, string[]>;
  addComment: (articleId: string, text: string) => void;
}

const NewsStateContext = createContext<NewsContextValue | undefined>(undefined);

function simpleHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function seededShuffle<T>(array: T[], seed: number): T[] {
  const result = [...array];
  let s = seed;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function computeSeed(list: NewsArticle[]): number {
  let seed = list.length;
  for (const a of list) {
    seed = ((seed << 5) - seed + simpleHash(a.id)) | 0;
  }
  return Math.abs(seed) & 0x7fffffff;
}

function loadPersistedState(): {
  liked: string[];
  saved: string[];
  comments: Record<string, string[]>;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { liked: [], saved: [], comments: {} };
    const parsed = JSON.parse(raw) as {
      liked?: string[];
      saved?: string[];
      comments?: Record<string, string[]>;
    };
    return {
      liked: Array.isArray(parsed.liked) ? parsed.liked : [],
      saved: Array.isArray(parsed.saved) ? parsed.saved : [],
      comments:
        parsed.comments && typeof parsed.comments === 'object' ? parsed.comments : {},
    };
  } catch {
    return { liked: [], saved: [], comments: {} };
  }
}

function persistState(
  liked: Set<string>,
  saved: Set<string>,
  comments: Record<string, string[]>
): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        liked: [...liked],
        saved: [...saved],
        comments,
      })
    );
  } catch {
    // ignore
  }
}

export function NewsStateProvider({ children }: { children: ReactNode }) {
  const persisted = loadPersistedState();
  const [apiData, setApiData] = useState<NewsBlockData>();
  const [likedArticleIds, setLikedArticleIds] = useState<Set<string>>(
    () => new Set(persisted.liked)
  );
  const [savedArticleIds, setSavedArticleIds] = useState<Set<string>>(
    () => new Set(persisted.saved)
  );
  const [commentsByArticleId, setCommentsByArticleId] = useState<Record<string, string[]>>(
    () => persisted.comments
  );
  const [sortedArticles, setSortedArticles] = useState<NewsArticle[]>([]);
  const lastFetchTimeRef = useRef<number>(0);
  const fetchDataRef = useRef<() => Promise<void>>(() => Promise.resolve());

  const fetchData = useCallback(async () => {
    const now = Date.now();
    if (apiData && now - lastFetchTimeRef.current < FETCH_INTERVAL_MS) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: GET_ALL_NEWS_QUERY }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const json = (await response.json()) as {
        data?: NewsBlockData | null;
        errors?: Array<{ message?: string }>;
      };
      if (!response.ok) throw new Error(json?.errors?.[0]?.message ?? `Request failed (${response.status})`);
      if (json?.errors?.length) throw new Error(json.errors[0]?.message ?? 'GraphQL error');
      if (!json?.data || typeof json.data !== 'object' || !Array.isArray(json.data.simplified)) {
        throw new Error('Invalid response format');
      }
      setApiData(json.data);
      lastFetchTimeRef.current = Date.now();
    } catch (err) {
      clearTimeout(timeoutId);
      const message =
        err instanceof Error
          ? err.name === 'AbortError'
            ? 'Request timed out'
            : err.message
          : 'Failed to load news';
      console.error(message);
    }
  }, [apiData]);

  fetchDataRef.current = fetchData;

  useEffect(() => {
    fetchDataRef.current();
    const intervalId = setInterval(() => fetchDataRef.current(), FETCH_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const list = apiData?.simplified ?? [];
    if (list.length === 0) {
      setSortedArticles([]);
      return;
    }
    const shuffled = seededShuffle(list, computeSeed(list));
    setSortedArticles(shuffled);
  }, [apiData?.simplified]);

  useEffect(() => {
    persistState(likedArticleIds, savedArticleIds, commentsByArticleId);
  }, [likedArticleIds, savedArticleIds, commentsByArticleId]);

  const toggleLike = useCallback((id: string) => {
    setLikedArticleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSave = useCallback((id: string) => {
    setSavedArticleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const addComment = useCallback((articleId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCommentsByArticleId((prev) => ({
      ...prev,
      [articleId]: [...(prev[articleId] ?? []), trimmed],
    }));
  }, []);

  const value: NewsContextValue = {
    apiData,
    sortedArticles,
    likedArticleIds,
    savedArticleIds,
    toggleLike,
    toggleSave,
    commentsByArticleId,
    addComment,
  };

  return (
    <NewsStateContext.Provider value={value}>{children}</NewsStateContext.Provider>
  );
}

export function useNewsState(): NewsContextValue {
  const context = useContext(NewsStateContext);
  if (!context) {
    throw new Error('useNewsState must be used within a NewsStateProvider');
  }
  return context;
}
