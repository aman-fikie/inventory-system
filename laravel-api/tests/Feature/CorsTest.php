<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorsTest extends TestCase
{
    public function test_login_preflight_allows_the_frontend_origin(): void
    {
        $response = $this->options('/api/login', [], [
            'Origin' => 'http://localhost:5174',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'content-type,authorization',
        ]);

        $response->assertNoContent();
        $response->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5174');
        $response->assertHeader('Access-Control-Allow-Methods');
    }
}
