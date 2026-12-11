<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('nivells')->insert([
            ['numero_nivell' => 7, 'nom_joc' => 'GitarherOso'],
            ['numero_nivell' => 8, 'nom_joc' => 'GitarherOso'],
            ['numero_nivell' => 9, 'nom_joc' => 'GitarherOso'],
        ]);
    }

    public function down(): void
    {
        $hasMetrics = DB::table('metricas')
            ->where('nom_joc', 'GitarherOso')
            ->whereIn('numero_nivell', [7, 8, 9])
            ->exists();

        if ($hasMetrics) {
            throw new RuntimeException('Cannot remove GuitarherOso levels 7-9 while metrics reference them.');
        }

        DB::table('nivells')
            ->where('nom_joc', 'GitarherOso')
            ->whereIn('numero_nivell', [7, 8, 9])
            ->delete();
    }
};
