const CHAVE = "abastecimentos";

let abastecimentos = [];
let indiceEdicao = -1;

const splash = document.getElementById("splash");
const home = document.getElementById("home");
const modal = document.getElementById("modal");

const temaEscuro = document.getElementById("temaEscuro");
const btnEntrar = document.getElementById("btnEntrar");
const btnAdicionar = document.getElementById("btnAdicionar");
const btnFecharModal = document.getElementById("btnFecharModal");

const formAbastecimento = document.getElementById("formAbastecimento");
const listaAbastecimentos = document.getElementById("listaAbastecimentos");

const tituloModal = document.getElementById("tituloModal");
const btnSalvar = document.getElementById("btnSalvar");

const campoData = document.getElementById("data");
const campoCombustivel = document.getElementById("combustivel");
const campoLitros = document.getElementById("litros");
const campoValorPago = document.getElementById("valorPago");
const campoQuilometragem = document.getElementById("quilometragem");

carregarDados();
carregarTema();
atualizarTela();

temaEscuro.addEventListener("change", () => {
    document.body.classList.toggle("escuro", temaEscuro.checked);
    localStorage.setItem("temaEscuro", temaEscuro.checked);
});

btnEntrar.addEventListener("click", () => {
    splash.classList.add("escondido");
    home.classList.remove("escondido");
});

btnAdicionar.addEventListener("click", () => {
    abrirCadastro();
});

btnFecharModal.addEventListener("click", () => {
    fecharModal();
});

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        fecharModal();
    }
});

formAbastecimento.addEventListener("submit", (event) => {
    event.preventDefault();
    salvarAbastecimento();
});

function carregarDados() {
    const dados = localStorage.getItem(CHAVE);

    if (dados) {
        abastecimentos = JSON.parse(dados);
    }
}

function salvarDados() {
    localStorage.setItem(CHAVE, JSON.stringify(abastecimentos));
}

function carregarTema() {
    const tema = localStorage.getItem("temaEscuro");

    if (tema === "true") {
        temaEscuro.checked = true;
        document.body.classList.add("escuro");
    }
}

function atualizarTela() {
    atualizarLista();
    atualizarMedias();
}

function atualizarLista() {
    listaAbastecimentos.innerHTML = "";

    if (abastecimentos.length === 0) {
        listaAbastecimentos.innerHTML = `
            <div class="lista-vazia">
                Nenhum abastecimento cadastrado.
            </div>
        `;

        return;
    }

    abastecimentos.forEach((abastecimento, indice) => {
        const item = document.createElement("div");

        item.className = "item";

        item.innerHTML = `
            <div class="item-informacoes">
                <div class="item-data">
                    ${abastecimento.data}
                </div>

                <div class="item-detalhes">
                    <span class="item-detalhe">
                        ${abastecimento.combustivel}
                    </span>

                    <span class="item-detalhe">
                        ${formatarNumero(abastecimento.litros)} L
                    </span>

                    <span class="item-detalhe">
                        R$ ${formatarNumero(abastecimento.valorPago)}
                    </span>

                    <span class="item-detalhe">
                        ${formatarNumero(abastecimento.quilometragem)} km
                    </span>
                </div>
            </div>

            <button class="btn-excluir">🗑</button>
        `;

        item.addEventListener("click", () => {
            editarAbastecimento(indice);
        });

        const btnExcluir = item.querySelector(".btn-excluir");

        btnExcluir.addEventListener("click", (event) => {
            event.stopPropagation();
            excluirAbastecimento(indice);
        });

        listaAbastecimentos.appendChild(item);
    });
}

function atualizarMedias() {
    const precoMedio = calcularPrecoMedio();
    const consumoMedio = calcularConsumoMedio();

    document.getElementById("precoMedio").textContent =
        `R$ ${precoMedio.toFixed(2).replace(".", ",")}/L`;

    document.getElementById("consumoMedio").textContent =
        `${consumoMedio.toFixed(2).replace(".", ",")} km/L`;
}

function calcularPrecoMedio() {
    if (abastecimentos.length === 0) {
        return 0;
    }

    let totalLitros = 0;
    let totalPago = 0;

    abastecimentos.forEach((abastecimento) => {
        totalLitros += Number(abastecimento.litros);
        totalPago += Number(abastecimento.valorPago);
    });

    if (totalLitros === 0) {
        return 0;
    }

    return totalPago / totalLitros;
}

function calcularConsumoMedio() {
    if (abastecimentos.length < 2) {
        return 0;
    }

    let totalConsumo = 0;
    let quantidadeConsumos = 0;

    for (let i = 1; i < abastecimentos.length; i++) {
        const distancia =
            Number(abastecimentos[i].quilometragem) -
            Number(abastecimentos[i - 1].quilometragem);

        const litros = Number(abastecimentos[i].litros);

        if (distancia > 0 && litros > 0) {
            totalConsumo += distancia / litros;
            quantidadeConsumos++;
        }
    }

    if (quantidadeConsumos === 0) {
        return 0;
    }

    return totalConsumo / quantidadeConsumos;
}

function abrirCadastro() {
    indiceEdicao = -1;

    tituloModal.textContent = "Novo abastecimento";
    btnSalvar.textContent = "Cadastrar";

    formAbastecimento.reset();

    modal.classList.remove("escondido");
}

function editarAbastecimento(indice) {
    indiceEdicao = indice;

    const abastecimento = abastecimentos[indice];

    tituloModal.textContent = "Alterar abastecimento";
    btnSalvar.textContent = "Salvar";

    campoData.value = abastecimento.data;
    campoCombustivel.value = abastecimento.combustivel;
    campoLitros.value = abastecimento.litros;
    campoValorPago.value = abastecimento.valorPago;
    campoQuilometragem.value = abastecimento.quilometragem;

    modal.classList.remove("escondido");
}

function salvarAbastecimento() {
    const data = campoData.value;
    const combustivel = campoCombustivel.value;
    const litros = Number(campoLitros.value);
    const valorPago = Number(campoValorPago.value);
    const quilometragem = Number(campoQuilometragem.value);

    if (
        data === "" ||
        combustivel === "" ||
        litros <= 0 ||
        valorPago <= 0 ||
        quilometragem < 0
    ) {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    const abastecimento = {
        data: data,
        combustivel: combustivel,
        litros: litros,
        valorPago: valorPago,
        quilometragem: quilometragem
    };

    if (indiceEdicao === -1) {
        abastecimentos.push(abastecimento);
    } else {
        abastecimentos[indiceEdicao] = abastecimento;
    }

    salvarDados();
    atualizarTela();
    fecharModal();
}

function excluirAbastecimento(indice) {
    const confirmar = confirm(
        "Confirma a exclusão deste abastecimento?"
    );

    if (!confirmar) {
        return;
    }

    abastecimentos.splice(indice, 1);

    salvarDados();
    atualizarTela();
}

function fecharModal() {
    modal.classList.add("escondido");

    indiceEdicao = -1;

    formAbastecimento.reset();
}

function formatarNumero(numero) {
    return Number(numero).toFixed(2).replace(".", ",");
}
