
import { salvarPontuacao, buscarLeaderboard } from "./script_db.js";


let carta1 = null;
let carta2 = null;
let bloqueado = false;
let paresEncontrados = 0;
const totalPares = 10;
let timer = null;
let tempo_segundos = 0;
let nomeJogador = '';


const telaInicial = document.getElementById('tela-inicial');
const telaJogo = document.getElementById('telaJogo');
const topoJogo = document.getElementById('hud');
const telaFinal = document.getElementById('tela-final');

function formatarTempo(s) {
    const min = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${min}:${sec}`;
}

async function buscarPokemonsAleatorios(quantidade) {
    const ids = new Set();
    while (ids.size < quantidade) {
        ids.add(Math.floor(Math.random() * 151) + 1);
    }
    
    try {
        const promessas = Array.from(ids).map(id => 
            fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then(res => res.json())
        );
        
        const resultados = await Promise.all(promessas);

        const pokemons = resultados.map(dados => {
            const urlImagem = dados.sprites.other['official-artwork'].front_default;
            
            const imgCache = new Image();
            imgCache.src = urlImagem;

            return {
                id: dados.id,
                name: dados.name,
                imagem: urlImagem,
                tipo: dados.types[0].type.name,
            };
        });

        return pokemons;

    } catch (error) {
        console.error('Erro ao carregar os pokemons!', error);
        return [];
    }
}

function renderizarCartas(pokemons) {
    const areaResultado = document.getElementById('cartas');
    areaResultado.innerHTML = '';
    
    const personagensEmbaralhados = [...pokemons, ...pokemons].sort(() => Math.random() - 0.5);

    personagensEmbaralhados.forEach(personagem => {
        const card = document.createElement('div');
        
        card.classList.add('card', 'card-virada'); 
        card.dataset.key = personagem.id;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-frente">
                    <img src="${personagem.imagem}" alt="${personagem.name}">
                    <h3>${personagem.name}</h3>
                    <span class="badge-tipo">${personagem.tipo}</span>
                </div>
                <div class="card-verso"></div>
            </div> 
        `;  

        areaResultado.appendChild(card);
        
        const tipagem = card.querySelector('.badge-tipo');
        switch (String(personagem.tipo)) {
            case 'grass': tipagem.style.color = '#07966A'; break;
            case 'fire': tipagem.style.color = '#DC2625'; break;
            case 'water': tipagem.style.color = '#2563EC'; break;
            case 'electric': tipagem.style.color = '#FBBF2B'; break;
            case 'normal': tipagem.style.color = '#F0F3FA'; break;
            case 'ghost': tipagem.style.color = '#4537CC'; break;
            case 'bug': tipagem.style.color = '#D0FAE6'; break;
            case 'poison': tipagem.style.color = '#A855F7'; break;
            case 'ground': tipagem.style.color = '#A66D4E'; break;
            case 'fairy': tipagem.style.color = '#F9A8D4'; break;
            case 'fighting': tipagem.style.color = '#F87171'; break;
            case 'psychic': tipagem.style.color = '#F472B6'; break;
            case 'rock': tipagem.style.color = '#A8A29E'; break;
            case 'dragon': tipagem.style.color = '#9170df'; break;
            case 'ice': tipagem.style.color = '#9DFFFA'; break;
        }
    });
}

document.getElementById('botaoIniciar').addEventListener('click', async () => {
    const inputNome = document.getElementById('nome');
    if (!inputNome.value.trim()) return;

    const botao = document.getElementById('botaoIniciar');
    const textoOriginal = botao.textContent;
    botao.textContent = "Carregando...";
    botao.disabled = true;

    nomeJogador = inputNome.value.trim();
    
    const elementoNome = document.getElementById('hud-nome');
    if (elementoNome) elementoNome.textContent = nomeJogador;
    
    const pokemons = await buscarPokemonsAleatorios(totalPares);
    
    botao.textContent = textoOriginal;
    botao.disabled = false;

    if (pokemons.length === 0) {
        alert("Não foi possível carregar os Pokémon. Tente novamente!");
        return;
    }

    renderizarCartas(pokemons);

    telaInicial.classList.add('hidden');
    telaJogo.classList.remove('hidden');
    topoJogo.classList.remove('hidden');

    if (timer) clearInterval(timer);
    timer = setInterval(() => {
        tempo_segundos++;
        document.getElementById('hud-timer').textContent = formatarTempo(tempo_segundos);
    }, 1000);
});

document.getElementById('cartas').addEventListener('click', (x) => {
    const clickedCard = x.target.closest('.card');
    
    if (bloqueado || !clickedCard || clickedCard.classList.contains('card-acertada') || clickedCard === carta1) {
        return;
    }

    if (clickedCard.classList.contains('card-virada')) {
        clickedCard.classList.remove('card-virada');
    }

    if (carta1 === null) {
        carta1 = clickedCard;
    } else {
        carta2 = clickedCard;
        bloqueado = true;

        if (carta1.dataset.key === carta2.dataset.key) {
            carta1.classList.add('card-acertada');
            carta2.classList.add('card-acertada');
            paresEncontrados++;
            document.getElementById('hud-pares').textContent = `${paresEncontrados} / ${totalPares} Pares`;
            carta1 = null;
            carta2 = null;
            bloqueado = false;
            verificarVitoria();
        } else {
            setTimeout(() => {
                carta1.classList.add('card-virada');
                carta2.classList.add('card-virada');        
                carta1 = null;
                carta2 = null;
                bloqueado = false;
            }, 1000);
        }
    }
});

function verificarVitoria() {
    if (paresEncontrados === totalPares) {
        clearInterval(timer);
        const pontuacao = Math.max(0, Math.floor(5000 - (tempo_segundos * 10)));
        let tempo_final = document.getElementById('tempo_final')
        const elementoPontos = document.getElementById('pontuacao');
        if (elementoPontos) elementoPontos.textContent = `Pontuação: ${pontuacao} pontos`;
        tempo_final.textContent = `Tempo: ${tempo_segundos}`;
        telaJogo.classList.add('hidden');
        topoJogo.classList.add('hidden');
        telaFinal.classList.remove('hidden');
        salvarJogo()
    }
}

document.getElementById('botaoReiniciar').addEventListener('click', () => {
    telaFinal.classList.add('hidden');
    telaInicial.classList.remove('hidden');
    telaJogo.classList.add('hidden');
    topoJogo.classList.add('hidden');
    
    if (timer) clearInterval(timer);
    timer = null;
    tempo_segundos = 0;
    paresEncontrados = 0;
    nomeJogador = '';
    carta1 = null;
    carta2 = null;
    bloqueado = false;

    document.getElementById('hud-timer').textContent = "00:00";
    document.getElementById('hud-pares').textContent = `0 / ${totalPares} Pares`;
    document.getElementById('nome').value = '';
    document.getElementById('cartas').innerHTML = '';
});


// // Uma única função que decide se vai Criar ou Atualizar com base no ID oculto
// async function lidarComEnvioDoFormulario(event) {
//     event.preventDefault(); // Evita que a página recarregue ao enviar o formulário

//     // Pega os valores dos inputs
//     const nome_jogador = document.getElementById('nome').value;
//     const pontuacao_jogador = document.getElementById('pontuacao').value;
//     const tempo_jogador = document.getElementById('tempo_final').value;

//     let sucesso = false;
//     let id = false;
//     // Se tem ID, é uma ATUALIZAÇÃO (UPDATE)
//     if (id) {
//         console.log("A atualizar utilizador:", { nome_jogador, pontuacao_jogador, tempo_jogador });
//         sucesso = await salvarPontuacao(nome_jogador, pontuacao_jogador, tempo_jogador);
//         if (sucesso) mostrarToast("Usuário atualizado com sucesso!", "success");
//     } 
//     // Se não tem ID, é uma CRIAÇÃO (CREATE)
//     else {
//         console.log("A criar novo utilizador:", { nome_jogador, pontuacao_jogador, tempo_jogador });
//         sucesso = await salvarPontuacao(nome_jogador, pontuacao_jogador, tempo_jogador);
//         if (sucesso) mostrarToast("Usuário cadastrado com sucesso!", "success");
//     }

//     // Tratamento de Erro Geral
//     if (!sucesso) {
//         mostrarToast("Ocorreu um erro na operação.", "error");
//         return; // Sai da função sem limpar o formulário, para a pessoa tentar de novo
//     }

//     // Se deu tudo certo, limpa o formulário e recarrega a tabela



    
// }

function salvarJogo(){
    const nome_jogador = document.getElementById('nome').value;
    const pontuacao_jogador = document.getElementById('pontuacao').value;
    const tempo_jogador = document.getElementById('tempo_final').value;

    let sucesso = false;
     let id = false;
    // Se tem ID, é uma ATUALIZAÇÃO (UPDATE)
    if (id) {
        console.log("A atualizar utilizador:", { nome_jogador, pontuacao_jogador, tempo_jogador });
        sucesso = await salvarPontuacao(nome_jogador, pontuacao_jogador, tempo_jogador);
        if (sucesso) mostrarToast("Usuário atualizado com sucesso!", "success");
    } 
    // Se não tem ID, é uma CRIAÇÃO (CREATE)
    else {
        console.log("A criar novo utilizador:", { nome_jogador, pontuacao_jogador, tempo_jogador });
        sucesso = await salvarPontuacao(nome_jogador, pontuacao_jogador, tempo_jogador);
        if (sucesso) mostrarToast("Usuário cadastrado com sucesso!", "success");
    }

    // Tratamento de Erro Geral
    if (!sucesso) {
        mostrarToast("Ocorreu um erro na operação.", "error");
        return; // Sai da função sem limpar o formulário, para a pessoa tentar de novo
    }
}