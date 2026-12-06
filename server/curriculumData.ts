import type { CurriculumPayload } from '../src/data/curriculumTypes.ts';

export const CURRICULUM_DATA: CurriculumPayload = {
  brand: '𝐸𝑁𝑅𝐼𝐶𝐾 ™',
  challengeName: 'VENDA BRUTAL EM 8 DIAS',
  tagline: 'CHEGA DE TEORIA. É HORA DE VENDER.',
  intro: {
    headline: 'Do absoluto zero à sua primeira venda no digital.',
    subheadline:
      '8 missões práticas. Tráfego orgânico. Com ou sem aparecer. Um plano direto para entrar no jogo.',
    whatYouBuild:
      'Uma operação simples de vendas orgânicas, utilizando o celular e a internet. Você pode divulgar um produto físico, digital, próprio ou de afiliado.',
    rules: [
      '1. Trabalhe com um único produto.',
      '2. Execute antes de buscar mais aulas.',
      '3. Melhore com base em dados reais, não em achismos.',
    ],
    realExpectation:
      'O prazo de 8 dias é um plano de execução, não uma promessa de venda ou renda. Não é necessário pagar anúncios; alguns modelos podem exigir estoque, taxas ou aprovação.',
    initialCheckpoint:
      'Reserve 1 a 2 horas por dia, adapte o ritmo à sua rotina e comece. Siga a sequência, mas comece a oferecer o produto assim que estiver pronto.',
  },
  days: [
    {
      day: 1,
      title: 'Operação Zero',
      subtitle: 'Escolher modelo e produto',
      summary:
        'Escolha o modelo de venda que faz sentido para você e selecione um produto disponível para venda agora, com entrega clara e problema específico.',
      strategyHeader: 'Estratégia do Dia 01',
      strategyBlocks: [
        {
          title: 'Caminho A — Produto Digital',
          body: 'Produtos digitais próprios ou de afiliados: guias, aulas, templates e materiais educativos. Como afiliado, você divulga um link e pode receber comissão conforme as regras da plataforma.',
        },
        {
          title: 'Caminho B — Produto Físico',
          body: 'Produtos que resolvem um problema prático: organizadores, acessórios e utilidades. Venda apenas itens que consegue entregar ou divulgar legalmente como afiliado.',
        },
        {
          title: 'Com ou sem aparecer?',
          body: 'Com rosto: demonstrações e conversa direta geram confiança. Sem rosto: use gravações de tela, narração, mãos e imagens próprias ou autorizadas.',
        },
        {
          title: 'Regra de partida',
          body: 'Escolha um modelo, um produto candidato e um canal principal. Evite começar com estoque caro ou ferramentas pagas. Não tente vender tudo de uma vez.',
        },
      ],
      practiceHeader: 'Execução Prática — Escolha seu produto',
      practiceBlocks: [
        {
          title: 'Filtro de Seleção (0 a 5 pontos)',
          body: 'Dê 1 ponto para cada resposta positiva: (1) Resolve um problema real? (2) Há pessoas buscando? (3) O preço cabe no público? (4) É fácil demonstrar? (5) A entrega é confiável? Comece pelos que pontuam 4 ou 5.',
        },
        {
          title: 'Onde pesquisar',
          body: 'Consulte marketplaces e programas de afiliados, como Hotmart, Cakto, Kiwify, Shopee ou Amazon, conforme disponibilidade e regras. Leia a descrição, condições de comissão, entrega e política de devolução.',
        },
        {
          title: 'Exemplos de escolha',
          body: 'Digital: guia de organização financeira para iniciantes. Físico: organizador de cabos. Ambos têm uma transformação fácil de mostrar; a procura precisa ser conferida.',
        },
      ],
      checkpointPrompt:
        'Preencha sua definição: "Meu produto é ___; custa R$ ___; minha comissão ou margem estimada é R$ ___; ele resolve ___."',
      noteFieldLabel: 'Registro do Produto Escolhido (Dia 01)',
      notePlaceholder:
        'Meu produto é... | Custa R$ ... | Comissão/margem R$ ... | Ele resolve...',
      tasks: [
        {
          id: 'd1-t1',
          label: 'Definir o modelo (Digital ou Físico) e o formato (Com ou sem aparecer)',
          hint: 'Escolha apenas um caminho e um canal principal para evitar dispersão.',
        },
        {
          id: 'd1-t2',
          label: 'Aplicar o Filtro de Seleção (pontuação 4 ou 5) nos marketplaces',
          hint: 'Verifique descrição, comissão, entrega e política de devolução.',
        },
        {
          id: 'd1-t3',
          label: 'Registrar produto, preço, margem/comissão e problema resolvido',
          hint: 'Escreva a definição completa do produto antes de avançar.',
        },
      ],
    },
    {
      day: 2,
      title: 'Mineração Brutal',
      subtitle: 'Encontrar público e validar demanda',
      summary:
        'Antes de criar conteúdo, descubra exatamente quem tem o problema, quais dúvidas se repetem e como essa pessoa fala sobre ele.',
      strategyHeader: 'Estratégia do Dia 02',
      strategyBlocks: [
        {
          title: 'Pesquisa de demanda',
          body: 'Busque o problema nas redes sociais e nos marketplaces. Leia comentários, avaliações e perguntas. Procure dúvidas recorrentes, não apenas vídeos com muitas visualizações.',
        },
        {
          title: 'Sinais reais de intenção de compra',
          body: 'Sinais úteis: “onde encontro?”, “quanto custa?”, “funciona para mim?”. Curtidas não significam intenção de compra. Anote perguntas sem coletar dados pessoais desnecessários.',
        },
        {
          title: 'Estude a concorrência (3 ofertas)',
          body: 'Compare três ofertas: público, benefício, preço, demonstração, entrega e objeções. Identifique um ângulo que você possa explicar melhor, sem copiar anúncios ou promessas.',
        },
      ],
      practiceHeader: 'Execução Prática — Defina quem compra',
      practiceBlocks: [
        {
          title: 'Modelo de Público',
          body: '“Eu ajudo [tipo de pessoa] que tem [problema] e deseja [resultado], mas encontra [obstáculo].”',
          highlight:
            'Exemplo: pessoas que trabalham em casa e querem uma mesa organizada, mas não sabem como esconder os cabos.',
        },
        {
          title: 'Faça uma validação rápida',
          body: 'Converse com pessoas que já demonstraram interesse, ou publique uma pergunta em um espaço que permita esse tipo de interação. Pergunte como resolvem o problema hoje e o que falta nas alternativas.',
        },
        {
          title: 'Exemplo aplicado ao Digital',
          body: 'Para um guia financeiro, procure dúvidas sobre anotar gastos, organizar contas e definir limites. Não prometa enriquecimento: mostre o que o material ensina a fazer.',
        },
      ],
      checkpointPrompt:
        'Anote 10 dúvidas ou problemas reais do público, 3 ofertas concorrentes e registre 1 frase de público, 3 dores, 3 desejos e 3 objeções. Se não encontrar interesse, volte ao filtro do Dia 01.',
      noteFieldLabel: 'Mapa de Dores, Desejos e Objeções (Dia 02)',
      notePlaceholder:
        'Frase de público: Eu ajudo... | 3 Dores: ... | 3 Desejos: ... | 3 Objeções: ...',
      tasks: [
        {
          id: 'd2-t1',
          label: 'Coletar 10 dúvidas ou problemas reais em comentários e avaliações',
          hint: 'Priorize perguntas com intenção real de compra ("quanto custa?", "funciona?").',
        },
        {
          id: 'd2-t2',
          label: 'Comparar 3 ofertas concorrentes (preço, benefício, entrega e objeções)',
          hint: 'Encontre um ângulo explicativo melhor sem copiar promessas.',
        },
        {
          id: 'd2-t3',
          label: 'Definir frase de público, 3 dores, 3 desejos e 3 objeções',
          hint: 'Se não encontrar procura real, revise o produto no Dia 01.',
        },
      ],
    },
    {
      day: 3,
      title: 'Engenharia da Oferta',
      subtitle: 'Criar proposta e argumentos',
      summary:
        'Construa uma oferta objetiva que explica exatamente para quem é o produto, o que ele entrega, quanto custa e por que faz sentido comprar.',
      strategyHeader: 'Estratégia do Dia 03',
      strategyBlocks: [
        {
          title: 'Fórmula em 5 Partes',
          body: 'Problema + solução + benefício + diferencial + ação. Fale da necessidade do público e mostre uma transformação plausível. Apresente preço e condições com clareza.',
        },
        {
          title: 'AIDA — Copy Simples',
          body: 'Atenção: chame pelo problema. Interesse: mostre a situação. Desejo: demonstre o benefício. Ação: diga o próximo passo.',
          highlight:
            'Exemplo: “Cabos embolados? Veja como deixar a mesa mais prática. Confira o organizador no link.”',
        },
        {
          title: 'PAS — Copy Simples',
          body: 'Problema: identifique a dor. Agitação: explique a consequência real, sem exagerar. Solução: apresente o produto. Não invente depoimentos, urgência ou resultados.',
        },
      ],
      practiceHeader: 'Execução Prática — Sua oferta pronta',
      practiceBlocks: [
        {
          title: 'Exemplo — Produto Digital',
          body: '“Perde o controle dos gastos no mês? Este guia ensina a registrar entradas e saídas, organizar contas e planejar despesas. Você recebe o material digital para consultar no celular. Veja o conteúdo e o valor no link.”',
        },
        {
          title: 'Exemplo — Produto Físico',
          body: '“Sua mesa vive cheia de cabos? Este organizador ajuda a manter os fios juntos e o espaço mais arrumado. Confira as medidas, a compatibilidade, o preço e o prazo de entrega antes de comprar.”',
        },
        {
          title: 'Conta Básica da Venda',
          body: 'Receita líquida estimada = valor recebido − taxas − custos diretos − tributos aplicáveis. Afiliados devem usar a comissão real.',
          highlight: 'Exemplo: R$ 39 − R$ 5 de taxas − R$ 4 de custos = R$ 30 antes de outros encargos.',
        },
      ],
      checkpointPrompt:
        'Escreva sua oferta em até 5 linhas, uma frase de benefício principal, um texto curto para vídeo, um para mensagem e um CTA. Confira se preço, entrega e promessa são 100% reais.',
      noteFieldLabel: 'Texto da Oferta e CTA (Dia 03)',
      notePlaceholder:
        'Oferta (até 5 linhas): ... | Texto curto para vídeo: ... | Texto para mensagem + CTA: ...',
      tasks: [
        {
          id: 'd3-t1',
          label: 'Escrever a oferta em até 5 linhas usando a Fórmula em 5 Partes (AIDA/PAS)',
          hint: 'Garanta que tudo o que você promete pode ser entregue de fato.',
        },
        {
          id: 'd3-t2',
          label: 'Calcular a receita líquida estimada (ou comissão real de afiliado)',
          hint: 'Valor recebido − taxas − custos diretos − tributos aplicáveis.',
        },
        {
          id: 'd3-t3',
          label: 'Criar texto curto para vídeo, texto para mensagem e CTA final',
          hint: 'Revise se preço, medidas/conteúdo e prazo de entrega estão corretos.',
        },
      ],
    },
    {
      day: 4,
      title: 'Estrutura de Guerra',
      subtitle: 'Perfil, contato e pagamento',
      summary:
        'Monte o mínimo necessário para receber visitas, responder dúvidas com agilidade e encaminhar compras com segurança e transparência.',
      strategyHeader: 'Estratégia do Dia 04',
      strategyBlocks: [
        {
          title: 'Perfil que Converte',
          body: 'Escolha um nome claro, uma foto identificável e uma bio que informe o que você oferece. Fixe um conteúdo que explique a solução.',
          highlight: 'Modelo de bio: “Ajudo [público] a [benefício]. Veja como funciona abaixo.”',
        },
        {
          title: 'Canal de Contato',
          body: 'Configure WhatsApp Business, se for adequado à sua operação, ou utilize o direct. Prepare uma saudação, perguntas frequentes e uma resposta objetiva sobre preço e entrega.',
        },
        {
          title: 'Caminho da Compra',
          body: 'Use o checkout oficial ou seu link de afiliado autorizado. Informe condições, prazo de entrega e como solicitar suporte. Se houver comissão de afiliado, sinalize a relação comercial.',
        },
      ],
      practiceHeader: 'Execução Prática — Teste seu funil',
      practiceBlocks: [
        {
          title: '01. Descoberta',
          body: 'Um vídeo ou publicação apresenta a necessidade e o benefício. O CTA encaminha para a bio, mensagem ou página de compra.',
        },
        {
          title: '02. Consideração',
          body: 'A pessoa entende o que recebe, o preço, a entrega e os limites do produto. Use demonstrações honestas e responda perguntas específicas.',
        },
        {
          title: '03. Compra (Conferência ponta a ponta)',
          body: 'Abra o link em outra janela ou dispositivo. Confira nome do produto, valor, formas de pagamento e funcionamento. Não faça transações fictícias; use testes autorizados quando disponíveis.',
        },
      ],
      checkpointPrompt:
        'Deixe um perfil comercial simples no ar, um canal de atendimento funcionando e um link de compra válido. Faça o percurso completo até a etapa anterior ao pagamento e corrija links quebrados.',
      noteFieldLabel: 'Links e Checklist da Estrutura (Dia 04)',
      notePlaceholder:
        'Perfil: @... | Canal de contato: ... | Link oficial/checkout testado: ...',
      tasks: [
        {
          id: 'd4-t1',
          label: 'Configurar nome claro, foto, bio no modelo e conteúdo fixado no perfil',
          hint: 'Qualquer visitante novo deve entender em 3 segundos o que você resolve.',
        },
        {
          id: 'd4-t2',
          label: 'Ativar WhatsApp Business ou Direct com saudação e respostas sobre preço/entrega',
          hint: 'Deixe as dúvidas frequentes prontas para responder rápido.',
        },
        {
          id: 'd4-t3',
          label: 'Testar o funil completo em outro dispositivo até a tela de checkout',
          hint: 'Corrija links quebrados, valores divergentes ou contatos inválidos.',
        },
      ],
    },
    {
      day: 5,
      title: 'Máquina de Conteúdo',
      subtitle: 'Produzir e publicar vídeos',
      summary:
        'Produza vídeos simples de 20 a 30 segundos que atraiam compradores interessados. Uma boa demonstração vale mais que edição cheia de efeitos.',
      strategyHeader: 'Estratégia do Dia 05',
      strategyBlocks: [
        {
          title: 'Estrutura de 20 a 30 segundos',
          body: '0–3s: gancho. 3–8s: problema. 8–22s: demonstração ou explicação. 22–30s: benefício e CTA. Ajuste os tempos ao que precisa ser mostrado.',
        },
        {
          title: 'Produção Sem Aparecer',
          body: 'Grave sua tela, filme as mãos utilizando o produto, narre uma explicação ou crie um carrossel. Use material próprio ou autorizado, e deixe o texto legível.',
        },
        {
          title: 'Produção Aparecendo',
          body: 'Celular na vertical, luz frontal, áudio claro e fala natural. Mostre o produto em uso e explique a quem ele serve. Evite fingir resultados que você não obteve.',
        },
      ],
      practiceHeader: 'Execução Prática — Roteiros para gravar',
      practiceBlocks: [
        {
          title: 'Roteiro 01 — Sem Rosto',
          body: 'Gancho: “Sua mesa está sempre assim?” Mostre cabos espalhados. Demonstre como o organizador funciona. Mostre o resultado real. CTA: “Confira as medidas e veja se serve para você no link.”',
        },
        {
          title: 'Roteiro 02 — Com Rosto',
          body: '“Se você não sabe para onde vai seu dinheiro, começa por aqui.” Mostre uma página do guia e explique como anotar despesas. “Se quiser ver o material completo, está no link da bio.”',
        },
        {
          title: 'Roteiro 03 — Quebra de Objeção',
          body: '“Preciso de experiência para usar isso?” Explique os requisitos reais do seu produto, mostre uma etapa básica e convide a pessoa a perguntar se tiver dúvidas.',
        },
      ],
      checkpointPrompt:
        'Produza e publique pelo menos 3 conteúdos: um de atração, um de demonstração e um de resposta a objeção. Grave 3 versões de gancho para o melhor roteiro, publique uma agora e guarde as outras para testar.',
      noteFieldLabel: 'Controle dos 3 Vídeos e Ganchos (Dia 05)',
      notePlaceholder:
        'Vídeo 1 (Atração): ... | Vídeo 2 (Demonstração): ... | Vídeo 3 (Objeção): ... | 3 Ganchos: ...',
      tasks: [
        {
          id: 'd5-t1',
          label: 'Produzir e publicar conteúdo 1 (Atração) seguindo a estrutura de 20–30s',
          hint: 'Gancho nos primeiros 3 segundos mostrando o problema real.',
        },
        {
          id: 'd5-t2',
          label: 'Produzir e publicar conteúdo 2 (Demonstração real do produto)',
          hint: 'Mostre tela, páginas do guia ou uso prático com as mãos.',
        },
        {
          id: 'd5-t3',
          label: 'Publicar conteúdo 3 (Resposta a objeção) e gravar 3 variações de gancho',
          hint: 'Publique a primeira variação agora e salve as outras duas para teste.',
        },
      ],
    },
    {
      day: 6,
      title: 'Ataque Orgânico',
      subtitle: 'Distribuir e gerar conversas',
      summary:
        'Distribua seus conteúdos nos canais certos e inicie conversas úteis com quem já demonstrou interesse — sem spam e sem depender de viralizar.',
      strategyHeader: 'Estratégia do Dia 06',
      strategyBlocks: [
        {
          title: 'Canais de Distribuição',
          body: 'Reels e TikTok para descoberta; status do WhatsApp para contatos que aceitam receber novidades; grupos com divulgação permitida; marketplaces para produtos elegíveis.',
        },
        {
          title: 'Prospecção Contextualizada',
          body: 'Responda dúvidas relevantes publicamente. Se a pessoa pedir mais informações, continue a conversa no canal apropriado. Não envie mensagens em massa, listas compradas ou abordagens invasivas.',
        },
        {
          title: 'Oferta no Momento Certo',
          body: 'Se alguém comenta “quanto custa?”, responda com o valor real e explique o que está incluído. Se a pessoa não tem interesse, encerre com respeito.',
        },
      ],
      practiceHeader: 'Execução Prática — Gere conversas reais',
      practiceBlocks: [
        {
          title: '1. Abordagem com Contexto',
          body: '“Oi! Vi que você perguntou sobre [tema]. Você está procurando uma solução para [problema]? Posso te explicar como funciona.” Use somente quando a interação fizer sentido.',
        },
        {
          title: '2. Qualifique a Necessidade',
          body: '“O que você já tentou?” “Qual é sua maior dificuldade?” “O que você espera resolver?” Faça uma pergunta por vez. Se não for uma boa opção, diga isso.',
        },
        {
          title: '3. Apresente a Solução',
          body: '“Pelo que você me contou, [produto] pode ajudar em [benefício]. Ele inclui [entrega] e custa [preço]. Quer que eu te envie o link para conferir?”',
        },
      ],
      checkpointPrompt:
        'Publique mais 3 conteúdos, identifique 10 oportunidades relevantes e registre conversas iniciadas, respostas e pessoas que pediram o link. Não trate silêncio como consentimento.',
      noteFieldLabel: 'Registro de Distribuição e Conversas (Dia 06)',
      notePlaceholder:
        '10 oportunidades identificadas: ... | Conversas iniciadas: ... | Links solicitados: ...',
      tasks: [
        {
          id: 'd6-t1',
          label: 'Publicar mais 3 conteúdos distribuídos nos canais ativos (Reels, TikTok, Status)',
          hint: 'Mantenha consistência sem depender de um único vídeo viral.',
        },
        {
          id: 'd6-t2',
          label: 'Identificar 10 oportunidades relevantes e responder dúvidas com contexto',
          hint: 'Zero mensagens em massa; priorize quem já perguntou ou demonstrou dor.',
        },
        {
          id: 'd6-t3',
          label: 'Conduzir conversas de qualificação (1 pergunta por vez) e registrar pedidos de link',
          hint: 'Só envie o link quando a pessoa confirmar interesse.',
        },
      ],
    },
    {
      day: 7,
      title: 'Operação Conversão',
      subtitle: 'Negociar e buscar fechamentos',
      summary:
        'Conduza o comprador interessado até uma decisão informada com transparência total, quebra de objeções reais e follow-up respeitoso.',
      strategyHeader: 'Estratégia do Dia 07',
      strategyBlocks: [
        {
          title: 'Sequência de Fechamento',
          body: 'Entenda a necessidade → confirme se o produto é adequado → explique entrega e preço → envie o link se houver interesse → confirme que a pessoa conseguiu acessar.',
        },
        {
          title: 'Fechamento Direto (sem gatilhos falsos)',
          body: '“Se fizer sentido para você, posso mandar o link oficial. Lá você confere as condições e finaliza a compra.” Não invente escassez, bônus, provas ou descontos.',
        },
        {
          title: 'Follow-up com Respeito',
          body: 'Retome uma conversa quando houver interesse prévio: “Conseguiu ver as informações? Ficou alguma dúvida?” Evite insistência. Se a pessoa recusar, agradeça e encerre.',
        },
      ],
      practiceHeader: 'Execução Prática — Quebre as objeções',
      practiceBlocks: [
        {
          title: '“Está caro” / “Não tenho dinheiro”',
          body: '“Entendo. O valor inclui [entrega]. Se não couber no orçamento agora, tudo bem.” Não incentive a pessoa a comprometer despesas essenciais.',
        },
        {
          title: '“Vou pensar” / “Não sei se funciona”',
          body: '“Claro. Tem alguma dúvida que eu possa esclarecer?” Explique o funcionamento, para quem serve e o que não é garantido. Mostre uma demonstração verdadeira.',
        },
        {
          title: '“Tenho medo de golpe” & Pós-compra',
          body: '“Você pode conferir o link oficial, os dados do produto, as condições e o suporte antes de comprar.” Nunca peça senha, código de confirmação ou dados de cartão no chat. Depois da compra: agradeça, confirme a orientação de acesso ou entrega, mantenha o suporte disponível e não dificulte cancelamento ou reembolso.',
        },
      ],
      checkpointPrompt:
        'Responda todas as conversas pendentes, envie os links solicitados, faça follow-up nas conversas com interesse prévio e registre as objeções reais que apareceram.',
      noteFieldLabel: 'Objeções Reais e Follow-ups (Dia 07)',
      notePlaceholder:
        'Conversas respondidas: ... | Objeções mais comuns: ... | Vendas / Links enviados: ...',
      tasks: [
        {
          id: 'd7-t1',
          label: 'Responder todas as conversas pendentes seguindo a Sequência de Fechamento',
          hint: 'Confirme adequação, entrega e preço antes de enviar o link.',
        },
        {
          id: 'd7-t2',
          label: 'Executar follow-up respeitoso em quem já pediu informações',
          hint: 'Pergunte se conseguiu acessar ou se restou alguma dúvida; sem pressão.',
        },
        {
          id: 'd7-t3',
          label: 'Registrar todas as objeções reais recebidas e confirmar pós-compra/suporte',
          hint: 'Use essas objeções reais para melhorar seus próximos vídeos e ofertas.',
        },
      ],
    },
    {
      day: 8,
      title: 'Protocolo de Evolução',
      subtitle: 'Medir, corrigir e repetir',
      summary:
        'Analise os dados reais dos últimos 8 dias, identifique o principal gargalo com precisão e transforme o desafio em rotina diária de vendas.',
      strategyHeader: 'Estratégia do Dia 08',
      strategyBlocks: [
        {
          title: 'Se você fez uma venda',
          body: 'Confirme a entrega, registre receita, taxas, custos e possíveis estornos. Peça feedback espontâneo e autorização antes de publicar depoimentos. Repita o conteúdo e a abordagem que deram resultado.',
        },
        {
          title: 'Se ainda não vendeu',
          body: 'Pouco alcance: teste o gancho e a distribuição. Alcance sem cliques: ajuste a oferta e CTA. Cliques sem compras: revise confiança, preço, checkout e adequação ao público.',
        },
        {
          title: 'Um teste por vez',
          body: 'Escolha o maior gargalo. Mude uma variável (gancho, demonstração, oferta ou CTA) e compare com a versão anterior. Pequenos volumes geram sinais, não certezas. Não confunda uma venda isolada com validação definitiva.',
        },
      ],
      practiceHeader: 'Execução Prática — Repita o que funciona',
      practiceBlocks: [
        {
          title: 'Rotina — Manhã',
          body: 'Pesquise dúvidas novas, escolha um ângulo e produza um conteúdo com base nos melhores sinais do seu público.',
        },
        {
          title: 'Rotina — Tarde',
          body: 'Publique, acompanhe comentários, responda interessados e apresente a oferta quando ela for adequada.',
        },
        {
          title: 'Rotina — Noite & Regra de Tráfego',
          body: 'Faça os follow-ups permitidos, registre vendas e custos e confira o funil. Escolha o teste do dia seguinte. Antes de investir em tráfego pago: confirme que a entrega funciona e que há margem depois de taxas, custos e reembolsos. Não aumente gastos só porque um vídeo teve visualizações.',
        },
      ],
      checkpointPrompt:
        'Defina 1 ação de melhoria no seu maior gargalo e 1 novo teste isolado para os próximos 3 dias.',
      noteFieldLabel: 'Plano de Evolução para os Próximos 3 Dias (Dia 08)',
      notePlaceholder:
        'Maior gargalo identificado: ... | Variável que vou testar nos próximos 3 dias: ...',
      tasks: [
        {
          id: 'd8-t1',
          label: 'Atualizar o Painel de Execução completo com números reais dos 8 dias',
          hint: 'Registre posts, cliques, conversas, vendas, receita, taxas e custos.',
        },
        {
          id: 'd8-t2',
          label: 'Diagnosticar o gargalo principal (alcance, clique, conversa ou fechamento)',
          hint: 'Não troque tudo de uma vez; isole apenas o maior gargalo.',
        },
        {
          id: 'd8-t3',
          label: 'Definir 1 teste isolado e estruturar a rotina Manhã / Tarde / Noite',
          hint: 'Ao concluir esta missão, você desbloqueia a tela de Próximo Passo com 𝐸𝑁𝑅𝐼𝐶𝐾 ™.',
        },
      ],
    },
  ],
  prompts: [
    {
      id: 'p-mineracao',
      category: 'Dia 02 · Mineração Brutal',
      title: 'Prompt 01 — Mapeamento de Público, Dores e Objeções',
      context:
        'Use no ChatGPT ou Gemini para estruturar o retrato do comprador sem estereótipos a partir das dúvidas coletadas.',
      content:
        'Atue como um estrategista de vendas orgânicas diretas. Meu produto é [NOME DO PRODUTO], custa R$ [PREÇO] e resolve [PROBLEMA PRINCIPAL]. Coletei estas dúvidas reais do público: [COLE 5 A 10 COMENTÁRIOS/PERGUNTAS].\n\nCom base apenas nesses dados, gere:\n1. A frase de público no formato: "Eu ajudo [tipo de pessoa] que tem [problema] e deseja [resultado], mas encontra [obstáculo]."\n2. As 3 dores mais recorrentes em linguagem simples.\n3. Os 3 desejos práticos mais claros.\n4. As 3 principais objeções antes da compra e respostas diretas, honestas e sem promessas exageradas.',
    },
    {
      id: 'p-oferta',
      category: 'Dia 03 · Engenharia da Oferta',
      title: 'Prompt 02 — Oferta em 5 Partes + AIDA e PAS',
      context:
        'Transforma os dados do seu produto em uma oferta clara de até 5 linhas, sem escassez falsa ou exageros.',
      content:
        'Escreva uma oferta clara e realista para o produto [NOME DO PRODUTO] (preço R$ [PREÇO], entrega via [TIPO DE ENTREGA]). Público-alvo: [FRASE DE PÚBLICO].\n\nRegras obrigatórias: não invente depoimentos, não crie urgência falsa e não prometa enriquecimento.\nEntregue:\n1. Oferta completa em até 5 linhas usando: Problema + Solução + Benefício + Diferencial + Ação.\n2. Variação curta no modelo AIDA (Atenção, Interesse, Desejo, Ação).\n3. Variação curta no modelo PAS (Problema, Agitação real sem exagero, Solução).\n4. Uma frase única de benefício principal e 3 opções de CTA direto.',
    },
    {
      id: 'p-roteiros',
      category: 'Dia 05 · Máquina de Conteúdo',
      title: 'Prompt 03 — Roteiros de 20 a 30 Segundos (Com e Sem Rosto)',
      context:
        'Gera roteiros cronometrados (0-3s, 3-8s, 8-22s, 22-30s) prontos para gravar com o celular.',
      content:
        'Crie 3 roteiros de vídeo curto (20 a 30 segundos) para vender [NOME DO PRODUTO] para [PÚBLICO], seguindo exatamente esta cronometragem:\n- 0–3s: Gancho direto de atenção.\n- 3–8s: Problema específico.\n- 8–22s: Demonstração prática ou explicação do funcionamento.\n- 22–30s: Benefício real e CTA simples.\n\nFormato dos 3 roteiros:\n- Roteiro 1 (Sem aparecer: tela/mãos/narração — Atração).\n- Roteiro 2 (Com ou sem rosto — Demonstração real).\n- Roteiro 3 (Resposta direta à objeção "[OBJEÇÃO]").\nInclua também 3 variações de gancho (0–3s) para testar no melhor roteiro.',
    },
    {
      id: 'p-diagnostico',
      category: 'Dia 08 · Protocolo de Evolução',
      title: 'Prompt 04 — Diagnóstico de Gargalo por Dados Reais',
      context:
        'Analisa seu painel de execução de 8 dias para indicar a única variável que você deve testar a seguir.',
      content:
        'Analise os números reais da minha operação nos últimos 8 dias para o produto [PRODUTO]:\n- Posts publicados: [N]\n- Visualizações totais: [N]\n- Cliques no link: [N]\n- Conversas iniciadas: [N]\n- Vendas concluídas: [N]\n- Principais objeções ouvidas no chat: [LISTA]\n\nCom base na regra "um teste por vez", identifique qual é o maior gargalo atual (pouco alcance, alcance sem cliques, cliques sem vendas ou conversas sem fechamento) e proponha exatamente 1 mudança prática para testar nos próximos 3 dias.',
    },
  ],
  scripts: [
    {
      id: 's-abordagem-ctx',
      category: 'Dia 06 · Prospecção e Conversas Reais',
      title: 'Abordagem com Contexto',
      context: 'Use somente quando a pessoa comentou ou demonstrou dúvida compatível.',
      content:
        'Oi! Vi que você perguntou sobre [tema]. Você está procurando uma solução para [problema]? Posso te explicar como funciona.',
    },
    {
      id: 's-qualificacao',
      category: 'Dia 06 · Qualificação',
      title: 'Perguntas de Qualificação (1 por vez)',
      context: 'Faça uma pergunta por vez. Se o produto não for uma boa opção, diga isso.',
      content:
        '1. O que você já tentou?\n2. Qual é sua maior dificuldade?\n3. O que você espera resolver?',
    },
    {
      id: 's-apresentacao',
      category: 'Dia 06 · Apresentação da Solução',
      title: 'Apresentação Direta da Solução',
      context: 'Envie somente após entender a necessidade da pessoa.',
      content:
        'Pelo que você me contou, [produto] pode ajudar em [benefício]. Ele inclui [entrega] e custa [preço]. Quer que eu te envie o link para conferir?',
    },
    {
      id: 's-bolso-abordagem',
      category: 'Scripts de Bolso · Abordagem (3 Modelos)',
      title: 'Modelos Rápidos de Abordagem',
      context: 'Salve no celular e substitua os colchetes conforme a conversa.',
      content:
        'Modelo 1: Você comentou sobre [problema]. Quer que eu explique uma opção?\n\nModelo 2: Qual é sua maior dúvida sobre [produto]?\n\nModelo 3: Vi que pediu informações. Está buscando [benefício]?',
    },
    {
      id: 's-bolso-fechamento',
      category: 'Scripts de Bolso · Fechamento (3 Modelos)',
      title: 'Fechamento Direto e Modelos de Bolso',
      context: 'Nunca invente escassez, bônus, provas ou descontos.',
      content:
        'Fechamento Direto: Se fizer sentido para você, posso mandar o link oficial. Lá você confere as condições e finaliza a compra.\n\nModelo 1: O produto inclui [entrega], custa [valor] e pode ser acessado por [forma]. Quer conferir o link?\n\nModelo 2: Pelo que você explicou, pode fazer sentido. Posso enviar as condições para você decidir?',
    },
    {
      id: 's-bolso-followup',
      category: 'Scripts de Bolso · Follow-up (2 Modelos)',
      title: 'Follow-up com Respeito',
      context: 'Retome apenas com quem já demonstrou interesse. Se recusar ou não responder, não insista.',
      content:
        'Modelo 1: Oi! Ficou alguma dúvida depois de ver o material?\n\nModelo 2: Conseguiu acessar o link? Se precisar, estou à disposição.',
    },
    {
      id: 's-obj-caro',
      category: 'Dia 07 · Quebra de Objeções',
      title: 'Objeção: “Está caro” / “Não tenho dinheiro”',
      context: 'Não incentive a pessoa a comprometer despesas essenciais.',
      content:
        'Entendo. O valor inclui [entrega]. Se não couber no orçamento agora, tudo bem.',
    },
    {
      id: 's-obj-pensar',
      category: 'Dia 07 · Quebra de Objeções',
      title: 'Objeção: “Vou pensar” / “Não sei se funciona”',
      context: 'Explique o funcionamento, para quem serve, o que não é garantido e mostre uma demonstração verdadeira.',
      content:
        'Claro. Tem alguma dúvida que eu possa esclarecer?',
    },
    {
      id: 's-obj-golpe',
      category: 'Dia 07 · Quebra de Objeções',
      title: 'Objeção: “Tenho medo de golpe”',
      context: 'Nunca peça senha, código de confirmação ou dados de cartão no chat.',
      content:
        'Você pode conferir o link oficial, os dados do produto, as condições e o suporte antes de comprar.',
    },
  ],
  traffic: {
    videoStructure: [
      {
        time: '0–3s',
        segment: 'Gancho',
        instruction: 'Chame atenção direto pelo problema ou erro comum do público.',
      },
      {
        time: '3–8s',
        segment: 'Problema',
        instruction: 'Mostre a situação real que o comprador enfrenta no dia a dia.',
      },
      {
        time: '8–22s',
        segment: 'Demonstração / Explicação',
        instruction: 'Mostre o produto em uso, tela gravada, páginas do guia ou mãos executando.',
      },
      {
        time: '22–30s',
        segment: 'Benefício + CTA',
        instruction: 'Reforce o benefício prático e diga exatamente o próximo passo (link na bio ou mensagem).',
      },
    ],
    facelessVsFace: [
      {
        title: 'Estratégia Sem Aparecer',
        body: 'Grave sua tela, filme as mãos utilizando o produto, narre uma explicação ou crie um carrossel. Use material próprio ou autorizado, e deixe o texto legível.',
      },
      {
        title: 'Estratégia Aparecendo',
        body: 'Celular na vertical, luz frontal, áudio claro e fala natural. Mostre o produto em uso e explique a quem ele serve. Evite fingir resultados que você não obteve.',
      },
    ],
    channels: [
      {
        title: 'Reels e TikTok (Descoberta)',
        body: 'Canais principais para alcançar pessoas que ainda não conhecem você através de vídeos curtos de 20 a 30 segundos com gancho forte.',
      },
      {
        title: 'Status do WhatsApp',
        body: 'Distribuição direta para contatos que aceitam receber novidades, mostrando bastidores, demonstrações e abertura para tirar dúvidas.',
      },
      {
        title: 'Grupos e Marketplaces',
        body: 'Participe apenas de grupos com divulgação permitida e utilize marketplaces para produtos elegíveis. Nunca envie mensagens em massa ou listas compradas.',
      },
      {
        title: 'Prospecção Contextualizada',
        body: 'Responda dúvidas relevantes publicamente nos comentários. Se a pessoa pedir mais informações, continue a conversa no canal apropriado.',
      },
    ],
    hooks: [
      '1. “Se você tem [problema], olha isso.”',
      '2. “O erro mais comum na hora de [ação].”',
      '3. “Uma forma simples de [benefício].”',
      '4. “Antes de comprar [produto], veja isto.”',
      '5. “Como eu organizaria [tarefa] começando do zero.”',
    ],
    ctas: [
      '1. “Veja como funciona no link.”',
      '2. “Confira o que está incluído.”',
      '3. “Quer saber se serve para você? Me chama.”',
      '4. “Salve para testar depois.”',
      '5. “Confira o valor e as condições na bio.”',
    ],
    prePaidTraffic: [
      'Confirme que a entrega do produto funciona perfeitamente.',
      'Garanta que há margem positiva depois de taxas, custos e reembolsos.',
      'Valide primeiro no orgânico qual gancho, oferta e CTA geram cliques e vendas.',
      'Não aumente gastos em anúncios só porque um vídeo teve visualizações.',
    ],
    diagnostics: [
      {
        symptom: 'Poucas visualizações',
        action:
          'Teste novos ganchos, frequência e temas. Mostre o problema nos primeiros segundos e distribua em canais onde o público está presente.',
      },
      {
        symptom: 'Visualizações, mas sem cliques',
        action:
          'Revise o benefício principal e deixe o CTA claro. Confira se o link está acessível e se o conteúdo atrai o público certo.',
      },
      {
        symptom: 'Cliques, mas sem vendas',
        action:
          'Analise preço, entrega, confiança e funcionamento do checkout. Pergunte a interessados quais dúvidas ainda têm e corrija os problemas reais.',
      },
      {
        symptom: 'Conversas, mas sem fechamento',
        action:
          'Revise as necessidades, as objeções e a clareza da oferta. Se o produto não serve para aquelas pessoas, ajuste o público ou escolha outra solução.',
      },
    ],
  },
  bonus: {
    tools: [
      {
        title: 'Ferramentas Essenciais para Começar',
        body: 'Editor de vídeo, editor de imagem, app de mensagens, planilha e plataforma de pagamento. Canva, CapCut e planilhas são exemplos; verifique os planos e recursos disponíveis antes de pagar qualquer assinatura.',
      },
      {
        title: 'Regra de Custo Zero Inicial',
        body: 'Evite começar com estoque caro ou ferramentas pagas. Toda a operação de 8 dias foi desenhada para rodar do seu celular com ferramentas gratuitas.',
      },
    ],
    metricsGuide: [
      {
        name: 'Taxa de clique (CTR)',
        formula: 'cliques ÷ visualizações × 100 (se visualizações = 0, não calcule)',
      },
      {
        name: 'Taxa de conversão',
        formula: 'vendas ÷ cliques × 100 (se cliques = 0, não calcule)',
      },
      {
        name: 'Saldo estimado',
        formula: 'receitas − taxas − custos − estornos',
      },
    ],
  },
  nextStep: {
    headline: 'O desafio termina. Sua jornada não.',
    subheadline: 'Você concluiu as 8 missões do protocolo VENDA BRUTAL EM 8 DIAS.',
    description:
      'Você já colocou sua operação de vendas em movimento e completou todas as entregas obrigatórias. Agora você tem direito a uma call individual com 𝐸𝑁𝑅𝐼𝐶𝐾 ™ para analisar sua operação e dar o próximo passo.',
    buttonLabel: 'IR PARA O PRÓXIMO PASSO',
    whatsappUrl:
      'https://wa.me/5584991680731?text=fala%20irm%C3%A3o%2C%20eu%20gostaria%20de%20ir%20para%20o%20proximo%20passo!',
    fallbackPhone: '+55 84 99168-0731',
  },
};
