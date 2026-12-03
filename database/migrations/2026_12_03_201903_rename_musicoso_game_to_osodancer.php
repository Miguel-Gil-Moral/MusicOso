<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('metricas', function (Blueprint $table) {
            $table->dropForeign(['numero_nivell', 'nom_joc']);
        });

        DB::table('metricas')
            ->where('nom_joc', 'MusicOso')
            ->update(['nom_joc' => 'OsoDancer']);

        DB::table('nivells')
            ->where('nom_joc', 'MusicOso')
            ->update(['nom_joc' => 'OsoDancer']);

        Schema::table('metricas', function (Blueprint $table) {
            $table->foreign(['numero_nivell', 'nom_joc'])
                ->references(['numero_nivell', 'nom_joc'])
                ->on('nivells');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('metricas', function (Blueprint $table) {
            $table->dropForeign(['numero_nivell', 'nom_joc']);
        });

        DB::table('metricas')
            ->where('nom_joc', 'OsoDancer')
            ->update(['nom_joc' => 'MusicOso']);

        DB::table('nivells')
            ->where('nom_joc', 'OsoDancer')
            ->update(['nom_joc' => 'MusicOso']);

        Schema::table('metricas', function (Blueprint $table) {
            $table->foreign(['numero_nivell', 'nom_joc'])
                ->references(['numero_nivell', 'nom_joc'])
                ->on('nivells');
        });
    }
};
