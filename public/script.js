const $ = id => document.getElementById(id);
const moeda = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = t => String(t ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CAMPOS_CLIENTE = [
  ["cliente_nome", "Nome", "text"],
  ["cliente_cpf", "CPF", "text"],
  ["cliente_telefone", "Telefone", "tel"],
  ["cliente_email", "E-mail", "email"],
  ["cliente_cep", "CEP", "text"],
  ["cliente_logradouro", "Rua", "text"],
  ["cliente_numero_residencia", "Número", "text"],
  ["cliente_bairro", "Bairro", "text"],
  ["cliente_cidade", "Cidade", "text"],
  ["cliente_uf", "UF", "text"]
];

const estado = { itens: [], clientes: [], comanda: new Map(), filtro: "todos", imagem: "" };

async function api(url, metodo = "GET", corpo) {
  const resp = await fetch(url, {
    method: metodo,
    headers: corpo ? { "Content-Type": "application/json" } : {},
    body: corpo ? JSON.stringify(corpo) : undefined
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(dados.erro || "Erro inesperado.");
  return dados;
}

let temporizador;
function avisar(texto, erro = false) {
  const el = $("aviso");
  el.textContent = texto;
  el.className = "aviso" + (erro ? " erro" : "");
  el.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => (el.hidden = true), 3500);
}
const tentar = fn => async (...args) => {
  try { await fn(...args); } catch (e) { avisar(e.message, true); }
};

/* ---------- Navegação ---------- */
document.querySelectorAll(".abas button").forEach(b =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".abas button").forEach(x => x.classList.toggle("ativa", x === b));
    document.querySelectorAll(".tela").forEach(t => (t.hidden = t.id !== "tela-" + b.dataset.tela));
    if (b.dataset.tela === "historico") tentar(carregarHistorico)();
    if (b.dataset.tela === "agendamento") atualizarServicosAgendamento();
  })
);

/* ---------- Carregamento ---------- */
async function carregarItens() {
  estado.itens = await api("/api/produtos");
  renderVitrine();
  renderTabelaItens();
  renderComanda();
  if (typeof atualizarServicosAgendamento === "function") atualizarServicosAgendamento();
}
async function carregarClientes() {
  estado.clientes = await api("/api/clientes");
  renderTabelaClientes();
  renderSelectClientes();
}

/* ---------- Atendimento ---------- */
function renderVitrine() {
  const lista = estado.itens.filter(i => estado.filtro === "todos" || i.produto_tipo === estado.filtro);
  $("vitrine").innerHTML = lista.length ? lista.map(i => {
    const servico = i.produto_tipo === "servico";
    const esgotado = !servico && i.produto_estoque <= 0;
    const foto = i.produto_imagem
      ? `<img src="${esc(i.produto_imagem)}" alt="">`
      : esc(i.produto_nome.charAt(0).toUpperCase());
    return `<article class="item ${i.produto_tipo}">
      <div class="foto">${foto}</div>
      <div class="corpo">
        <h3>${esc(i.produto_nome)}</h3>
        <span class="cat">${servico ? "Serviço" : "Produto"} · ${esc(i.produto_categoria)}</span>
        <span class="desc">${esc(i.produto_descricao)}</span>
        <span class="preco">${moeda(i.produto_preco)}</span>
        ${servico ? "" : `<span class="estoque ${i.produto_estoque <= 5 ? "baixo" : ""}">${esgotado ? "Esgotado" : i.produto_estoque + " em estoque"}</span>`}
        <button class="primario" data-add="${i.produto_id}" ${esgotado ? "disabled" : ""}>Adicionar à comanda</button>
      </div>
    </article>`;
  }).join("") : `<p class="vazio">Nenhum item cadastrado. Cadastre em Serviços e produtos.</p>`;
}

$("filtros").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  estado.filtro = b.dataset.filtro;
  document.querySelectorAll("#filtros button").forEach(x => x.classList.toggle("ativa", x === b));
  renderVitrine();
});

$("vitrine").addEventListener("click", e => {
  const b = e.target.closest("[data-add]");
  if (b) adicionar(Number(b.dataset.add));
});

function adicionar(id) {
  const item = estado.itens.find(i => i.produto_id === id);
  const atual = estado.comanda.get(id) || { quantidade: 0, desconto: 0 };
  if (item.produto_tipo === "produto" && atual.quantidade + 1 > item.produto_estoque) {
    return avisar(`Estoque insuficiente para "${item.produto_nome}".`, true);
  }
  atual.quantidade++;
  estado.comanda.set(id, atual);
  renderComanda();
}

function renderComanda() {
  // remove da comanda itens que deixaram de existir
  for (const id of [...estado.comanda.keys()]) {
    if (!estado.itens.some(i => i.produto_id === id)) estado.comanda.delete(id);
  }
  let total = 0;
  const html = [...estado.comanda.entries()].map(([id, c]) => {
    const i = estado.itens.find(x => x.produto_id === id);
    const valor = Math.max(0, i.produto_preco * c.quantidade - c.desconto);
    total += valor;
    return `<div class="linha-comanda">
      <span class="nome">${esc(i.produto_nome)}</span><strong>${moeda(valor)}</strong>
      <div class="controles">
        <button data-menos="${id}" aria-label="Diminuir">−</button>
        <span>${c.quantidade}</span>
        <button data-mais="${id}" aria-label="Aumentar">+</button>
        <label>Desconto R$ <input type="number" min="0" step="0.01" value="${c.desconto}" data-desc="${id}"></label>
      </div>
    </div>`;
  }).join("");
  $("comanda-itens").innerHTML = html || `<p class="vazio">Escolha serviços e produtos para começar.</p>`;
  $("comanda-total").textContent = moeda(total);
}

$("comanda-itens").addEventListener("click", e => {
  const mais = e.target.closest("[data-mais]"), menos = e.target.closest("[data-menos]");
  if (mais) adicionar(Number(mais.dataset.mais));
  if (menos) {
    const id = Number(menos.dataset.menos), c = estado.comanda.get(id);
    if (--c.quantidade <= 0) estado.comanda.delete(id);
    renderComanda();
  }
});
$("comanda-itens").addEventListener("change", e => {
  if (e.target.dataset.desc) {
    estado.comanda.get(Number(e.target.dataset.desc)).desconto = Math.max(0, Number(e.target.value) || 0);
    renderComanda();
  }
});
$("limpar").addEventListener("click", () => { estado.comanda.clear(); renderComanda(); });

function renderSelectClientes() {
  const atual = $("comanda-cliente").value;
  $("comanda-cliente").innerHTML = `<option value="">Escolha o cliente</option>` +
    estado.clientes.map(c => `<option value="${c.cliente_id}">${esc(c.cliente_nome)}</option>`).join("");
  $("comanda-cliente").value = atual;
}

$("fechar").addEventListener("click", tentar(async () => {
  if (!estado.comanda.size) throw new Error("A comanda está vazia.");
  if (!$("comanda-cliente").value) throw new Error("Escolha o cliente antes de fechar a comanda.");
  const r = await api("/api/movimentos", "POST", {
    cliente_id: Number($("comanda-cliente").value),
    items: [...estado.comanda.entries()].map(([id, c]) => ({
      produto_id: id, quantidade: c.quantidade, desconto: c.desconto
    }))
  });
  estado.comanda.clear();
  $("comanda-cliente").value = "";
  await carregarItens();
  avisar(`Comanda #${r.movimento_id} fechada: ${moeda(r.movimento_valor)}.`);
}));

/* ---------- Catálogo ---------- */
function ajustarEstoque() {
  const servico = $("item-tipo").value === "servico";
  $("item-estoque").disabled = servico;
  $("rotulo-estoque").style.opacity = servico ? .5 : 1;
  if (servico) $("item-estoque").value = 0;
}
$("item-tipo").addEventListener("change", ajustarEstoque);

function mostrarPrevia(src) {
  $("item-previa").hidden = !src;
  if (src) $("item-previa").src = src;
}

$("item-imagem").addEventListener("change", e => {
  const arquivo = e.target.files[0];
  if (!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = () => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 600 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      estado.imagem = canvas.toDataURL("image/jpeg", 0.8);
      mostrarPrevia(estado.imagem);
    };
    img.onerror = () => avisar("Não foi possível ler essa imagem.", true);
    img.src = leitor.result;
  };
  leitor.readAsDataURL(arquivo);
});

function limparFormItem() {
  $("form-item").reset();
  $("item-id").value = "";
  estado.imagem = "";
  mostrarPrevia("");
  $("item-salvar").textContent = "Cadastrar";
  $("item-cancelar").hidden = true;
  ajustarEstoque();
}
$("item-cancelar").addEventListener("click", limparFormItem);

$("form-item").addEventListener("submit", tentar(async e => {
  e.preventDefault();
  const id = $("item-id").value;
  const corpo = {
    produto_tipo: $("item-tipo").value,
    produto_nome: $("item-nome").value,
    produto_categoria: $("item-categoria").value,
    produto_preco: $("item-preco").value,
    produto_estoque: $("item-estoque").value || 0,
    produto_descricao: $("item-descricao").value,
    produto_imagem: estado.imagem
  };
  await api(id ? `/api/produtos/${id}` : "/api/produtos", id ? "PUT" : "POST", corpo);
  limparFormItem();
  await carregarItens();
  avisar(id ? "Item atualizado." : "Item cadastrado.");
}));

function renderTabelaItens() {
  $("tabela-itens").innerHTML = `<thead><tr><th></th><th>Nome</th><th>Tipo</th><th>Categoria</th>
    <th class="num">Preço</th><th class="num">Estoque</th><th></th></tr></thead><tbody>` +
    (estado.itens.map(i => `<tr>
      <td>${i.produto_imagem ? `<img class="mini" src="${esc(i.produto_imagem)}" alt="">` : ""}</td>
      <td>${esc(i.produto_nome)}</td>
      <td>${i.produto_tipo === "servico" ? "Serviço" : "Produto"}</td>
      <td>${esc(i.produto_categoria)}</td>
      <td class="num">${moeda(i.produto_preco)}</td>
      <td class="num">${i.produto_tipo === "servico" ? "—" : i.produto_estoque}</td>
      <td><div class="acoes"><button data-editar-item="${i.produto_id}">Editar</button>
        <button class="perigo" data-excluir-item="${i.produto_id}">Excluir</button></div></td>
    </tr>`).join("") || `<tr><td colspan="7" class="vazio">Nenhum item cadastrado.</td></tr>`) + "</tbody>";
}

$("tabela-itens").addEventListener("click", tentar(async e => {
  const ed = e.target.closest("[data-editar-item]"), ex = e.target.closest("[data-excluir-item]");
  if (ed) {
    const i = estado.itens.find(x => x.produto_id === Number(ed.dataset.editarItem));
    $("item-id").value = i.produto_id;
    $("item-tipo").value = i.produto_tipo;
    $("item-nome").value = i.produto_nome;
    $("item-categoria").value = i.produto_categoria;
    $("item-preco").value = i.produto_preco;
    $("item-estoque").value = i.produto_estoque;
    $("item-descricao").value = i.produto_descricao;
    estado.imagem = i.produto_imagem;
    mostrarPrevia(i.produto_imagem);
    $("item-salvar").textContent = "Salvar alterações";
    $("item-cancelar").hidden = false;
    ajustarEstoque();
    $("form-item").scrollIntoView({ behavior: "smooth" });
  }
  if (ex && confirm("Excluir este item? Ele também sai dos atendimentos já registrados.")) {
    await api(`/api/produtos/${ex.dataset.excluirItem}`, "DELETE");
    await carregarItens();
    avisar("Item excluído.");
  }
}));

/* ---------- Clientes ---------- */
$("campos-cliente").innerHTML = CAMPOS_CLIENTE.map(([k, rotulo, tipo]) =>
  `<label>${rotulo} <input id="${k}" type="${tipo}" required ${k === "cliente_uf" ? 'maxlength="2"' : ""}></label>`
).join("");

function limparFormCliente() {
  $("form-cliente").reset();
  $("cliente-id").value = "";
  $("cliente-salvar").textContent = "Cadastrar";
  $("cliente-cancelar").hidden = true;
}
$("cliente-cancelar").addEventListener("click", limparFormCliente);

$("form-cliente").addEventListener("submit", tentar(async e => {
  e.preventDefault();
  const id = $("cliente-id").value;
  const corpo = Object.fromEntries(CAMPOS_CLIENTE.map(([k]) => [k, $(k).value]));
  await api(id ? `/api/clientes/${id}` : "/api/clientes", id ? "PUT" : "POST", corpo);
  limparFormCliente();
  await carregarClientes();
  avisar(id ? "Cliente atualizado." : "Cliente cadastrado.");
}));

function renderTabelaClientes() {
  $("tabela-clientes").innerHTML = `<thead><tr><th>Nome</th><th>Telefone</th><th>E-mail</th>
    <th>Cidade</th><th></th></tr></thead><tbody>` +
    (estado.clientes.map(c => `<tr>
      <td>${esc(c.cliente_nome)}</td><td>${esc(c.cliente_telefone)}</td>
      <td>${esc(c.cliente_email)}</td><td>${esc(c.cliente_cidade)}/${esc(c.cliente_uf)}</td>
      <td><div class="acoes"><button data-editar-cli="${c.cliente_id}">Editar</button>
        <button class="perigo" data-excluir-cli="${c.cliente_id}">Excluir</button></div></td>
    </tr>`).join("") || `<tr><td colspan="5" class="vazio">Nenhum cliente cadastrado.</td></tr>`) + "</tbody>";
}

$("tabela-clientes").addEventListener("click", tentar(async e => {
  const ed = e.target.closest("[data-editar-cli]"), ex = e.target.closest("[data-excluir-cli]");
  if (ed) {
    const c = estado.clientes.find(x => x.cliente_id === Number(ed.dataset.editarCli));
    $("cliente-id").value = c.cliente_id;
    CAMPOS_CLIENTE.forEach(([k]) => ($(k).value = c[k]));
    $("cliente-salvar").textContent = "Salvar alterações";
    $("cliente-cancelar").hidden = false;
    $("form-cliente").scrollIntoView({ behavior: "smooth" });
  }
  if (ex && confirm("Excluir este cliente? Os atendimentos dele também serão apagados do histórico.")) {
    await api(`/api/clientes/${ex.dataset.excluirCli}`, "DELETE");
    await carregarClientes();
    avisar("Cliente excluído.");
  }
}));

/* ---------- Histórico ---------- */
async function carregarHistorico() {
  const lista = await api("/api/movimentos");
  $("tabela-historico").innerHTML = `<thead><tr><th>Nº</th><th>Data</th><th>Cliente</th>
    <th>Itens</th><th class="num">Total</th></tr></thead><tbody>` +
    (lista.map(m => `<tr><td>${m.movimento_id}</td><td>${esc(m.movimento_data)}</td>
      <td>${esc(m.cliente_nome)}</td><td>${esc(m.itens)}</td>
      <td class="num">${moeda(m.movimento_valor)}</td></tr>`).join("") ||
      `<tr><td colspan="5" class="vazio">Nenhum atendimento registrado ainda.</td></tr>`) + "</tbody>";
}

/* ---------- Início ---------- */
ajustarEstoque();
tentar(async () => { await Promise.all([carregarItens(), carregarClientes()]); })();

/* ---------- Agendamento via WhatsApp ---------- */
// Configure com o telefone da barbearia, incluindo código do país e DDD, somente números.
// Exemplo de formato: 5541999999999
const WHATSAPP_BARBEARIA = "";
function abrirTela(nome) {
  document.querySelectorAll(".abas button").forEach(b => b.classList.toggle("ativa", b.dataset.tela === nome));
  document.querySelectorAll(".tela").forEach(t => t.hidden = t.id !== "tela-" + nome);
  if (nome === "agendamento") atualizarServicosAgendamento();
}
document.querySelectorAll('[data-ir-agendamento]').forEach(b => b.addEventListener('click', () => abrirTela('agendamento')));
// A navegação existente continua funcionando; sincroniza o formulário com os serviços cadastrados.
function atualizarServicosAgendamento() {
  const select = $("agenda-servico");
  const anterior = select.value;
  const servicos = estado.itens.filter(i => i.produto_tipo === "servico");
  select.innerHTML = '<option value="">Selecione um serviço</option>' + servicos.map(i =>
    `<option value="${esc(i.produto_nome)}">${esc(i.produto_nome)} — ${moeda(i.produto_preco)}</option>`).join("");
  if (servicos.some(i => i.produto_nome === anterior)) select.value = anterior;
}
const dataAgenda = $("agenda-data");
if (dataAgenda) {
  const hoje = new Date();
  const localHoje = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dataAgenda.min = localHoje;
}
$("form-agendamento").addEventListener("submit", e => {
  e.preventDefault();
  const nome = $("agenda-nome").value.trim();
  const telefone = $("agenda-telefone").value.trim();
  const servico = $("agenda-servico").value;
  const data = $("agenda-data").value;
  const hora = $("agenda-hora").value;
  if (!servico) return avisar("Cadastre e selecione um serviço para continuar.", true);
  if (data < dataAgenda.min) return avisar("Escolha uma data a partir de hoje.", true);
  const dataFormatada = new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR");
  const obs = $("agenda-obs").value.trim();
  const mensagem = `Olá! Gostaria de solicitar um agendamento na Navalha Real.\nNome: ${nome}\nMeu WhatsApp: ${telefone}\nServiço: ${servico}\nData: ${dataFormatada}\nHorário desejado: ${hora}${obs ? `\nObservação: ${obs}` : ""}\n\nAguardo a confirmação. Obrigado!`;
  if (!WHATSAPP_BARBEARIA) {
    avisar("Configure o número WHATSAPP_BARBEARIA no início da seção de agendamento do arquivo script.js.", true);
    return;
  }
  window.open(`https://wa.me/${WHATSAPP_BARBEARIA}?text=${encodeURIComponent(mensagem)}`, "_blank", "noopener,noreferrer");
});
