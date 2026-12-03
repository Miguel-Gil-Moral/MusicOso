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
        $missingColumns = array_filter(
            ['temps_partida', 'pasos', 'estrellas'],
            fn (string $column): bool => ! Schema::hasColumn('metricas', $column)
        );

        if ($missingColumns === []) {
            return;
        }

        Schema::table('metricas', function (Blueprint $table) use ($missingColumns): void {
            foreach ($missingColumns as $column) {
                $table->integer($column)->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // These columns are part of the original metricas table definition.
    }
};
