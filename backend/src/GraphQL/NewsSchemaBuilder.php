<?php

namespace App\GraphQL;

use GraphQL\Type\Definition\ObjectType;
use GraphQL\Type\Definition\Type;
use GraphQL\Type\Schema;

/**
 * Builds the GraphQL schema for news queries (simplified list and news_by_id).
 * Fetches data from the World News API using the configured API key and URL.
 */
final class NewsSchemaBuilder
{
    private const NEWS_API_URL = 'https://api.worldnewsapi.com/top-news?source-country=us&language=en';

    public function __construct(
        private readonly string $apiKey,
        private readonly string $apiUrl = self::NEWS_API_URL,
    ) {
    }

    public function build(): Schema
    {
        $simplifiedType = new ObjectType([
            'name' => 'SimplifiedSingleNews',
            'fields' => [
                'id' => Type::id(),
                'title' => Type::string(),
                'text' => Type::string(),
                'summary' => Type::string(),
                'url' => Type::string(),
                'image' => Type::string(),
                'publish_date' => Type::string(),
            ],
        ]);

        $httpOptions = [
            'http' => [
                'method' => 'GET',
                'header' => "x-api-key: {$this->apiKey}\r\n",
                'timeout' => 15.0,
            ],
        ];

        $queryType = new ObjectType([
            'name' => 'Query',
            'fields' => [
                'news_by_id' => [
                    'type' => $simplifiedType,
                    'args' => [
                        'id' => ['type' => Type::nonNull(Type::id())],
                    ],
                    'resolve' => function ($rootValue, array $args) use ($httpOptions): ?array {
                        return $this->resolveNewsById($httpOptions, $args['id']);
                    },
                ],
                'simplified' => [
                    'type' => Type::listOf($simplifiedType),
                    'args' => [],
                    'resolve' => function () use ($httpOptions): array {
                        return $this->resolveSimplifiedList($httpOptions);
                    },
                ],
            ],
        ]);

        return new Schema(['query' => $queryType]);
    }

    private function fetchTopNews(array $httpOptions): array
    {
        try {
            $context = stream_context_create($httpOptions);
            $json = @file_get_contents($this->apiUrl, false, $context);
            if ($json === false) {
                throw new \RuntimeException(
                    'Failed to fetch news from external API (timeout or connection error).'
                );
            }
            $data = json_decode($json, true);
            if (!$data || !isset($data['top_news']) || !is_array($data['top_news'])) {
                return [];
            }
            return $data['top_news'];
        } catch (\Throwable $e) {
            if ($e instanceof \RuntimeException) {
                throw $e;
            }
            throw new \RuntimeException(
                'Failed to fetch news from external API (timeout or connection error).',
                0,
                $e
            );
        }
    }

    private function resolveNewsById(array $httpOptions, string $id): ?array
    {
        foreach ($this->fetchTopNews($httpOptions) as $cluster) {
            if (!isset($cluster['news']) || !is_array($cluster['news'])) {
                continue;
            }
            foreach ($cluster['news'] as $article) {
                if ($article['id'] == $id || (string) $article['id'] === (string) $id) {
                    return [
                        'id' => $article['id'],
                        'title' => $article['title'] ?? '',
                        'text' => $article['text'] ?? '',
                        'summary' => $article['summary'] ?? '',
                        'url' => $article['url'] ?? '',
                        'image' => $article['image'] ?? '',
                        'publish_date' => $article['publish_date'] ?? '',
                    ];
                }
            }
        }

        return null;
    }

    private function resolveSimplifiedList(array $httpOptions): array
    {
        $result = [];
        foreach ($this->fetchTopNews($httpOptions) as $cluster) {
            if (!isset($cluster['news']) || !is_array($cluster['news'])) {
                continue;
            }
            foreach ($cluster['news'] as $article) {
                if (!isset($article['id'])) {
                    continue;
                }
                $result[] = [
                    'id' => $article['id'],
                    'title' => $article['title'] ?? '',
                    'text' => $article['text'] ?? '',
                    'summary' => $article['summary'] ?? '',
                    'url' => $article['url'] ?? '',
                    'image' => $article['image'] ?? '',
                    'publish_date' => $article['publish_date'] ?? '',
                ];
            }
        }

        return $result;
    }
}
