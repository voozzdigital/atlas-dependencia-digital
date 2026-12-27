"""Processa os dados brutos baixados por baixar_dados.sh e grava os arquivos que o site carrega.

Uso: python3 -I scripts/processar.py <pasta_dados_brutos> <pasta_site/data>

Saída (em <pasta_site/data>):
  meta.json                   data de geração, regiões, setores, catálogo de indicadores
  batis/<ISO3>.json           comércio de serviços de cada país da ALC (e LAC = agregado), por parceiro, 2005-2025
  batis_mundo.json            matriz região x região das exportações (anos selecionados)
  batis_comparacao.json       exportações e importações com o mundo de países de referência
  wdi/<codigo>.json           indicadores do Banco Mundial
  comtrade.json               origem das importações de chips, equipamentos e aparelhos
  cabos.json                  cabos submarinos internacionais com pouso na ALC
"""
import csv, json, sys, glob, os, collections, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from regioes import REGIONS, LAC, region_of
from indicadores import WDI

RAW, OUT = sys.argv[1], sys.argv[2]
for d in ('', 'batis', 'wdi'):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)
ALL = set(sum(REGIONS.values(), []))

SETORES = {
    'S': 'Todos os serviços',
    'DDS': 'Serviços entregáveis digitalmente',
    'SI': 'Telecomunicações, informática e informação',
    'SI1': 'Telecomunicações',
    'SI2': 'Informática (software, nuvem, processamento de dados)',
    'SI3': 'Informação (agências de notícias, bases de dados)',
    'SH': 'Propriedade intelectual (royalties e licenças)',
    'SJ': 'Outros serviços empresariais (P&D, consultoria, publicidade)',
    'SF': 'Seguros e previdência',
    'SG': 'Serviços financeiros',
    'SK1': 'Audiovisual',
}
DDS = ['SF', 'SG', 'SH', 'SI', 'SJ', 'SK1']
TOP = 15


def save(name, obj):
    p = os.path.join(OUT, name)
    with open(p, 'w', encoding='utf8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    return os.path.getsize(p)


def rnd(v):
    return round(v, 2) if abs(v) < 100 else round(v, 1)


# ---------- 1. BaTIS: ALC com todos os parceiros, ano a ano ----------
# valores em milhões de US$ correntes; fluxos X (exportação) e M (importação)
data = collections.defaultdict(float)   # (rep, partner, flow, setor, ano) -> valor
anos = []
for f in sorted(glob.glob(os.path.join(RAW, 'batis', 'lac_*.csv'))):
    for r in csv.DictReader(open(f, encoding='utf8')):
        if not r['OBS_VALUE']:
            continue
        a, b, fl, s, y = r['REF_AREA'], r['COUNTERPART_AREA'], r['TRADE_FLOW'], r['SERVICE'], r['TIME_PERIOD']
        if b != 'W' and b not in ALL:
            continue
        v = float(r['OBS_VALUE'])
        keys = [s] + (['DDS'] if s in DDS else [])
        for k in keys:
            data[(a, b, fl, k, y)] += v
            data[('LAC', b, fl, k, y)] += v   # agregado: soma dos países da ALC
    anos.append(os.path.basename(f)[4:8])
anos = sorted(set(anos))

idx = collections.defaultdict(dict)  # (rep, fl, s, y) -> {partner: v}
for (a, b, fl, s, y), v in data.items():
    idx[(a, fl, s, y)][b] = v

total_size = 0
for rep in LAC + ['LAC']:
    out = {}
    for fl in ('X', 'M'):
        for s in SETORES:
            for y in anos:
                parts = idx.get((rep, fl, s, y))
                if not parts:
                    continue
                world = parts.get('W')
                countries = {b: v for b, v in parts.items() if b != 'W'}
                byreg = collections.defaultdict(float)
                for b, v in countries.items():
                    byreg[region_of(b)] += v
                tot = world if world is not None else sum(countries.values())
                top = sorted(countries.items(), key=lambda kv: -kv[1])[:TOP]
                out.setdefault(fl, {}).setdefault(s, {})[y] = {
                    't': rnd(tot),
                    'r': {k: rnd(v) for k, v in byreg.items() if v},
                    'alc': rnd(sum(v for b, v in countries.items() if b in LAC)),
                    'p': [[b, rnd(v)] for b, v in top if v > 0],
                }
    if out:
        total_size += save(f'batis/{rep}.json', out)
print('batis/*.json', total_size // 1024, 'KB')

# ---------- 2. Matriz mundial região x região ----------
mundo = {}
for f in sorted(glob.glob(os.path.join(RAW, 'batis', 'mundo_*.csv'))):
    y = os.path.basename(f)[6:10]
    agg = collections.defaultdict(float)
    for r in csv.DictReader(open(f, encoding='utf8')):
        a, b, s = r['REF_AREA'], r['COUNTERPART_AREA'], r['SERVICE']
        if a not in ALL or b not in ALL or not r['OBS_VALUE']:
            continue
        v = float(r['OBS_VALUE'])
        ra, rb = region_of(a), region_of(b)
        if s in DDS: agg[(ra, rb, 'DDS')] += v
        if s in ('S', 'SI', 'SH'): agg[(ra, rb, s)] += v
    mundo[y] = {m: {ra: {rb: rnd(agg[(ra, rb, m)]) for rb in REGIONS} for ra in REGIONS} for m in ('S', 'DDS', 'SI', 'SH')}
print('batis_mundo.json', save('batis_mundo.json', mundo) // 1024, 'KB')

# ---------- 3. Séries de países de referência com o mundo ----------
REF = ['USA', 'CAN', 'CHN', 'IND', 'IRL', 'DEU', 'GBR', 'FRA', 'ESP', 'PRT', 'KOR', 'JPN', 'ISR', 'SGP', 'PHL', 'ZAF', 'NGA', 'EGY', 'TUR', 'POL', 'RUS', 'W']
comp = {}
for r in csv.DictReader(open(os.path.join(RAW, 'batis', 'serie_mundo.csv'), encoding='utf8')):
    a = r['REF_AREA']
    if a not in REF or not r['OBS_VALUE']:
        continue
    fl, s, y, v = r['TRADE_FLOW'], r['SERVICE'], r['TIME_PERIOD'], float(r['OBS_VALUE'])
    comp.setdefault(a, {}).setdefault(fl, {}).setdefault(s, {})[y] = rnd(v)
    if s in DDS:
        d = comp[a][fl].setdefault('DDS', {})
        d[y] = rnd(d.get(y, 0) + v)
print('batis_comparacao.json', save('batis_comparacao.json', comp) // 1024, 'KB')

# ---------- 4. Banco Mundial ----------
paises_wb = json.load(open(os.path.join(RAW, 'wb', '_paises.json'), encoding='utf8'))[1]
iso2 = {c['id']: c['iso2Code'] for c in paises_wb if c['region']['value'] != 'Aggregates'}
iso2.update({'TWN': 'TW', 'XKV': 'XK', 'AIA': 'AI', 'MSR': 'MS', 'COK': 'CK'})
AGG = {'LCN': 'América Latina e Caribe', 'WLD': 'Mundo', 'HIC': 'Renda alta', 'LMY': 'Renda baixa e média',
       'EUU': 'União Europeia', 'EAS': 'Leste Asiático e Pacífico', 'NAC': 'América do Norte', 'SSF': 'África Subsaariana',
       'MEA': 'Oriente Médio e Norte da África', 'SAS': 'Sul da Ásia', 'OED': 'OCDE'}
WKEEP = set(LAC) | set(REF) | set(AGG)
size = 0
for code in WDI:
    p = os.path.join(RAW, 'wb', code + '.json')
    if not os.path.exists(p):
        print('faltando', code); continue
    js = json.load(open(p, encoding='utf8'))
    if len(js) < 2 or not js[1]:
        print('vazio', code); continue
    out = {}
    for r in js[1]:
        c = r['countryiso3code']
        if c in WKEEP and r['value'] is not None:
            v = r['value']
            out.setdefault(c, {})[r['date']] = round(v, 4) if abs(v) < 1e6 else round(v)
    out = {c: dict(sorted(d.items())) for c, d in out.items()}
    size += save(f'wdi/{code}.json', out)
print('wdi/*.json', size // 1024, 'KB')

# ---------- 5. UN Comtrade ----------
PROD = {'8542': 'Circuitos integrados (chips)', '8541': 'Semicondutores discretos, LEDs e células solares',
        '8486': 'Máquinas para fabricar semicondutores', '8471': 'Computadores e servidores',
        '8473': 'Partes e peças de computadores', '8517': 'Telefones e equipamentos de rede'}
ct = {}
for f in glob.glob(os.path.join(RAW, 'comtrade', '*.json')):
    try:
        rows = json.load(open(f, encoding='utf8')).get('data') or []
    except Exception:
        continue
    rows = [x for x in rows if x['customsCode'] == 'C00' and x['motCode'] == 0 and x['partner2Code'] == 0]
    if not rows:
        continue
    rep, cmd, y = rows[0]['reporterISO'], rows[0]['cmdCode'], str(rows[0]['refYear'])
    world = next((x['primaryValue'] for x in rows if x['partnerCode'] == 0), None)
    parts = sorted([(x['partnerISO'], x['primaryValue']) for x in rows if x['partnerCode'] != 0], key=lambda t: -t[1])
    if world is None:
        world = sum(v for _, v in parts)
    ct.setdefault(rep, {}).setdefault(cmd, {})[y] = {'t': round(world), 'p': [[i, round(v)] for i, v in parts[:12]]}
print('comtrade.json', save('comtrade.json', ct) // 1024, 'KB')

# ---------- 6. Cabos submarinos ----------
LAC_NAMES = {'Brazil', 'Mexico', 'Argentina', 'Chile', 'Colombia', 'Peru', 'Ecuador', 'Uruguay', 'Venezuela', 'Panama', 'Costa Rica',
             'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Belize', 'Cuba', 'Dominican Republic', 'Haiti', 'Jamaica', 'Puerto Rico',
             'Trinidad and Tobago', 'Barbados', 'Bahamas', 'Guyana', 'Suriname', 'French Guiana', 'Paraguay', 'Bolivia', 'Curaçao', 'Aruba',
             'Grenada', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Dominica', 'Antigua and Barbuda', 'Saint Kitts and Nevis',
             'Cayman Islands', 'Turks and Caicos Islands', 'Virgin Islands (U.K.)', 'Virgin Islands (U.S.)', 'Martinique', 'Guadeloupe',
             'Sint Maarten', 'Saint Martin', 'Bonaire, Sint Eustatius and Saba', 'Anguilla', 'Montserrat', 'Saint Barthélemy'}
BIGTECH = ('Google', 'Meta', 'Amazon', 'Microsoft', 'Facebook')
# Proprietários com sede na América Latina e Caribe (lista conferida à mão; os demais contam como estrangeiros)
LATAM_OWN = ('America Movil', 'América Móvil', 'Claro', 'Telebras', 'RNP', 'Antel', 'ARSAT', 'Internexa', 'InterNexa', 'Telecom Argentina',
             'Entel', 'GTD', 'Silica Networks', 'Millicom', 'Tigo', 'ICE', 'Etecsa', 'Telconet', 'CNT', 'Copaco', 'Embratel', 'Oi', 'V.tal',
             'Algar', 'Telesur', 'Guyana Telephone', 'Digicel', 'Ufinet', 'UFINET', 'Hondutel', 'Government of Brazil', 'CANTV', 'Enitel',
             'RACSA', 'Alestra', 'SETAR', 'Antelecom', 'Altice Dominicana', 'Bahamas Telecommunications', 'Belize Telemedia',
             'United Telecommunication Services', 'Telepuerto San Isidro', 'Orbinet', 'Tricom')
cables = []
for f in glob.glob(os.path.join(RAW, 'cab', 'c_*.json')):
    try:
        d = json.load(open(f, encoding='utf8'))
    except Exception:
        continue
    pts = d.get('landing_points') or []
    lac = sorted({p['country'] for p in pts if p.get('country') in LAC_NAMES})
    if not lac:
        continue
    outros = sorted({p['country'] for p in pts if p.get('country') and p['country'] not in LAC_NAMES})
    if len(lac) == 1 and not outros:
        continue  # cabo doméstico ou fluvial
    owners = [o.strip() for o in (d.get('owners') or '').split(',') if o.strip()]
    bt = sorted({b if b != 'Facebook' else 'Meta' for o in owners for b in BIGTECH if o.startswith(b)})
    la = [o for o in owners if any(o.startswith(x) for x in LATAM_OWN)]
    tipo = 'bigtech' if bt else ('latam' if la and len(la) == len(owners) else ('misto' if la else 'estrangeiro'))
    cables.append({'nome': d['name'], 'ano': d.get('rfs_year'), 'planejado': bool(d.get('is_planned')), 'km': d.get('length'),
                   'paises': lac, 'fora': outros, 'donos': owners, 'bigtech': bt, 'tipo': tipo})
cables.sort(key=lambda c: (c['ano'] or 9999, c['nome']))
print('cabos.json', save('cabos.json', cables) // 1024, 'KB')

# ---------- 7. Metadados ----------
meta = {
    'gerado_em': datetime.date.today().isoformat(),
    'anos_batis': anos,
    'anos_mundo': sorted(mundo),
    'regioes': REGIONS,
    'alc': LAC,
    'setores': SETORES,
    'produtos': PROD,
    'wdi': {k: {'tema': t, 'nome': n, 'unidade': u} for k, (t, n, u) in WDI.items()},
    'agregados': AGG,
    'iso2': iso2,
    'paises_batis': sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(OUT, 'batis', '*.json'))),
    'referencia': REF,
}
print('meta.json', save('meta.json', meta) // 1024, 'KB')
