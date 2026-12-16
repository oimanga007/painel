
const API_URL = "https://zombieback-production.up.railway.app/mensagens";

const listaMensagens = document.querySelector("#lista-mensagens");
const detalhesMensagem = document.querySelector("#detalhes-mensagem");
const totalMensagens = document.querySelector("#total-mensagens");
const contador = document.querySelector("#contador");
const ultimaAtualizacao = document.querySelector("#ultima-atualizacao");
const feedback = document.querySelector("#feedback");
const botaoAtualizar = document.querySelector("#atualizar");

let mensagens = [];
let mensagemSelecionada = null;
let buscandoMensagens = false;

// FORMATAR DATA
function formatarData(data) {
  if (!data) return "Data não informada";

  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return "Data inválida";
  }

  return dataFormatada.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// CRIAR CAMPO DE TEXTO
function criarCampo(rotulo, valor) {
  const campo = document.createElement("div");
  campo.className = "detail-field";

  const titulo = document.createElement("small");
  titulo.textContent = rotulo;

  const texto = document.createElement("p");
  texto.textContent = valor || "Não informado";

  campo.append(titulo, texto);

  return campo;
}

// CRIAR CAMPO DE TELEFONE
function criarCampoTelefone(mensagem) {
  const campo = document.createElement("div");
  campo.className = "detail-field telefone-field";

  const titulo = document.createElement("small");
  titulo.textContent = "TELEFONE";

  const conteudo = document.createElement("div");
  conteudo.className = "telefone-conteudo";

  const telefone = String(mensagem.telefone || "").replace(/\D/g, "");

  const numero = document.createElement("p");

  if (telefone.length === 11) {
    numero.textContent = telefone.replace(
      /^(\d{2})(\d{5})(\d{4})$/,
      "($1) $2-$3"
    );
  } else if (telefone.length === 10) {
    numero.textContent = telefone.replace(
      /^(\d{2})(\d{4})(\d{4})$/,
      "($1) $2-$3"
    );
  } else {
    numero.textContent = mensagem.telefone || "Não informado";
  }

  conteudo.append(numero);

  if (telefone.length === 10 || telefone.length === 11) {
    // PREPARAR NÚMERO PARA O WHATSAPP
    const numeroWhatsApp = "55" + telefone;

    // LINK DO WHATSAPP
    const linkWhatsApp = document.createElement("a");

    linkWhatsApp.href = `https://wa.me/${numeroWhatsApp}`;
    linkWhatsApp.target = "_blank";
    linkWhatsApp.rel = "noopener noreferrer";
    linkWhatsApp.textContent = "Chamar no WhatsApp";
    linkWhatsApp.className = "whatsapp-link";

    conteudo.append(linkWhatsApp);
  }

  campo.append(titulo, conteudo);

  return campo;
}

// MOSTRAR DETALHES DO CONTATO
function mostrarDetalhes(mensagem) {
  mensagemSelecionada = mensagem.id;

  detalhesMensagem.replaceChildren();

  // CABEÇALHO
  const cabecalho = document.createElement("div");
  cabecalho.className = "details-header";

  const tituloDetalhes = document.createElement("div");
  tituloDetalhes.className = "details-heading";

  const etiqueta = document.createElement("span");
  etiqueta.textContent = "DETALHES DO CONTATO";

  const nome = document.createElement("h3");
  nome.textContent = mensagem.nome || "Sem nome";

  tituloDetalhes.append(etiqueta, nome);

  // BOTÃO DE DELETAR
  const botaoDeletar = document.createElement("button");

  botaoDeletar.type = "button";
  botaoDeletar.className = "delete-button";
  botaoDeletar.textContent = "Deletar";

  botaoDeletar.addEventListener("click", () => {
    deletarMensagem(mensagem.id, botaoDeletar);
  });

  cabecalho.append(tituloDetalhes, botaoDeletar);

  detalhesMensagem.append(cabecalho);

  // INFORMAÇÕES DO CONTATO
  detalhesMensagem.append(
    criarCampo("NOME", mensagem.nome),
    criarCampo("EMPRESA", mensagem.empresa),
    criarCampo("E-MAIL", mensagem.email),
    criarCampoTelefone(mensagem),
    criarCampo("TIPO DE SITE", mensagem.tipoSite),
    criarCampo("ORÇAMENTO", mensagem.orcamento),
    criarCampo("DATA DE RECEBIMENTO", formatarData(mensagem.createdAt)),
    criarCampo("MENSAGEM", mensagem.mensagem)
  );

  renderizarLista();
}

// MOSTRAR ESTADO VAZIO
function mostrarEstadoVazio() {
  listaMensagens.replaceChildren();

  const vazio = document.createElement("div");
  vazio.className = "empty-state";

  const texto = document.createElement("p");
  texto.textContent = "Nenhuma mensagem recebida ainda.";

  vazio.append(texto);
  listaMensagens.append(vazio);

  detalhesMensagem.replaceChildren();

  const detalhesVazios = document.createElement("div");
  detalhesVazios.className = "details-empty";

  const titulo = document.createElement("h3");
  titulo.textContent = "Nenhuma mensagem selecionada";

  const descricao = document.createElement("p");
  descricao.textContent =
    "Quando alguém enviar uma mensagem, ela aparecerá aqui.";

  detalhesVazios.append(titulo, descricao);
  detalhesMensagem.append(detalhesVazios);
}

// RENDERIZAR LISTA DE MENSAGENS
function renderizarLista() {
  listaMensagens.replaceChildren();

  if (mensagens.length === 0) {
    mostrarEstadoVazio();
    return;
  }

  mensagens.forEach((mensagem, indice) => {
    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "message-item";

    if (mensagem.id === mensagemSelecionada) {
      botao.classList.add("selected");
    }

    // NUMERAÇÃO
    const numero = document.createElement("div");
    numero.className = "message-number";
    numero.textContent = String(indice + 1).padStart(2, "0");

    // INFORMAÇÕES
    const informacoes = document.createElement("div");
    informacoes.className = "message-info";

    const nome = document.createElement("strong");
    nome.textContent = mensagem.nome || "Sem nome";

    const tipoSite = document.createElement("span");
    tipoSite.textContent =
      mensagem.tipoSite || "Tipo de site não informado";

    const orcamento = document.createElement("span");
    orcamento.textContent =
      mensagem.orcamento || "Orçamento não informado";

    informacoes.append(nome, tipoSite, orcamento);

    botao.append(numero, informacoes);

    botao.addEventListener("click", () => {
      mostrarDetalhes(mensagem);
    });

    listaMensagens.append(botao);
  });
}

// ATUALIZAR INFORMAÇÕES DO PAINEL
function atualizarInformacoes() {
  totalMensagens.textContent = mensagens.length;

  contador.textContent =
    `${mensagens.length} ${
      mensagens.length === 1 ? "mensagem" : "mensagens"
    }`;

  // DATA DO PRIMEIRO CONTATO RECEBIDO
  if (mensagens.length > 0) {
    ultimaAtualizacao.textContent = formatarData(
      mensagens[mensagens.length - 1].createdAt
    );
  } else {
    ultimaAtualizacao.textContent = "Nenhum contato";
  }
}

// BUSCAR MENSAGENS NO BACKEND
async function buscarMensagens() {
  if (buscandoMensagens) return;

  buscandoMensagens = true;
  botaoAtualizar.disabled = true;

  try {
    const resposta = await fetch(API_URL);

    if (!resposta.ok) {
      throw new Error("Não foi possível buscar as mensagens.");
    }

    const dados = await resposta.json();

    if (!Array.isArray(dados)) {
      throw new Error("O backend não retornou uma lista válida.");
    }

    // ORDENAR DA MAIS ANTIGA PARA A MAIS RECENTE
    mensagens = dados.sort((a, b) => {
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

    atualizarInformacoes();

    // MANTER A MENSAGEM SELECIONADA
    const selecionada = mensagens.find(
      (mensagem) => mensagem.id === mensagemSelecionada
    );

    if (selecionada) {
      mensagemSelecionada = selecionada.id;
    } else if (mensagens.length > 0) {
      mensagemSelecionada = mensagens[0].id;
    } else {
      mensagemSelecionada = null;
    }

    renderizarLista();

    if (mensagemSelecionada) {
      const mensagemAtual = mensagens.find(
        (mensagem) => mensagem.id === mensagemSelecionada
      );

      mostrarDetalhes(mensagemAtual);
    } else {
      mostrarEstadoVazio();
    }

    feedback.textContent = "";

  } catch (erro) {
    console.error("Erro ao buscar mensagens:", erro);

    feedback.textContent =
      "Não foi possível carregar as mensagens. Verifique se o backend está funcionando.";

  } finally {
    buscandoMensagens = false;
    botaoAtualizar.disabled = false;
  }
}

// DELETAR MENSAGEM
async function deletarMensagem(id, botao) {
  const confirmar = window.confirm(
    "Você tem certeza que deseja apagar esse contato?"
  );

  if (!confirmar) return;

  botao.disabled = true;

  try {
    const resposta = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Erro ao deletar contato.");
    }

    // REMOVER DA LISTA
    mensagens = mensagens.filter(
      (mensagem) => mensagem.id !== id
    );

    mensagemSelecionada = null;

    // ATUALIZAR PAINEL
    atualizarInformacoes();

    renderizarLista();

    // MOSTRAR OUTRO CONTATO
    if (mensagens.length > 0) {
      mostrarDetalhes(mensagens[0]);
    } else {
      mostrarEstadoVazio();
    }

    feedback.textContent = "Contato deletado com sucesso!";

  } catch (erro) {
    console.error("Erro ao deletar mensagem:", erro);

    feedback.textContent =
      "Não foi possível deletar o contato.";

    botao.disabled = false;
  }
}

// ATUALIZAÇÃO MANUAL
botaoAtualizar.addEventListener("click", buscarMensagens);

// BUSCAR MENSAGENS AO ABRIR O PAINEL
buscarMensagens();

// ATUALIZAÇÃO AUTOMÁTICA A CADA 5 SEGUNDOS
setInterval(() => {
  buscarMensagens();
}, 5000);
