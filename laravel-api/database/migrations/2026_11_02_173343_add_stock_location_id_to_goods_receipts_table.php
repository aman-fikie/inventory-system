<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The goods_receipts table may not exist yet if it was created
        // by the 2026_11_03 migration (which runs after this one).
        // The 2026_11_03 migration already includes stock_location_id,
        // so we only add the column if the table exists without it.
        if (! Schema::hasTable('goods_receipts')) {
            return;
        }

        if (Schema::hasColumn('goods_receipts', 'stock_location_id')) {
            return;
        }

        Schema::table('goods_receipts', function (Blueprint $table) {
            $table->foreignId('stock_location_id')
                ->nullable()
                ->after('store_id')
                ->constrained('stock_locations')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('goods_receipts')) {
            return;
        }

        if (! Schema::hasColumn('goods_receipts', 'stock_location_id')) {
            return;
        }

        Schema::table('goods_receipts', function (Blueprint $table) {
            $table->dropConstrainedForeignId('stock_location_id');
        });
    }
};
