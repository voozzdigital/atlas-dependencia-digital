# Atlas da Dependência Digital

Ferramenta aberta para analisar com dados a dependência digital e tecnológica do Brasil e da América Latina. Foi feita para curiosos, jornalistas e pesquisadores.

O site reúne quatro bases públicas:

| Aba | Base | O que mostra |
|---|---|---|
| Comércio de serviços | OMC e OCDE, BaTIS | Exportações e importações de serviços digitais, software, telecom, royalties etc., por país, parceiro e ano (2005–2025) |
| Indicadores | Banco Mundial, WDI | 24 séries (PI, bens de TIC, P&D, patentes, conectividade) e 4 indicadores calculados |
| Chips e equipamentos | UN Comtrade | Origem das importações de chips, computadores, celulares e máquinas para semicondutores (2019 e 2024) |
| Cabos submarinos | TeleGeography | Cabos internacionais da região, ano e donos |

Todas as visões exportam CSV, e o endereço de cada uma (`#comercio?pais=BRA&setor=SI2…`) guarda os filtros, o que permite citar ou compartilhar uma consulta exata.

## Estrutura

```
site/                 o site estático publicado (HTML, CSS e JS, sem build nem dependências)
  index.html
  css/estilo.css
  js/                 base.js (funções comuns e gráficos), uma visão por arquivo, main.js (rotas)
  data/               dados processados (JSON) que o site carrega
scripts/
  baixar_dados.sh     baixa os dados brutos das APIs abertas (~350 MB, ~15 min)
  processar.py        gera site/data a partir dos dados brutos
  regioes.py          regiões da OMC usadas nos agregados
  indicadores.py      catálogo dos indicadores do Banco Mundial
docs/METODOLOGIA.md   definições, limitações e catálogo de fontes
vercel.json           configuração da Vercel (publica a pasta site/)
.github/workflows/atualizar-dados.yml   atualização mensal automática dos dados
```

## Rodar localmente

```bash
python3 -m http.server 8765 --directory site
```

Depois, abra http://localhost:8765. Abrir o `index.html` direto do disco (`file://`) não funciona, porque o navegador bloqueia o carregamento dos JSON.

## Atualizar os dados

```bash
bash scripts/baixar_dados.sh dados_brutos
```

```bash
python3 -I scripts/processar.py dados_brutos site/data
```

A pasta `dados_brutos/` fica fora do git (`.gitignore`). Precisa de `bash`, `curl` e Python 3.9 ou mais novo, sem bibliotecas extras.

Para acrescentar um indicador do Banco Mundial, adicione o código em `scripts/indicadores.py` e rode os dois comandos.

### Atualização automática

O workflow `.github/workflows/atualizar-dados.yml` roda no dia 5 de cada mês, ou manualmente em **Actions → Atualizar dados → Run workflow**. Ele baixa e reprocessa os dados e faz commit em `site/data` se algo mudou; a Vercel publica em seguida. No GitHub, confirme em **Settings → Actions → General → Workflow permissions** que está marcado **Read and write permissions**.

## Licença e citação

O código está sob a [licença MIT](LICENSE). Os dados pertencem às fontes originais (OMC/OCDE, Banco Mundial, ONU, TeleGeography); ao reutilizá-los, cite essas fontes.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25690439.svg)](https://doi.org/10.5281/zenodo.25690439)

Para citar o Atlas (ABNT):

> REINIS, Oliver. **Atlas da Dependência Digital**: dados abertos sobre a dependência digital e tecnológica do Brasil e da América Latina. Versão 1.0. [S. l.]: Zenodo, 2026. DOI: 10.5281/zenodo.25690439. Disponível em: https://atlas-dependencia-digital.vercel.app.

O arquivo [CITATION.cff](CITATION.cff) traz os mesmos dados; o GitHub o usa no botão **Cite this repository**, que gera APA e BibTeX. A página **Fontes e método** do site também gera a referência ABNT e o BibTeX. Ao lançar uma versão nova no Zenodo, atualize versão, DOI e data em `CITATION.cff` e no início de `site/js/metodologia.js`.
