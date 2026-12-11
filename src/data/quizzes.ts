import { Category } from '../types/quiz';

export const QUIZ_CATEGORIES: Category[] = [
  {
    id: 'poupanca',
    title: 'Poupança e objetivos',
    description: 'Guarde para o que você quer conquistar.',
    questionCount: 5,
    approxMinutes: 3,
    iconName: 'mountain',
    questions: [
      {
        id: 101,
        question: 'Como guardar para um objetivo sem gastar toda a mesada?',
        options: [
          'Gastar primeiro e guardar o que sobrar',
          'Separar uma parte assim que receber',
          'Guardar só quando sobrar troco',
          'Esperar o fim do mês para decidir'
        ],
        correctIndex: 1,
        explanation: 'Separar uma parte logo que o dinheiro chega evita que ele acabe antes de você guardar.'
      },
      {
        id: 102,
        question: 'O que é uma reserva de emergência?',
        options: [
          'Dinheiro guardado para comprar jogos no lançamento',
          'Dinheiro guardado para imprevistos',
          'Um cartão de crédito emprestado de um amigo',
          'Gastar todo o dinheiro para não perder promoções'
        ],
        correctIndex: 1,
        explanation: 'Dinheiro guardado para imprevistos. É um dinheiro de segurança para imprevistos, como um conserto inesperado ou remédio.'
      },
      {
        id: 103,
        question: 'Você quer algo que custa R$ 90 e guarda R$ 15 por mês. Em quanto tempo consegue?',
        options: [
          '3 meses',
          '6 meses',
          '9 meses',
          '1 ano'
        ],
        correctIndex: 1,
        explanation: '6 meses. R$ 90 divididos por R$ 15 dá 6 meses. Dividir o valor pelo que você guarda mostra o prazo exato.'
      },
      {
        id: 104,
        question: 'O que acontece com o dinheiro guardado quando ele rende juros?',
        options: [
          'Diminui com o tempo por causa das taxas',
          'Cresce, porque os juros também passam a render',
          'Fica sempre com o mesmo valor exato',
          'Vira cupom de desconto em lojas parceiras'
        ],
        correctIndex: 1,
        explanation: 'Cresce, porque os juros também passam a render. Com o tempo, os juros ganham juros. Por isso começar cedo ajuda tanto.'
      },
      {
        id: 105,
        question: 'Qual destas é uma meta clara e saudável de poupança?',
        options: [
          'Querer ficar milionário na próxima semana',
          'Guardar R$ 20 por mês para a viagem da escola',
          'Comprar por impulso e pagar no cartão dos pais',
          'Guardar sem ter ideia de quanto precisa ou para o que serve'
        ],
        correctIndex: 1,
        explanation: 'Guardar R$ 20 por mês para a viagem da escola. Tem valor, frequência e motivo definidos. Isso deixa a meta fácil de acompanhar!'
      }
    ]
  },
  {
    id: 'orcamento',
    title: 'Orçamento e planejamento',
    description: 'Organize o que entra e o que sai.',
    questionCount: 5,
    approxMinutes: 3,
    iconName: 'clipboard',
    questions: [
      {
        id: 201,
        question: 'O que significa fazer um orçamento financeiro?',
        options: [
          'Anotar e planejar quanto dinheiro entra e quanto sai',
          'Comprar tudo o que quiser até o dinheiro acabar',
          'Pedir empréstimo sempre que faltar dinheiro',
          'Esconder o dinheiro embaixo do travesseiro'
        ],
        correctIndex: 0,
        explanation: 'Fazer um orçamento é ter clareza total dos seus ganhos e gastos para não ser pego de surpresa no final do mês.'
      },
      {
        id: 202,
        question: 'Se você ganha R$ 50 de mesada e gasta R$ 60 no mês, qual é o seu saldo?',
        options: [
          'Positivo em R$ 10',
          'Zerado com bônus',
          'Negativo em R$ 10 (você ficou devendo)',
          'Dobrou de valor automaticamente'
        ],
        correctIndex: 2,
        explanation: 'Quando você gasta mais do que recebe, seu saldo fica negativo! Gastar mais do que tem gera dívidas e dor de cabeça.'
      },
      {
        id: 203,
        question: 'O que é um gasto fixo?',
        options: [
          'Um sorvete que você compra quando está com calor',
          'Um gasto que se repete todo mês com valor previsível',
          'Um ingresso de cinema no final de semana',
          'Um presente de aniversário surpresa para um amigo'
        ],
        correctIndex: 1,
        explanation: 'Gastos fixos são contas previsíveis e regulares, como a mensalidade da internet ou o transporte escolar.'
      },
      {
        id: 204,
        question: 'Qual é a regra prática dos 50-30-20 que muitas pessoas usam?',
        options: [
          '50% doces, 30% jogos e 20% roupas',
          '50% necessidades, 30% desejos e 20% poupança ou investimentos',
          'Gastar 50% hoje e emprestar o resto para amigos',
          'Não anotar nada e gastar tudo em 20 dias'
        ],
        correctIndex: 1,
        explanation: 'A regra 50-30-20 ajuda a equilibrar o que é essencial (50%), o seu lazer (30%) e a construção do seu futuro (20%).'
      },
      {
        id: 205,
        question: 'Por que é importante anotar até os pequenos gastos diários?',
        options: [
          'Porque pequenos gastos somados podem virar um valor bem alto',
          'Porque o banco cancela a conta se você não anotar',
          'Não tem utilidade nenhuma, só gasta tempo',
          'Para poder cobrar dos seus amigos depois'
        ],
        correctIndex: 0,
        explanation: 'Aquele lanchinho de R$ 5 todo dia dá R$ 150 no mês! Os pequenos vazamentos financeiros podem esvaziar seu bolso sem você notar.'
      }
    ]
  },
  {
    id: 'educacao',
    title: 'Educação financeira',
    description: 'Dinheiro, juros e inflação sem complicação.',
    questionCount: 5,
    approxMinutes: 3,
    iconName: 'coin',
    questions: [
      {
        id: 301,
        question: 'O que é a inflação?',
        options: [
          'Quando as notas de dinheiro ficam maiores no bolso',
          'O aumento geral e contínuo dos preços das coisas ao longo do tempo',
          'Uma taxa que você ganha quando guarda dinheiro no cofrinho',
          'O desconto que a loja dá na Black Friday'
        ],
        correctIndex: 1,
        explanation: 'Inflação é a subida média dos preços. Com ela, a mesma quantia de dinheiro compra menos coisas do que comprava antes.'
      },
      {
        id: 302,
        question: 'Qual é a diferença entre juros simples e juros compostos?',
        options: [
          'Juros compostos rendem juros sobre juros, fazendo o bolo crescer mais rápido',
          'Juros simples são cobrados em moeda estrangeira',
          'Não há diferença alguma, são apenas nomes antigos',
          'Juros compostos são proibidos para menores de idade'
        ],
        correctIndex: 0,
        explanation: 'Nos juros compostos, o rendimento de cada período se soma ao valor total para render ainda mais no próximo período (o efeito bola de neve do bem)!'
      },
      {
        id: 303,
        question: 'Cartão de crédito é dinheiro grátis?',
        options: [
          'Sim, você pode comprar sem nunca precisar pagar nada',
          'Não! É um empréstimo do banco que você terá que pagar na fatura',
          'Sim, desde que a compra seja feita pela internet',
          'Depende da cor do cartão do banco'
        ],
        correctIndex: 1,
        explanation: 'Cartão de crédito é dinheiro emprestado. Se você não pagar a fatura em dia, os juros cobrados são uns dos mais caros do mercado!'
      },
      {
        id: 304,
        question: 'O que significa ter poder de compra?',
        options: [
          'A força física para carregar muitas sacolas no shopping',
          'A quantidade de bens e serviços que seu dinheiro consegue comprar',
          'O limite do cartão de crédito de quem tem muito dinheiro',
          'Um superpoder secreto dos bancários'
        ],
        correctIndex: 1,
        explanation: 'Poder de compra é quanto o seu dinheiro realmente vale na prática ao adquirir produtos e serviços no dia a dia.'
      },
      {
        id: 305,
        question: 'O que é um ativo financeiro?',
        options: [
          'Uma dívida que você precisa pagar correndo',
          'Algo que você adquire e coloca dinheiro no seu bolso (rendimento)',
          'Uma compra por impulso que você se arrepende',
          'Um bilhete de loteria que ainda não foi sorteado'
        ],
        correctIndex: 1,
        explanation: 'Ativos são coisas que colocam dinheiro no seu bolso (como investimentos que rendem). Já passivos tiram dinheiro do seu bolso!'
      }
    ]
  },
  {
    id: 'consumo',
    title: 'Consumo consciente',
    description: 'Pense antes de comprar.',
    questionCount: 5,
    approxMinutes: 3,
    iconName: 'tag',
    questions: [
      {
        id: 401,
        question: 'Qual é a diferença entre "necessidade" e "desejo"?',
        options: [
          'Necessidade é essencial para viver; desejo é algo que queremos, mas podemos esperar',
          'Desejo é obrigatório e necessidade é opcional',
          'São sinônimos exatos, não há diferença alguma',
          'Necessidade só os adultos têm, crianças só têm desejos'
        ],
        correctIndex: 0,
        explanation: 'Comida, saúde e moradia são necessidades. Um tênis novo de marca ou um acessório no jogo são desejos legítimos, mas que podem ser planejados.'
      },
      {
        id: 402,
        question: 'Você vê um produto em promoção com "50% de desconto", mas você não precisa dele. O que fazer?',
        options: [
          'Comprar imediatamente porque metade do preço é sempre lucro',
          'Esperar e não comprar, porque o maior desconto é não gastar o que não precisa',
          'Pedir dinheiro emprestado para comprar dois',
          'Comprar para guardar em uma caixa fechada'
        ],
        correctIndex: 1,
        explanation: 'Como diz o bom senso financeiro: se você não precisa, comprar com 50% de desconto não é economizar 50%, é gastar 50% à toa!'
      },
      {
        id: 403,
        question: 'O que é a regra das 24 horas antes de comprar por impulso?',
        options: [
          'Gastar todo o seu dinheiro em até 24 horas após receber',
          'Esperar 24 horas para ver se você ainda realmente quer e precisa daquele item',
          'Ficar 24 horas sem comer para poder comprar o que quiser',
          'Pagar o produto em 24 parcelas'
        ],
        correctIndex: 1,
        explanation: 'A emoção do momento passa! Esperar um dia esfria o impulso e evita compras das quais você se arrependeria depois.'
      },
      {
        id: 404,
        question: 'Como a publicidade nas redes sociais costuma influenciar nossos gastos?',
        options: [
          'Criando a sensação de que precisamos daquilo com urgência para sermos felizes',
          'Mostrando apenas informações técnicas neutras e desinteressadas',
          'Nos convencendo a guardar mais dinheiro no banco',
          'Não tem nenhuma influência nas decisões de compra'
        ],
        correctIndex: 0,
        explanation: 'Anúncios usam gatilhos de urgência e pertencimento. Saber reconhecer isso nos ajuda a tomar decisões mais conscientes e livres!'
      },
      {
        id: 405,
        question: 'Qual atitude representa um consumidor consciente?',
        options: [
          'Trocar de celular todo ano só para ter a versão mais recente',
          'Pesquisar preços, avaliar o custo-benefício e cuidar bem das coisas que já possui',
          'Comprar sempre o produto mais caro para impressionar os colegas',
          'Jogar fora roupas boas só porque a estação mudou'
        ],
        correctIndex: 1,
        explanation: 'Consumo consciente valoriza o dinheiro, o esforço para conquistá-lo e o planeta, aproveitando ao máximo o que já temos.'
      }
    ]
  }
];

