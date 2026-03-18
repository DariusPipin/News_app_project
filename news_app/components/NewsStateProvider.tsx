import {
    createContext,
    useState,
    useContext,
    useEffect,
    useRef,
    useCallback,
    ReactNode,
} from 'react';
import { seededShuffle, computeSeed } from '../utils/shuffle';

const FETCH_INTERVAL_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 60 * 1000;
/** Backend GraphQL endpoint. Use 10.0.2.2 for Android emulator; localhost/127.0.0.1 for iOS or host. */
const API_BASE_URL = 'http://10.0.2.2:8000/';

export type NewsArticle = {
    id: string;
    title: string;
    image: string | null;
    publish_date: string;
    url: string;
    text: string;
    summary: string;
};

interface news_block {
    simplified: NewsArticle[];
}

interface NewsContextValue {
    apiData: news_block | undefined;
    sortedArticles: NewsArticle[];
    likedArticleIds: Set<string>;
    savedArticleIds: Set<string>;
    toggleLike: (id: string) => void;
    toggleSave: (id: string) => void;
    commentsByArticleId: Record<string, string[]>;
    addComment: (articleId: string, text: string) => void;
}

const NewsStateContext = createContext<NewsContextValue | undefined>(undefined);

export const NewsStateProvider = ({ children }: { children: ReactNode }) => {
    const [apiData, setApiData] = useState<news_block>();
    const [likedArticleIds, setLikedArticleIds] = useState<Set<string>>(
        () => new Set()
    );
    const [savedArticleIds, setSavedArticleIds] = useState<Set<string>>(
        () => new Set()
    );
    const [commentsByArticleId, setCommentsByArticleId] = useState<
        Record<string, string[]>
    >({});
    const [sortedArticles, setSortedArticles] = useState<NewsArticle[]>([]);
    const lastFetchTimeRef = useRef<number>(0);
    const fetchDataRef = useRef<() => Promise<void>>(() => Promise.resolve());

    const fetchData = useCallback(async () => {
        const now = Date.now();
        if (apiData && now - lastFetchTimeRef.current < FETCH_INTERVAL_MS) {
            return;
        }

        const myQuery = `
            query GetAllNews { 
                simplified {
                    text
                    summary
                    id
                    title
                    image
                    publish_date
                    url
                }
            }
        `;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: myQuery }),
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            const json = (await response.json()) as {
                data?: news_block | null;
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
        const intervalId = setInterval(
            () => fetchDataRef.current(),
            FETCH_INTERVAL_MS
        );
        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
        const list = apiData?.simplified ?? [];
        if (list.length === 0) {
            setSortedArticles([]);
            return;
        }
        const shuffled = seededShuffle(list, computeSeed(list, (a) => a.id));
        setSortedArticles(shuffled);
    }, [apiData?.simplified]);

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
        setCommentsByArticleId((prev) => ({
            ...prev,
            [articleId]: [...(prev[articleId] ?? []), text.trim()],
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
        <NewsStateContext.Provider value={value}>
            {children}
        </NewsStateContext.Provider>
    );
};

export const useNewsState = () => {
    const context = useContext(NewsStateContext);
    if (!context) {
        throw new Error('useNewsState must be used within a NewsStateProvider');
    }
    return context;
};
