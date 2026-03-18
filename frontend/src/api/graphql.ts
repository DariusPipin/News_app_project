export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export const GET_ALL_NEWS_QUERY = `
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

export type NewsArticle = {
  id: string;
  title: string;
  image: string | null;
  publish_date: string;
  url: string;
  text: string;
  summary: string;
};

export interface NewsBlockData {
  simplified: NewsArticle[];
}

export interface GraphQLError {
  message?: string;
}

export async function fetchGraphQL<T = NewsBlockData>(
  query: string,
  variables?: Record<string, unknown>
): Promise<{ data?: T; errors?: GraphQLError[] }> {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  return response.json();
}
