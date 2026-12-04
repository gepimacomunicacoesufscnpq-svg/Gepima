import type { AppStore, Question } from '../types/app'

export const INITIAL_QUESTIONS:Question[]=[
{id:'d1',skill:'Vocativo',q:'Qual versão resolve melhor a mensagem: “professor posso entregar amanhã”',opts:['Professor posso entregar amanhã.','Professor, posso entregar amanhã?','Professor posso entregar amanhã?'],a:1,why:'A vírgula marca o vocativo “Professor” e a interrogação mostra que se trata de um pedido.'},
{id:'d2',skill:'Ambiguidade',q:'Qual frase muda o sentido de “não quero você aqui”?',opts:['Não quero você aqui.','Não, quero você aqui.','Não quero, você aqui.'],a:1,why:'A vírgula após “Não” faz a palavra funcionar como resposta à ideia anterior; depois, afirma-se que a presença da pessoa é desejada.'},
{id:'d3',skill:'Urgência',q:'Qual pontuação comunica melhor um alerta?',opts:['Cuidado! O ônibus está vindo.','Cuidado, o ônibus está vindo?','Cuidado o ônibus está vindo'],a:0,why:'A exclamação reforça o alerta e o ponto final separa a informação seguinte.'},
{id:'d4',skill:'Enumeração',q:'Qual versão organiza melhor a lista?',opts:['Compre pão leite queijo e frutas.','Compre pão, leite, queijo e frutas.','Compre pão leite, queijo e frutas?'],a:1,why:'As vírgulas separam os itens da enumeração e facilitam a leitura.'},
{id:'d5',skill:'Fala citada',q:'Qual versão marca uma fala reproduzida?',opts:['Ela disse não posso apresentar hoje.','Ela disse: “Não posso apresentar hoje.”','Ela disse, não posso apresentar hoje?'],a:1,why:'Os dois-pontos introduzem a fala e as aspas indicam que o trecho reproduz a fala de outra pessoa.'},
{id:'d6',skill:'Reticências',q:'Qual versão sugere ironia ou hesitação?',opts:['Claro você lembrou do trabalho.','Claro... você lembrou do trabalho.','Claro? Você lembrou do trabalho!'],a:1,why:'As reticências podem sugerir hesitação, suspensão ou ironia, dependendo do contexto.'}
]

export const FINAL_QUESTIONS:Question[]=[
{id:'p1',skill:'Pergunta',q:'Qual versão transforma a mensagem em pergunta?',opts:['Alguém viu meu carregador azul?','Alguém viu, meu carregador azul.','Alguém viu meu carregador azul.'],a:0,why:'O ponto de interrogação explicita que a mensagem pede uma resposta.'},
{id:'p2',skill:'Condição',q:'Qual versão pontua melhor a condição?',opts:['Se terminar me avisa no grupo.','Se terminar, me avisa no grupo.','Se terminar? Me avisa no grupo.'],a:1,why:'A vírgula separa a oração condicional antecipada da oração principal.'},
{id:'p3',skill:'Contraste',q:'Qual versão marca contraste?',opts:['A atividade vale 2 pontos não 3.','A atividade vale 2 pontos, não 3.','A atividade vale, 2 pontos não 3.'],a:1,why:'A vírgula ajuda a destacar a correção/contraste entre “2 pontos” e “não 3”.'},
{id:'p4',skill:'Emoção',q:'Qual versão comunica melhor uma conquista?',opts:['Finalmente passei.','Finalmente, passei!','Finalmente? Passei.'],a:1,why:'A vírgula organiza o advérbio deslocado e a exclamação reforça a emoção da conquista.'},
{id:'p5',skill:'Formalidade',q:'Qual versão está mais adequada ao professor?',opts:['Boa tarde professora encaminho a atividade.','Boa tarde, professora. Encaminho a atividade.','Boa tarde professora? Encaminho a atividade!'],a:1,why:'A vírgula marca o vocativo e o ponto separa a saudação da informação principal.'},
{id:'p6',skill:'Clareza',q:'Qual versão separa melhor saudação, motivo e pedido?',opts:['Oi tudo bem preciso falar com você pode ser hoje.','Oi, tudo bem? Preciso falar com você. Pode ser hoje?','Oi tudo bem, preciso falar com você pode ser hoje.'],a:1,why:'A pontuação organiza três atos comunicativos diferentes: saudação, apresentação do motivo e pedido/pergunta.'}
]

export const PERCEPTION=[
'O app foi fácil de usar.',
'As conversas pareciam situações próximas da minha realidade.',
'A IA ajudou a entender o erro de pontuação.',
'Os feedbacks ajudaram a corrigir minhas mensagens.',
'Eu usaria o PontoChat novamente em outras aulas.'
]

export const EXAMPLES=[
{id:1,cat:'Escola',level:'Fácil',skill:'Vocativo e pergunta',raw:'professor posso entregar amanhã não consegui terminar',answer:'Professor, posso entregar amanhã? Não consegui terminar.',feedback:'A vírgula marca o vocativo. A interrogação transforma a primeira parte em pedido.'},
{id:2,cat:'Grupo de estudo',level:'Fácil',skill:'Pergunta',raw:'vamos estudar hoje depois da aula',answer:'Vamos estudar hoje depois da aula?',feedback:'A interrogação deixa claro que se trata de convite/pergunta.'},
{id:3,cat:'Urgência',level:'Médio',skill:'Vocativo e alerta',raw:'gente precisamos enviar agora o prazo acaba hoje',answer:'Gente, precisamos enviar agora! O prazo acaba hoje.',feedback:'A vírgula separa o chamamento; a exclamação reforça a urgência.'},
{id:4,cat:'Família',level:'Fácil',skill:'Vocativo e clareza',raw:'mae cheguei ja estou em casa',answer:'Mãe, cheguei. Já estou em casa.',feedback:'A vírgula isola o vocativo e o ponto separa duas informações.'},
{id:5,cat:'Ambiguidade',level:'Difícil',skill:'Mudança de sentido',raw:'não quero você aqui',answer:'Não, quero você aqui.',feedback:'A vírgula depois de “Não” altera completamente o sentido.'},
{id:6,cat:'Lista',level:'Médio',skill:'Enumeração',raw:'compre pão leite queijo e frutas',answer:'Compre pão, leite, queijo e frutas.',feedback:'As vírgulas separam os itens da lista.'},
{id:7,cat:'Segurança digital',level:'Fácil',skill:'Alerta',raw:'não abre esse link é golpe',answer:'Não abra esse link! É golpe.',feedback:'A exclamação reforça o alerta; o ponto separa a justificativa.'},
{id:8,cat:'Ironia',level:'Difícil',skill:'Tom e intenção',raw:'claro você lembrou do trabalho',answer:'Claro... você lembrou do trabalho.',feedback:'As reticências podem sugerir ironia ou hesitação.'},
{id:9,cat:'Formalidade',level:'Médio',skill:'Saudação e vocativo',raw:'boa tarde professora encaminho a atividade',answer:'Boa tarde, professora. Encaminho a atividade.',feedback:'A vírgula marca o vocativo; o ponto organiza a mensagem formal.'},
{id:10,cat:'Citação',level:'Difícil',skill:'Fala citada',raw:'ela disse não posso apresentar hoje',answer:'Ela disse: “Não posso apresentar hoje.”',feedback:'Dois-pontos e aspas deixam claro que há uma fala reproduzida.'},
{id:11,cat:'Convite',level:'Médio',skill:'Condição',raw:'se você quiser pode vir também',answer:'Se você quiser, pode vir também.',feedback:'A vírgula separa a condição antecipada da informação principal.'},
{id:12,cat:'Dúvida escolar',level:'Médio',skill:'Explicação e pergunta',raw:'tenho uma dúvida a prova será individual',answer:'Tenho uma dúvida: a prova será individual?',feedback:'Os dois-pontos anunciam a dúvida; a interrogação marca a pergunta.'}
]

export function freshStore():AppStore{
 return {
  users:[
   {id:'u-admin',name:'Administrador PontoChat',email:'admin@pontochat.local',password:'Admin@123',role:'admin',classId:null,active:true},
   {id:'u-teacher',name:'Profa. Helena',email:'professor@pontochat.local',password:'Professor@123',role:'teacher',classId:null,active:true},
   {id:'u-student',name:'Ana Beatriz',email:'aluno@pontochat.local',password:'Aluno@123',role:'student',classId:'c2b',active:true},
   {id:'u-student2',name:'Rafael Santos',email:'rafael@pontochat.local',password:'Aluno@123',role:'student',classId:'c2b',active:true}
  ],
  classes:[{id:'c2b',name:'2º ano B',teacherIds:['u-teacher']},{id:'c3a',name:'3º ano A',teacherIds:['u-teacher']}],
  releases:{c2b:false,c3a:false},
  attempts:{},perception:{},created:{},simulator:{},
  videos:[
   {id:'v1',title:'Vídeo PontoCast — exemplo 1',description:'Registro demonstrativo. Substitua pelo vídeo publicado no canal PontoCast.',category:'Pontuação',youtube:'',published:false,order:1,createdBy:'u-admin',createdByName:'Administrador PontoChat'},
   {id:'v2',title:'Vídeo PontoCast — exemplo 2',description:'Registro demonstrativo para testar a biblioteca de vídeos.',category:'Textualidade',youtube:'',published:false,order:2,createdBy:'u-admin',createdByName:'Administrador PontoChat'},
   {id:'v3',title:'Vídeo PontoCast — exemplo 3',description:'Registro demonstrativo para conteúdo produzido em aula.',category:'Comunicação digital',youtube:'',published:false,order:3,createdBy:'u-admin',createdByName:'Administrador PontoChat'}
  ],
  ninaChats:{},settings:{perceptionOpen:true}
 }
}
