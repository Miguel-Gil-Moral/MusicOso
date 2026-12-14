#Imports
import sys
import pandas as pd
from sqlalchemy import create_engine, text
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import os
import json
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, precision_score, recall_score

#Def's

def llegir_dades(nom_joc):
    print("llgir_dades")
    engine = create_engine('mssql+pyodbc://jocs_daw03:jocs_daw03@51.83.192.177:1433/jocs_daw03?driver=ODBC+Driver+17+for+SQL+Server')

    query = text("""
    SELECT m.*, s.id_usuari, u.nom AS nom_usuari, s.temps_sesio, s.data_hora_inici AS inici_sessio
    FROM metricas m
    INNER JOIN sesions s ON m.id_sesio = s.id
    INNER JOIN usuaris u ON s.id_usuari = u.id
    WHERE m.nom_joc = :nom_joc;
    """)
    df = pd.read_sql(query, con=engine, params={"nom_joc": nom_joc})
    return df

def filtrar_valors_anormals(df):
    print("filtrar_valors_anormals")

    df = df.drop_duplicates()
    # omple els nulls com a 0
    df = df.fillna(0)

    columnes_a_netejar = ['precisio', 'temps_partida', 'pasos', 'vidas', 'estrellas', 'combo', 'intents']

    for nom_columna in columnes_a_netejar:
        if nom_columna in df.columns:  # Evita error si alguna d'aquestes columnes s'ha esborrat per ser tot NULL
            Q1 = df[nom_columna].quantile(0.10)
            Q3 = df[nom_columna].quantile(0.90)
            IQR = Q3 - Q1

            limit_inferior = Q1 - 1.5 * IQR
            limit_superior = Q3 + 1.5 * IQR

            df = df[(df[nom_columna] >= limit_inferior) & (df[nom_columna] <= limit_superior)]
    return df

def enriquir_dades(df):
    print("enriquir_dades")

    recompte_jugadors = df['id_usuari'].nunique()
    #transform('nunique') calcula el nombre de sessions úniques per cada usuari i ho assigna a una nova columna
    sessions_per_usuari = df.groupby('id_usuari')['id_sesio'].transform('nunique')
    df['returning_player'] = (sessions_per_usuari >= 2).astype(int)


    jugadors_unics = df.drop_duplicates(subset=['id_usuari'])
    ratio_retencio = jugadors_unics['returning_player'].mean() * 100
    ratio_abandonament = 100 - ratio_retencio

    #.first() agafa només el primer valor de cada grup i .mean() calcula la mitjana d'aquests valors
    mitjana_duracio_sessio = df.groupby('id_sesio')['temps_sesio'].first().mean()

    resum_metriques = {
        "recompte_jugadors": int(recompte_jugadors),
        "ratio_retencio": round(float(ratio_retencio), 2),
        "ratio_abandonament": round(float(ratio_abandonament), 2),
        "mitjana_duracio_sessio": round(float(mitjana_duracio_sessio), 2)
    }

    return df, resum_metriques

def generar_grafics(df, nom_joc):
    print("generar_grafics")

    carpeta_sortida = f"public/grafics/{nom_joc}"
    os.makedirs(carpeta_sortida, exist_ok=True)

    sessions_uniques = df.groupby('id_sesio')['temps_sesio'].first()
    plt.figure(figsize=(8, 4))
    plt.hist(sessions_uniques, bins=15, color='#4F46E5', edgecolor='black')
    plt.title(f'Distribució de la durada de sessió ({nom_joc})')
    plt.xlabel('Durada (segons)')
    plt.ylabel('Nombre de sessions')
    plt.tight_layout()
    plt.savefig(f"{carpeta_sortida}/1_distribucio_temps.png")
    plt.close()

    plt.figure(figsize=(8, 4))
    plt.scatter(df['intents'], df['precisio'], alpha=0.5, color='#10B981')
    plt.title('Relació entre Intents i Precisió')
    plt.xlabel('Nombre d\'intents')
    plt.ylabel('Precisió (%)')
    plt.tight_layout()
    plt.savefig(f"{carpeta_sortida}/2_correlacio_intents_precisio.png")
    plt.close()

    df['dia'] = pd.to_datetime(df['inici_sessio']).dt.date
    dau = df.groupby('dia')['id_usuari'].nunique()
    plt.figure(figsize=(8, 4))
    dau.plot(kind='line', marker='o', color='#F59E0B')
    plt.title('Jugadors actius per dia (DAU)')
    plt.xlabel('Data')
    plt.ylabel('Jugadors únics')
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig(f"{carpeta_sortida}/3_evolucio_dau.png")
    plt.close()

    abandonaments = df[(df['returning_player'] == 0) & (df['numero_nivell'] > 0)]
    nivell_abandonament = abandonaments.groupby('id_usuari')['numero_nivell'].max().value_counts().sort_index()
    
    plt.figure(figsize=(8, 4))
    nivell_abandonament.plot(kind='bar', color='#EF4444', edgecolor='black')
    plt.title('Nivell on abandonen els jugadors (Churn)')
    plt.xlabel('Número de nivell')
    plt.ylabel('Jugadors que no tornen')
    plt.tight_layout()
    plt.savefig(f"{carpeta_sortida}/4_punt_abandonament.png")
    plt.close()

def entrenar_model(df):
    print("entrenar_model")
    df['inici_sessio'] = pd.to_datetime(df['inici_sessio'])
    df_ordenat = df.sort_values('inici_sessio')
    
    primera_sessio_id = df_ordenat.drop_duplicates(subset=['id_usuari'], keep='first')['id_sesio']
    df_1a = df[df['id_sesio'].isin(primera_sessio_id)].copy()

    df_model = df_1a.groupby('id_usuari').agg(
        temps_sesio=('temps_sesio', 'first'),
        nivell_maxim=('numero_nivell', 'max'),
        precisio_mitjana=('precisio', 'mean'),
        temps_partida_total=('temps_partida', 'sum'),
        pasos_totals=('pasos', 'sum'),
        vidas_min=('vidas', 'min'),
        estrellas_totals=('estrellas', 'sum'),
        combo_max=('combo', 'max'),
        intents_totals=('intents', 'sum'),
        returning_player=('returning_player', 'first')
    ).reset_index()

    X = df_model.drop(columns=['id_usuari', 'returning_player'])
    y = df_model['returning_player']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)

    model = RandomForestClassifier(n_estimators=100, max_depth=4, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    # dict guarda com a diccionari, zip emparella clau-valor, round comverteix a float i arrodoneix a 3 decimals 
    #i model.feature_importances_ torna una llista de numeros inicant la importancia que tots junts sumen 1
    importancia = dict(zip(X.columns, [round(float(val), 3) for val in model.feature_importances_]))
    # imoprtancia.itemns mira les parelles, sorted les ordena key=lambda item: item[1] ordena per valor i reverse=True fa que sigui de major a menor
    importancia = dict(sorted(importancia.items(), key=lambda item: item[1], reverse=True))

    resultats_ml = {
        # Calcula el percentatge total d'encerts
        "accuracy": round(float(accuracy_score(y_test, y_pred)) * 100, 2),
        # Mesura la fiabilitat quan prediu un retorn
        "precision": round(float(precision_score(y_test, y_pred, zero_division=0)) * 100, 2),
        # Mesura la capacitat de detecció
        "recall": round(float(recall_score(y_test, y_pred, zero_division=0)) * 100, 2),
        # Genera una taula de 2x2 amb el recompte exacte d'encerts i errors
        "matriu_confusio": confusion_matrix(y_test, y_pred).tolist(),
        "factors_clau": importancia
    }

    return resultats_ml



#Aqui comença el codi
# python app/scripts/Analisi_de_metriques.py
# GitarherOso  !!!!!ATENCION, NO POSAR U!!!!!!
# OsoDancer
# GeOsometryDash

nom_joc = sys.argv[1]

df = llegir_dades(nom_joc)

df = filtrar_valors_anormals(df)

df, resum_metriques = enriquir_dades(df)

generar_grafics(df, nom_joc)

entrenament_model = entrenar_model(df)

sortida_final = {
    "joc": nom_joc,
    "metriques_globals": resum_metriques,
    "model_predictiu": entrenament_model,
    "grafics": [
        f"grafics/{nom_joc}/1_distribucio_temps.png",
        f"grafics/{nom_joc}/2_correlacio_intents_precisio.png",
        f"grafics/{nom_joc}/3_evolucio_dau.png",
        f"grafics/{nom_joc}/4_punt_abandonament.png"
    ]
}

print(json.dumps(sortida_final))
print(df)