#Imports
import sys
import pandas as pd
from sqlalchemy import create_engine, text

#Def's

def llegir_dades(nom_joc):
    engine = create_engine('mssql+pyodbc://jocs_daw03:jocs_daw03@51.83.192.177:1433/jocs_daw03?driver=ODBC+Driver+17+for+SQL+Server')

    query = text("""
    SELECT m.*, s.id_usuari 
    FROM metricas m
    INNER JOIN Sesions s ON m.id_sesio = s.id
    WHERE m.nom_joc = :nom_joc;
    """)
    df = pd.read_sql(query, con=engine, params={"nom_joc": nom_joc})
    return df

def filtrar_valors_anormals(df):

    df = df.drop_duplicates()
    #Borra les columnes que només tenen valors nuls
    df = df.dropna(axis=1, how='all')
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

    recompte_jugadors = df['id_usuari'].nunique()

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



#Aqui comença el codi
#python app/scripts/Analisi_de_metriques.py

nom_joc = sys.argv[1]

df = llegir_dades(nom_joc)

df = filtrar_valors_anormals(df)

df, resum_metriques = enriquir_dades(df)