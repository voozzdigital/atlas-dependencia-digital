"""Catálogo dos indicadores do Banco Mundial (WDI) usados no site: código -> (tema, nome em português, unidade)."""
WDI = {
    # Comércio de serviços e propriedade intelectual
    'BM.GSR.ROYL.CD': ('Propriedade intelectual', 'Royalties e licenças pagos ao exterior', 'US$'),
    'BX.GSR.ROYL.CD': ('Propriedade intelectual', 'Royalties e licenças recebidos do exterior', 'US$'),
    'BX.GSR.CCIS.CD': ('Serviços de TIC', 'Exportações de serviços de TIC', 'US$'),
    'BX.GSR.CCIS.ZS': ('Serviços de TIC', 'Serviços de TIC, % das exportações de serviços', '%'),
    'BM.GSR.CMCP.ZS': ('Serviços de TIC', 'Comunicações, informática e outros, % das importações de serviços', '%'),
    'BX.GSR.CMCP.ZS': ('Serviços de TIC', 'Comunicações, informática e outros, % das exportações de serviços', '%'),
    # Bens de tecnologia
    'TM.VAL.ICTG.ZS.UN': ('Bens de tecnologia', 'Bens de TIC, % das importações de bens', '%'),
    'TX.VAL.ICTG.ZS.UN': ('Bens de tecnologia', 'Bens de TIC, % das exportações de bens', '%'),
    'TX.VAL.TECH.MF.ZS': ('Bens de tecnologia', 'Alta tecnologia, % das exportações de manufaturados', '%'),
    'TX.VAL.TECH.CD': ('Bens de tecnologia', 'Exportações de alta tecnologia', 'US$'),
    'NV.IND.MANF.ZS': ('Bens de tecnologia', 'Indústria de transformação, % do PIB', '%'),
    # Ciência e inovação
    'GB.XPD.RSDV.GD.ZS': ('Ciência e inovação', 'Gasto em P&D, % do PIB', '%'),
    'SP.POP.SCIE.RD.P6': ('Ciência e inovação', 'Pesquisadores em P&D por milhão de habitantes', 'por milhão'),
    'IP.PAT.RESD': ('Ciência e inovação', 'Pedidos de patente de residentes', 'pedidos'),
    'IP.PAT.NRES': ('Ciência e inovação', 'Pedidos de patente de não residentes', 'pedidos'),
    'IP.JRN.ARTC.SC': ('Ciência e inovação', 'Artigos científicos e técnicos', 'artigos'),
    # Conectividade
    'IT.NET.USER.ZS': ('Conectividade', 'Usuários de internet, % da população', '%'),
    'IT.NET.BBND.P2': ('Conectividade', 'Assinaturas de banda larga fixa por 100 habitantes', 'por 100'),
    'IT.CEL.SETS.P2': ('Conectividade', 'Assinaturas de celular por 100 habitantes', 'por 100'),
    'IT.NET.SECR.P6': ('Conectividade', 'Servidores seguros por milhão de habitantes', 'por milhão'),
    # Contexto
    'BX.KLT.DINV.WD.GD.ZS': ('Contexto', 'Investimento estrangeiro direto, entrada líquida, % do PIB', '%'),
    'NY.GDP.MKTP.CD': ('Contexto', 'PIB', 'US$'),
    'NY.GDP.PCAP.CD': ('Contexto', 'PIB per capita', 'US$'),
    'SP.POP.TOTL': ('Contexto', 'População', 'pessoas'),
}
