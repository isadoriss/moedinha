import { TheoryLesson } from '../types/quiz';

export const THEORY_LESSONS: TheoryLesson[] = [
  {
    id: 'aula-orcamento',
    categoryId: 'orcamento',
    title: 'A Regra dos 50-30-20 no Dia a Dia',
    subtitle: 'Como organizar sua mesada ou primeiro salário sem ficar no vermelho',
    readTime: '3 min',
    tag: 'Orçamento',
    intro:
      'Orçamento não é sobre proibir você de comprar o que gosta. É exatamente o oposto: é sobre decidir conscientemente onde o seu dinheiro vai antes que ele desapareça por acidente.',
    sections: [
      {
        title: '1. O que é a regra 50-30-20?',
        content:
          'É uma técnica simples usada no mundo inteiro para dividir o que você recebe em 3 caixinhas claras:',
        practicalExample:
          '• 50% para Necessidades (transporte escolar, material, almoço ou contas fixas);\n• 30% para Desejos (jogos, cinema com amigos, roupas especiais, lanches);\n• 20% para o seu Futuro (poupança, reserva de emergência e metas de médio/longo prazo).'
      },
      {
        title: '2. Exemplo prático com uma mesada de R$ 50',
        content:
          'Se você ganha R$ 50 por mês de mesada, aplicar a regra fica muito fácil e visual:',
        practicalExample:
          '• R$ 25 (50%) ficam para coisas essenciais que você precisa durante as aulas;\n• R$ 15 (30%) vão para aquela skin de videogame ou sorvete no final de semana;\n• R$ 10 (20%) vão direto para o cofrinho ou conta poupança!'
      },
      {
        title: '3. O perigo dos "pequenos vazamentos"',
        content:
          'Comprar uma balinha ou refrigerante de R$ 4 todos os dias parece pouco. Mas em um mês de 30 dias, isso soma R$ 120! Anotar até os menores gastos é o superpoder de quem nunca fica sem grana.'
      }
    ],
    malotinhoTip:
      'Malotinho diz: "Separe os seus 20% de economia assim que o dinheiro cair na sua mão. Se você deixar para guardar só o que sobrar no fim do mês, adivinha: não vai sobrar nada!"',
    moeditoChallenge: 'Pronto para testar seus conhecimentos em Orçamento e Planejamento?'
  },
  {
    id: 'aula-poupanca-juros',
    categoryId: 'poupanca',
    title: 'Poupança e a Mágica dos Juros Compostos',
    subtitle: 'Como fazer o seu dinheiro trabalhar para você através do tempo',
    readTime: '4 min',
    tag: 'Poupança & Investimentos',
    intro:
      'Albert Einstein chamava os juros compostos de "a oitava maravilha do mundo". Quem entende ganha com eles; quem não entende, paga juros para os outros.',
    sections: [
      {
        title: '1. O que são juros afinal?',
        content:
          'Juros são o "aluguel" do dinheiro. Quando você guarda seu dinheiro em uma conta que rende juros (como o Tesouro Direto ou CDB), a instituição te paga um bônus por deixar seu dinheiro lá.',
        practicalExample:
          'Nos juros simples, R$ 100 rendendo 10% todo ano rendem R$ 10 fixos. Nos juros compostos, no segundo ano rende sobre R$ 110 (R$ 11), no terceiro sobre R$ 121, criando um efeito bola de neve!'
      },
      {
        title: '2. Por que começar jovem é sua maior vantagem?',
        content:
          'O ingrediente mais importante dos juros compostos não é a quantidade de dinheiro que você tem hoje, mas sim o TEMPO.',
        practicalExample:
          'Quem guarda R$ 50 por mês dos 14 aos 25 anos terá muito mais dinheiro do que quem começa aos 35 guardando o dobro, porque o tempo multiplicou os juros por anos a fio.'
      },
      {
        title: '3. A Reserva de Emergência',
        content:
          'Antes de pensar em compras grandes, todo mundo precisa de uma "almofada de segurança": um valor guardado em local seguro e fácil de resgatar para imprevistos (um celular que quebrou, um remédio ou conserto urgente).'
      }
    ],
    malotinhoTip:
      'Malotinho diz: "Meta sem prazo é só um sonho solto. Em vez de dizer \'quero comprar um tênis\', diga: \'quero um tênis de R$ 180 e vou guardar R$ 30 por mês durante 6 meses\'."',
    moeditoChallenge: 'Que tal encarar o quiz de Poupança e Objetivos agora?'
  },
  {
    id: 'aula-consumo-consciente',
    categoryId: 'consumo',
    title: 'Consumo Consciente vs. Compras por Impulso',
    subtitle: 'Aprenda a controlar o desejo imediato e valorizar seu esforço',
    readTime: '3 min',
    tag: 'Comportamento',
    intro:
      'Sabia que as lojas e redes sociais contratam psicólogos e cientistas de dados só para descobrir como fazer você comprar sem pensar?',
    sections: [
      {
        title: '1. A Regra das 24 Horas',
        content:
          'Quando sentir aquela vontade incontrolável de comprar algo online ou na vitrine, espere 24 horas antes de passar o cartão ou pagar o Pix.',
        practicalExample:
          'Em mais de 70% dos casos, no dia seguinte a empolgação passageira já diminuiu e você percebe que nem precisava daquilo de verdade.'
      },
      {
        title: '2. A ilusão das promoções ("Tudo pela Metade")',
        content:
          'Ver um produto com etiqueta vermelha de "50% OFF" ativa uma área no nosso cérebro que odeia perder oportunidades.',
        practicalExample:
          'Lembre-se sempre: se uma jaqueta custa R$ 200 e está por R$ 100, mas você não precisava de jaqueta, você NÃO economizou R$ 100. Você gastou R$ 100 à toa!'
      },
      {
        title: '3. Custo por uso: a conta inteligente',
        content:
          'Um casaco de R$ 120 que você usa durante 3 anos todos os dias custa centavos por uso. Uma blusinha da moda de R$ 40 que você usa uma única vez e larga no armário custou caríssimo!'
      }
    ],
    malotinhoTip:
      'Malotinho diz: "Antes de pagar, faça as 3 perguntas mágicas: Eu realmente preciso disso? Eu tenho dinheiro à vista agora? Posso esperar uma semana para decidir?"',
    moeditoChallenge: 'Teste seu autocontrole e bom senso no quiz de Consumo Consciente!'
  },
  {
    id: 'aula-inflacao-moeda',
    categoryId: 'educacao',
    title: 'Por Que o Dinheiro Perde Valor? A Inflação Explicada',
    subtitle: 'Entenda como o poder de compra muda e por que guardar dinheiro debaixo do colchão é ruim',
    readTime: '4 min',
    tag: 'Economia Básica',
    intro:
      'Já ouviu seus pais ou avós dizendo que "antigamente com 1 real dava para comprar um monte de pães e doces"? Isso não é saudosismo, é economia em ação!',
    sections: [
      {
        title: '1. O que é Inflação?',
        content:
          'A inflação é a subida contínua do nível de preços de produtos e serviços em um país. Quando a inflação sobe, o mesmo dinheiro passa a comprar menos coisas.',
        practicalExample:
          'Se um pacote de figurinhas custava R$ 2,00 no ano passado e hoje custa R$ 2,50, seu poder de compra diminuiu para aquele item.'
      },
      {
        title: '2. O perigo de guardar dinheiro parado no cofrinho de gesso',
        content:
          'Guardar notas de papel na gaveta por anos faz seu dinheiro "encolher" silenciosamente. Os R$ 100 que você guardou continuam sendo R$ 100 no papel, mas comem menos comida e compram menos coisas no futuro.',
        practicalExample:
          'Por isso, o dinheiro poupado deve ser colocado em investimentos seguros que rendam pelo menos a inflação, mantendo seu poder de compra sempre protegido!'
      },
      {
        title: '3. O que são Ativos e Passivos?',
        content:
          'Ativo é tudo aquilo que coloca dinheiro no seu bolso ao longo do tempo (investimentos, títulos, negócios). Passivo é aquilo que tira dinheiro do seu bolso (dívidas, compras que geram despesas contínuas).'
      }
    ],
    malotinhoTip:
      'Malotinho diz: "Dinheiro parado dorme no ponto e a inflação engole. Faça seu dinheiro se movimentar em boas aplicações educativas!"',
    moeditoChallenge: 'Desafie seus conhecimentos no quiz de Educação Financeira!'
  }
];
