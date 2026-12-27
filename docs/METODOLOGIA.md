# Metodologia e fontes

O Atlas da Dependência Digital usa apenas bases públicas, baixadas pelas APIs oficiais por `scripts/baixar_dados.sh` e processadas por `scripts/processar.py`.

## Definições

- **Serviços entregáveis digitalmente**: soma das linhas BPM6 SF (seguros), SG (financeiros), SH (propriedade intelectual), SI (telecomunicações, informática e informação), SJ (outros serviços empresariais) e SK1 (audiovisual), seguindo a definição da OMC e da UNCTAD.
- **Valores equilibrados (BaTIS, ajuste B)**: conciliam o que o exportador e o importador declaram e estimam os pares sem dado.
- **Regiões**: classificação da OMC (`scripts/regioes.py`). A América do Norte inclui o México. O agregado “América Latina e Caribe (soma)” soma os países latino-americanos e caribenhos, México incluído.
- **Indicadores calculados**: royalties pagos para cada dólar recebido; saldo de royalties; patentes de residentes em % do total; royalties pagos em % do PIB.
- **Tipo de dono dos cabos**: “com Big Tech” (Google, Meta, Amazon ou Microsoft entre os donos), “só latino-americanos”, “consórcio” ou “outros estrangeiros”. Classificação feita pelo Atlas a partir dos nomes dos proprietários.

## Bases usadas no Atlas

| Fonte | O que entra no site | Acesso |
|---|---|---|
| OMC e OCDE, BaTIS | Exportações e importações bilaterais de 10 setores de serviços de cada país da América Latina e Caribe, 2005–2025; matriz entre regiões em anos selecionados | API SDMX sem chave |
| Banco Mundial, WDI | 24 indicadores de propriedade intelectual, serviços e bens de TIC, ciência e inovação, conectividade e contexto (lista em `scripts/indicadores.py`) | API sem chave (<https://api.worldbank.org/v2/>) |
| UN Comtrade | Origem das importações de chips (8542), semicondutores (8541), máquinas para semicondutores (8486), computadores (8471), peças (8473) e telefones e equipamentos de rede (8517), em 2019 e 2024, para dez países | API pública de prévia, sem chave |
| TeleGeography, Submarine Cable Map | Cabos internacionais com pouso na região, donos e ano | API pública (<https://www.submarinecablemap.com/api/v3/>) |

## Outras fontes sobre o tema

### Brasil
- **Cetic.br / NIC.br**: TIC Domicílios, TIC Empresas (uso de nuvem, software e IA), TIC Governo Eletrônico. Microdados abertos. <https://cetic.br/pt/pesquisas/>
- **Banco Central do Brasil**: balanço de pagamentos mensal (serviços de telecomunicação, computação e informação; royalties; aluguel de equipamentos). API SGS. <https://www.bcb.gov.br/estatisticas/estatisticassetorexterno>
- **IBGE**: PNAD Contínua TIC (acesso) e PINTEC (inovação e compra de tecnologia). <https://www.ibge.gov.br>
- **Comex Stat (MDIC)**: comércio de bens por NCM, por exemplo semicondutores e servidores. <https://comexstat.mdic.gov.br>
- **Anatel**: painéis de banda larga, telefonia e concentração de mercado. <https://informacoes.anatel.gov.br/paineis>
- **MCTI**: indicadores de CT&I. <https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/indicadores>
- **INPI**: patentes, programas de computador e contratos de transferência de tecnologia. <https://www.gov.br/inpi/pt-br/central-de-conteudo/estatisticas>

### América Latina
- **CEPAL: Observatório de Desenvolvimento Digital**. <https://desarrollodigital.cepal.org>
- **CEPALSTAT**. <https://statistics.cepal.org>
- **RICYT** (indicadores de C&T). <https://www.ricyt.org>
- **ILIA: Índice Latino-americano de IA** (CENIA). <https://indicelatam.cl>
- **LACNIC**: endereços IP e sistemas autônomos. <https://www.lacnic.net/estadisticas>

### Internacional
- **UNCTADstat**: serviços entregáveis digitalmente e bens de TIC. <https://unctadstat.unctad.org>
- **ITU DataHub**: telecomunicações e largura de banda internacional. <https://datahub.itu.int>
- **OMPI**: estatísticas de PI e Global Innovation Index. <https://www3.wipo.int/ipstats/>
- **UNESCO UIS**: P&D e pesquisadores. <https://uis.unesco.org>
- **PeeringDB**: pontos de troca de tráfego e data centers. <https://www.peeringdb.com>
- **Cloudflare Radar**: tráfego e provedores por país. <https://radar.cloudflare.com>
- **Stanford AI Index**. <https://hai.stanford.edu/ai-index>
- **Oxford Insights: Government AI Readiness Index**. <https://oxfordinsights.com/ai-readiness/>
- **Anthropic Economic Index**: uso de IA por país. <https://www.anthropic.com/economic-index>
- **Synergy Research Group**: participação de mercado em nuvem e data centers (pago). <https://www.srgresearch.com>
- **Data Center Map**: localização de data centers (consulta aberta, dados completos pagos). <https://www.datacentermap.com>

## Limitações

- O BaTIS é uma estimativa modelada. Em 2025 muitos valores são imputados, pois a OCDE os marca com o status “I”.
- A classificação dos donos de cabos (Big Tech, latino-americano, misto, estrangeiro) foi feita por nós a partir dos nomes dos proprietários, e é aproximada. Por exemplo, a Digicel conta como caribenha e a Telxius, da Telefónica, como estrangeira.
- O Comtrade usa “Ásia n.e.” (código S19) para Taiwan.
- O dado de P&D do Brasil no WDI vai até 2023, e o de pesquisadores, até 2014.
