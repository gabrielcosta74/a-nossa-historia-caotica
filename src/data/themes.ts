import type { ThemeOption } from '../types/game';

export const THEMES: ThemeOption[] = [
    {
        id: 'casamento_desastroso',
        title: 'O Casamento Desastroso',
        description: 'Um evento que deveria ser perfeito, mas tudo ocorreu da pior forma.',
        drawTargets: [
            '[P1] vestido(a) com um saco do lixo no altar',
            '[P2] a deixar cair o bolo de casamento e a chorar',
            '[P1] a fugir da igreja a correr de um enxame de abelhas',
            '[P2] a lutar pelo buquê com um urso pardo'
        ]
    },
    {
        id: 'encontro_as_cegas',
        title: 'O Encontro às Cegas',
        description: 'Dois estranhos tentam jantar juntos, mas são interrompidos inexplicavelmente.',
        drawTargets: [
            '[P1] a encomendar Uber Eats porque o jantar correu mal',
            '[P2] vestido(a) de palhaço num restaurante chique',
            '[P1] a cuspir esparguete para a cara de [P2]',
            '[P2] a tentar fugir pela janela da casa de banho'
        ]
    },
    {
        id: 'primeiro_date_cinema',
        title: 'O Primeiro Date no Cinema',
        description: 'A tentar impressionar com cultura, mas o universo tinha outros planos.',
        drawTargets: [
            '[P1] a deitar o balde de pipocas num susto',
            '[P2] a ressonar de boca aberta na fila da frente',
            '[P1] agarrado(a) à perna de um desconhecido no escuro',
            '[P2] a chorar ao ver o anúncio no ecrã'
        ]
    },
    {
        id: 'date_parque_diversoes',
        title: 'Date no Parque de Diversões',
        description: 'Uma tentativa fofa de romantismo que acaba em pânico e adrenalina a mais.',
        drawTargets: [
            '[P1] a vomitar cor-de-rosa na montanha-russa',
            '[P2] pendurado(a) da roda gigante a pedir ajuda',
            '[P1] com algodão doce preso nos cabelos todos',
            '[P2] a roubar um peluche gigante a uma criança'
        ]
    },
    {
        id: 'jantar_em_casa',
        title: 'Jantar Romântico em Casa',
        description: 'A tentar provar que são Masterchefs, mas a cozinha discorda.',
        drawTargets: [
            '[P1] com a panela a arder no fogão',
            '[P2] a tentar abrir uma garrafa de vinho com um sapato',
            '[P1] a esconder a comida queimada debaixo do tapete',
            '[P2] a comer massa crua com cara de choro'
        ]
    },
    {
        id: 'viagem_de_carro',
        title: 'A Primeira Viagem de Carro',
        description: 'O GPS falha, o pneu fura e a culpa é sempre do outro.',
        drawTargets: [
            '[P1] a gritar com o Google Maps no meio do monte',
            '[P2] a tentar mudar um pneu com uma colher de sopa',
            '[P1] a dormir de boca aberta no lugar do pendura',
            '[P2] a ser perseguido(a) por uma vaca no meio da estrada'
        ]
    },
    {
        id: 'ida_a_praia',
        title: 'O Fim de Semana na Praia',
        description: 'A areia escalda, o sol queima e as gaivotas atacam.',
        drawTargets: [
            '[P1] vermelho(a) que nem um tomate a passar creme',
            '[P2] a fugir de uma gaivota que lhe roubou a bola de Berlim',
            '[P1] enterrado(a) na areia só com a cabeça de fora',
            '[P2] a tentar montar o guarda-sol no meio dum furacão'
        ]
    }
];
