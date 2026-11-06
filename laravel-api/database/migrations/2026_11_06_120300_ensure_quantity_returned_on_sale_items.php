<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('sale_items') && ! Schema::hasColumn('sale_items', 'quantity_returned')) {
            Schema::table('sale_items', function (Blueprint $table) {
                $table->decimal('quantity_returned', 14, 3)->default(0)->after('quantity');
            });
        }
    }

    public function down(): void
    {
        // Intentionally retain the column: sale return history depends on it.
    }
};
