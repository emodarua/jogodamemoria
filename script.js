let carta1 = null;
let carta2 = null;
let bloqueado = false;
let paresEncontrados = 0;
const totalPares = 10;
let timer = null;
let tempoDecorrido = 0;
let nomeJogador = '';

const fimDoJogo = document.getElementById('pontucao')
const telaInicial = document.getElementById('telaInicial');
const telaJogo = document.getElementById('telaJogo');
const topoJogo = document.getElementById('topoJogo');
const telaFinal = document.getElementById('telaFinal');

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

    const pokemons = [];
    for (const id of ids) {
        const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const dados = await resposta.json();

        pokemons.push({
            id: dados.id,
            name: dados.name,
            imagem: dados.sprites.other['official-artwork'].front_default,
            tipo: dados.types[0].type.name,
        });
    }
    return pokemons;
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
            <img loading="lazy" src="${personagem.imagem}" alt="${personagem.name}">
            <h3>${personagem.name}</h3>
            <span class="badge-tipo"><h3>${personagem.tipo}</h3></span>
        `;

        areaResultado.appendChild(card);
        
        const tipagem = card.querySelector('.badge-tipo');
        switch (String(personagem.tipo)) {
            case 'grass':
                tipagem.style.color = '#07966A';
                break;
            case 'fire':
                tipagem.style.color = '#DC2625';
                break;
            case 'water':
                tipagem.style.color = '#2563EC';
                break;
            case 'electric':
                tipagem.style.color = '#FBBF2B';
                break;
            case 'normal':
                tipagem.style.color = '#F0F3FA';
                break;
            case 'ghost':
                tipagem.style.color = '#4537CC';
                break;
            case 'bug':
                tipagem.style.color = '#D0FAE6';
                break;
            case 'poison':
                tipagem.style.color = '#A855F7';
                break;
            case 'ground':
                tipagem.style.color = '#A66D4E';
                break;
            case 'fairy':
                tipagem.style.color = '#F9A8D4';
                break;
            case 'fighting':
                tipagem.style.color = '#F87171';
                break;
            case 'psychic':
                tipagem.style.color = '#F472B6';
                break;
            case 'rock':
                tipagem.style.color = '#A8A29E';
                break;
            case 'dragon':
                tipagem.style.color = '#9170df';
                break;
            case 'ice':
                tipagem.style.color = '#9DFFFA';
                break;
        }
    });
}

document.getElementById('botaoIniciar').addEventListener('click', async () => {
    const inputNome = document.getElementById('nome');
    if (!inputNome.value.trim()) return;

    nomeJogador = inputNome.value.trim();
    

    const elementoNome = document.getElementById('nomeJogador');
    if (elementoNome) elementoNome.textContent = nomeJogador;
    
    telaInicial.classList.add('hidden');
    telaJogo.classList.remove('hidden');
    topoJogo.classList.remove('hidden');

    timer = setInterval(() => {
        tempoDecorrido++;
        document.getElementById('cronometro').textContent = formatarTempo(tempoDecorrido);
    }, 1000);

    const pokemons = await buscarPokemonsAleatorios(totalPares);
    renderizarCartas(pokemons);
});

document.getElementById('cartas').addEventListener('click', (x) => {
    const clickedCard = x.target.closest('.card');
    
    if (bloqueado || !clickedCard || clickedCard.classList.contains('card-acertada') || !clickedCard.classList.contains('card-virada')) {
        return;
    }

    clickedCard.classList.remove('card-virada');

    if (carta1 === null) {
        carta1 = clickedCard;
    } else {
        carta2 = clickedCard;
        bloqueado = true;

        if (carta1.dataset.key === carta2.dataset.key) {
            carta1.classList.add('card-acertada');
            carta2.classList.add('card-acertada');
            paresEncontrados++;
            document.getElementById('pares').textContent = `${paresEncontrados} / ${totalPares} Pares`;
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
        const pontuacao = Math.max(0, Math.floor(5000 - (tempoDecorrido * 10)));
        
        const elementoPontos = document.getElementById('pontuacaoFinal');
        if (elementoPontos) elementoPontos.textContent = `Pontuação: ${pontuacao}`;

        telaJogo.classList.add('hidden');
        topoJogo.classList.add('hidden');
        telaFinal.classList.remove('hidden');
    }
}

document.getElementById('botaoReiniciar').addEventListener('click', () => {
    
    telaFinal.classList.add('hidden');
    telaInicial.classList.remove('hidden');
    telaJogo.classList.add('hidden');
    topoJogo.classList.add('hidden');
    
    if (timer) clearInterval(timer);
    timer = null;
    tempoDecorrido = 0;
    paresEncontrados = 0;
    nomeJogador = '';
    carta1 = null;
    carta2 = null;
    bloqueado = false;

    document.getElementById('cronometro').textContent = "00:00";
    document.getElementById('pares').textContent = `0 / ${totalPares} Pares`;
    document.getElementById('nome').value = '';
});