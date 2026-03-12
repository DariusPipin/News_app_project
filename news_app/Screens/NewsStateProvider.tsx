import {
    createContext,
    useState,
    useContext,
    useEffect,
    useRef,
    useCallback,
    ReactNode,
} from 'react';
const FETCH_INTERVAL_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 60 * 1000;
const SORT_DEBOUNCE_MS = 500;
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
    fetchError: string | null;
    sortedArticles: NewsArticle[];
    markScrollPastSeen: (ids: string[]) => void;
    markSeen: (id: string) => void;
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

/** Single O(n) numeric seed from list (no long string). */
function computeSeed(list: NewsArticle[]): number {
    let seed = list.length;
    for (const a of list) {
        seed = ((seed << 5) - seed + simpleHash(a.id)) | 0;
    }
    return Math.abs(seed) & 0x7fffffff;
}

/** Partition pre-shuffled list into unseen / scrollPast / opened. No shuffle. */
function partitionBySeen(
    shuffledList: NewsArticle[],
    scrollPastSeenIdsForSort: Set<string>,
    openedArticleIdsForSort: Set<string>
): NewsArticle[] {
    if (shuffledList.length === 0) return [];
    const unseen: NewsArticle[] = [];
    const scrollPastOnly: NewsArticle[] = [];
    const opened: NewsArticle[] = [];
    for (const article of shuffledList) {
        if (openedArticleIdsForSort.has(article.id)) opened.push(article);
        else if (scrollPastSeenIdsForSort.has(article.id)) scrollPastOnly.push(article);
        else unseen.push(article);
    }
    return [...unseen, ...scrollPastOnly, ...opened];
}

export const NewsStateProvider = ({ children }: { children: ReactNode }) => {
    const [apiData, setApiData] = useState<news_block>();
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [scrollPastSeenIds, setScrollPastSeenIds] = useState<Set<string>>(
        () => new Set()
    );
    const [openedArticleIds, setOpenedArticleIds] = useState<Set<string>>(
        () => new Set()
    );
    const [scrollPastSeenIdsForSort, setScrollPastSeenIdsForSort] = useState<
        Set<string>
    >(() => new Set());
    const [openedArticleIdsForSort, setOpenedArticleIdsForSort] = useState<
        Set<string>
    >(() => new Set());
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
    const shuffledListRef = useRef<NewsArticle[]>([]);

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
            setFetchError(null);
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

            if (!response.ok) {
                const message =
                    json?.errors?.[0]?.message ?? `Request failed (${response.status})`;
                setFetchError(message);
                return;
            }
            if (json?.errors?.length) {
                setFetchError(json.errors[0]?.message ?? 'GraphQL error');
                return;
            }
            if (
                json?.data &&
                typeof json.data === 'object' &&
                Array.isArray(json.data.simplified)
            ) {
                setApiData(json.data);
                lastFetchTimeRef.current = Date.now();
            } else {
                setFetchError('Invalid response format');
            }
        } catch (err) {
            clearTimeout(timeoutId);
            const message =
                err instanceof Error
                    ? err.name === 'AbortError'
                        ? 'Request timed out'
                        : err.message
                    : 'Failed to load news';
            setFetchError(message);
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
        const timeoutId = setTimeout(() => {
            setScrollPastSeenIdsForSort(new Set(scrollPastSeenIds));
            setOpenedArticleIdsForSort(new Set(openedArticleIds));
        }, SORT_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [scrollPastSeenIds, openedArticleIds]);

    useEffect(() => {
        const list = apiData?.simplified ?? [];
        if (list.length === 0) {
            shuffledListRef.current = [];
            setSortedArticles([]);
            return;
        }
        const shuffled = seededShuffle(list, computeSeed(list));
        shuffledListRef.current = shuffled;
        setSortedArticles(
            partitionBySeen(shuffled, scrollPastSeenIdsForSort, openedArticleIdsForSort)
        );
    }, [apiData?.simplified]);

    useEffect(() => {
        if (shuffledListRef.current.length === 0) return;
        setSortedArticles(
            partitionBySeen(
                shuffledListRef.current,
                scrollPastSeenIdsForSort,
                openedArticleIdsForSort
            )
        );
    }, [scrollPastSeenIdsForSort, openedArticleIdsForSort]);

    const markScrollPastSeen = useCallback((ids: string[]) => {
        if (ids.length === 0) return;
        setScrollPastSeenIds((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => next.add(id));
            return next;
        });
    }, []);

    const markSeen = useCallback((id: string) => {
        setOpenedArticleIds((prev) => new Set(prev).add(id));
    }, []);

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
        fetchError,
        sortedArticles,
        markScrollPastSeen,
        markSeen,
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
