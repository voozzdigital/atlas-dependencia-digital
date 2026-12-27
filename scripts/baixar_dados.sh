#!/usr/bin/env bash
# Baixa os dados brutos das APIs abertas.
# Uso: bash scripts/baixar_dados.sh <pasta_destino>
# Depois: python3 -I scripts/processar.py <pasta_destino> site/data
set -euo pipefail
D="${1:?informe a pasta de destino}"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$D/batis" "$D/wb" "$D/comtrade" "$D/cab"
cd "$D"
LAC=$(python3 -I -c "import sys;sys.path.insert(0,'$HERE');from regioes import LAC;print('+'.join(LAC))")
B="https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_BATIS@DF_BATIS,1.0"
H="Accept: application/vnd.sdmx.data+csv; charset=utf-8"
SERV="S+SI+SI1+SI2+SI3+SH+SF+SG+SJ+SK1"
Y0=2005; Y1=${BATIS_ULTIMO_ANO:-2025}

echo "1/5 BaTIS: América Latina e Caribe com todos os parceiros, $Y0-$Y1"
for y in $(seq $Y0 $Y1); do
  curl -sf --retry 3 -m 900 -H "$H" -o "batis/lac_$y.csv" \
    "$B/$LAC..X+M.S.$SERV.A.USD_EXC.B?startPeriod=$y&endPeriod=$y&dimensionAtObservation=AllDimensions"
done

echo "2/5 BaTIS: matriz mundial de exportações (anos selecionados)"
for y in 2005 2010 2015 2019 2022 $Y1; do
  curl -sf --retry 3 -m 900 -H "$H" -o "batis/mundo_$y.csv" \
    "$B/..X.S.S+SI+SH+SF+SG+SJ+SK1.A.USD_EXC.B?startPeriod=$y&endPeriod=$y&dimensionAtObservation=AllDimensions"
done
curl -sf --retry 3 -m 900 -H "$H" -o batis/serie_mundo.csv \
  "$B/.W..S.$SERV.A.USD_EXC.B?startPeriod=$Y0&dimensionAtObservation=AllDimensions"

echo "3/5 Banco Mundial (WDI)"
for i in $(python3 -I -c "import sys,json;sys.path.insert(0,'$HERE');from indicadores import WDI;print(' '.join(WDI))"); do
  curl -sf --retry 3 -m 180 -o "wb/$i.json" "https://api.worldbank.org/v2/country/all/indicator/$i?format=json&per_page=20000&date=1995:2025"
done
curl -sf -m 60 -o wb/_paises.json "https://api.worldbank.org/v2/country?format=json&per_page=400"

echo "4/5 UN Comtrade (API pública de prévia, sem chave)"
for r in 76 484 32 152 170 604 218 858 188 591; do
  for c in 8542 8541 8486 8471 8473 8517; do
    for y in 2019 2024; do
      curl -sf --retry 2 -m 60 -o "comtrade/${r}_${c}_${y}.json" \
        "https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=$r&period=$y&cmdCode=$c&flowCode=M&includeDesc=true" || true
      sleep 2
    done
  done
done

echo "5/5 TeleGeography Submarine Cable Map"
curl -sf -m 60 -o cab/all.json "https://www.submarinecablemap.com/api/v3/cable/all.json"
python3 -I -c "import json;[print(c['id']) for c in json.load(open('cab/all.json'))]" | \
  xargs -P 8 -I{} curl -sf --retry 2 -m 30 -o "cab/c_{}.json" "https://www.submarinecablemap.com/api/v3/cable/{}.json"
echo "ok: $D"
