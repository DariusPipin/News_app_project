<?php
use GraphQL\Type\Definition\ObjectType;
use GraphQL\Type\Definition\Type;
use GraphQL\GraphQL;
use GraphQL\Type\Schema;

require_once __DIR__ . '/vendor/autoload.php';

// Only load .env if the file physically exists
if (file_exists(__DIR__ . '/.env')) {
    $dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
    $dotenv->load();
}

// Access your variable safely
$apiKey = $_ENV['WORLD_NEWS_API_KEY'] ?? getenv('WORLD_NEWS_API_KEY');

// Get the data from the external REST API
$options = [
    'http' => [
        'method' => "GET",
        'header' => "x-api-key: $apiKey\r\n"
    ]
];


$simplifiedType = new ObjectType([
    'name' => 'SimplifiedSingleNews',
    'fields' => [
        'id'           => Type::id(),
        'title'        => Type::string(),
        'text'         => Type::string(),
        'summary'      => Type::string(),
        'url'          => Type::string(),
        'image'        => Type::string(),
        'publish_date' => Type::string(),
    ]
]);

$onlyTextAndSummary = new ObjectType([
    'name' => 'ArticleText',
    'fields' => [
        'text' => Type::string(),
        'summary' => Type::string(),
    ]
]);


$options = [
    'http' => [
        'method' => "GET",
        'header' => "x-api-key: $apiKey\r\n"
    ]
];

$queryType = new ObjectType([
    'name' => 'Query',
    'fields' => [
    'news_by_id' => [
        'type' => $simplifiedType,
        'args' => [
            'id' => [
                'type' => Type::nonNull(Type::id()),
            ]
        ],
        'resolve' => function($rootValue, array $args) use ($options) {
            $context = stream_context_create($options);

            $json = file_get_contents('https://api.worldnewsapi.com/top-news?source-country=us&language=en', false, $context);
            $data = json_decode($json, true);

            if (!$data || !isset($data['top_news']) || !is_array($data['top_news'])) {
                return [];
            }

            foreach ($data['top_news'] as $cluster) {
                if (!isset($cluster['news']) || !is_array($cluster['news'])) {
                    continue;
                }
                
                foreach ($cluster['news'] as $article) {
                    if ($article['id'] == $args['id'] || (string)$article['id'] === (string)$args['id']) {
                        return [
                            'title'        => $article['title'] ?? '',
                            'text'         => $article['text'] ?? '',
                            'summary'      => $article['summary'] ?? '',
                            'url'          => $article['url'] ?? '',
                            'image'        => $article['image'] ?? '',
                            'publish_date' => $article['publish_date'] ?? '',
                        ];
                    }
                }
            }

            return null;
        }
    ],

    'simplified' => [
        'type' => Type::listOf($simplifiedType),
        'args' => [],
        'resolve' => function() use ($options) {
            $context = stream_context_create($options);

            $json = file_get_contents('https://api.worldnewsapi.com/top-news?source-country=us&language=en', false, $context);
            $data = json_decode($json, true);

            if (!$data || !isset($data['top_news']) || !is_array($data['top_news'])) {
                return [];
            }

            $finalData = [];

            foreach ($data['top_news'] as $cluster) {
                if (!isset($cluster['news']) || !is_array($cluster['news'])) {
                    continue;
                }
                
                foreach ($cluster['news'] as $article) {
                    if (!isset($article['id'])) {
                        continue;
                    }
                    
                    $allItemContainingVariable = [
                        'id'           => $article['id'],
                        'title'        => $article['title'] ?? '',
                        'text'         => $article['text'] ?? '',
                        'summary'      => $article['summary'] ?? '',
                        'url'          => $article['url'] ?? '',
                        'image'        => $article['image'] ?? '',
                        'publish_date' => $article['publish_date'] ?? '',
                    ];
                    $finalData[] = $allItemContainingVariable;
                }
            }

            return $finalData;
        }
    ]
    ],
]);

$schema = new Schema([
    'query' => $queryType
]);

// 2. THE ENDPOINT LOGIC
// This part reads the request from the client (React, Postman, etc.)
header('Content-Type: application/json');

try {
    // Grab the raw JSON from the request body
    $rawInput = file_get_contents('php://input');
    if (!$rawInput) {
        throw new Exception('No input provided. Send a POST request with a GraphQL query.');
    }
    
    $input = json_decode($rawInput, true);
    $query = $input['query'] ?? null;
    $variables = $input['variables'] ?? null;
    
    if (!$query) {
        throw new Exception('The "query" field is missing in your JSON payload.');
    }

    // Execute the query
    $result = GraphQL::executeQuery($schema, $query, null, null, $variables);
    $output = $result->toArray();
    
} catch (\Exception $e) {
    $output = ['errors' => [['message' => $e->getMessage()]]];
}

echo json_encode($output, JSON_PRETTY_PRINT);
?>