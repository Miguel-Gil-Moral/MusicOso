<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $columnsToDrop = array_values(array_filter(
            ['created_at', 'updated_at'],
            fn (string $column): bool => Schema::hasColumn('metricas', $column)
        ));

        if ($columnsToDrop === []) {
            return;
        }

        Schema::table('metricas', function (Blueprint $table) use ($columnsToDrop): void {
            $table->dropColumn($columnsToDrop);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // The canonical metricas schema does not include these columns.
    }
};
