<?php

namespace App\Controller;

use App\GraphQL\NewsSchemaBuilder;
use GraphQL\GraphQL;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class GraphQLController
{
    public function __construct(
        private readonly NewsSchemaBuilder $schemaBuilder,
    ) {
    }

    #[Route(path: '/', name: 'graphql', methods: ['POST'])]
    public function __invoke(Request $request): JsonResponse
    {
        if (!$request->isMethod('POST')) {
            return new JsonResponse(
                ['errors' => [['message' => 'Method not allowed. Use POST.']]],
                Response::HTTP_METHOD_NOT_ALLOWED
            );
        }

        $rawInput = $request->getContent();
        if ($rawInput === '' || $rawInput === false) {
            return new JsonResponse(
                ['errors' => [['message' => 'No input provided. Send a POST request with a GraphQL query.']]],
                Response::HTTP_BAD_REQUEST
            );
        }

        $input = json_decode($rawInput, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            return new JsonResponse(
                ['errors' => [['message' => 'Invalid JSON in request body.']]],
                Response::HTTP_BAD_REQUEST
            );
        }

        $query = $input['query'] ?? null;
        if ($query === null || $query === '') {
            return new JsonResponse(
                ['errors' => [['message' => 'The "query" field is missing in your JSON payload.']]],
                Response::HTTP_BAD_REQUEST
            );
        }

        $variables = $input['variables'] ?? null;

        try {
            $schema = $this->schemaBuilder->build();
            $result = GraphQL::executeQuery($schema, $query, null, null, $variables);
            $output = $result->toArray();
        } catch (\Throwable $e) {
            $output = ['errors' => [['message' => $e->getMessage()]]];
        }

        $response = new JsonResponse($output, Response::HTTP_OK);
        $response->setEncodingOptions(JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        return $response;
    }
}
