<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The 2026_11_03 migration already creates these columns.
        // Only run if the table exists but the columns don't.
        if (! Schema::hasTable('goods_receipts')) {
            return;
        }

        Schema::table('goods_receipts', function (Blueprint $table) {
            if (! Schema::hasColumn('goods_receipts', 'status')) {
                $table->string('status', 20)->default('draft');
            }

            if (! Schema::hasColumn('goods_receipts', 'created_by')) {
                $table->foreignId('created_by')
                    ->nullable()
                    ->constrained('users')
                    ->nullOnDelete();
            }

            if (! Schema::hasColumn('goods_receipts', 'posted_by')) {
                $table->foreignId('posted_by')
                    ->nullable()
                    ->constrained('users')
                    ->nullOnDelete();
            }

            if (! Schema::hasColumn('goods_receipts', 'posted_at')) {
                $table->timestamp('posted_at')->nullable();
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('goods_receipts')) {
            return;
        }

        Schema::table('goods_receipts', function (Blueprint $table) {
            if (Schema::hasColumn('goods_receipts', 'created_by')) {
                $table->dropConstrainedForeignId('created_by');
            }
            if (Schema::hasColumn('goods_receipts', 'posted_by')) {
                $table->dropConstrainedForeignId('posted_by');
            }
            if (Schema::hasColumn('goods_receipts', 'status')) {
                $table->dropColumn('status');
            }
            if (Schema::hasColumn('goods_receipts', 'posted_at')) {
                $table->dropColumn('posted_at');
            }
        });
    }
};
