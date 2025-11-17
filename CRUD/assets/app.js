// ======== IRONFIT - CRUD + CARRINHO ========

// -------- FUNÇÃO DE FALLBACK DE IMAGEM --------
function validarImagem(url) {
  if (!url || url.trim() === "") {
    return "https://via.placeholder.com/150";
  }
  return url;
}

// -------- CRUD DE PRODUTOS --------
const form = document.getElementById('product-form');
const listaProdutos = document.getElementById('lista-produtos');
let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let indexEdicao = null;

function salvarProdutos() {
  localStorage.setItem('produtos', JSON.stringify(produtos));
}

function renderizarProdutos() {
  if (!listaProdutos) return;
  listaProdutos.innerHTML = '';

  produtos.forEach((produto, index) => {
    const card = document.createElement('div');
    card.classList.add('product-card');
    card.innerHTML = `
      <img src="${validarImagem(produto.imagem)}" alt="${produto.nome}">
      <h3>${produto.nome}</h3>
      <p>${produto.descricao}</p>
      <p class="preco">R$ ${parseFloat(produto.preco).toFixed(2)}</p>
      <div class="actions">
        <button onclick="editarProduto(${index})"><i class="fa-solid fa-pen-to-square"></i></button>
        <button onclick="excluirProduto(${index})"><i class="fa-solid fa-trash"></i></button>
        <button onclick="adicionarAoCarrinho(${index})"><i class="fa-solid fa-cart-plus"></i></button>
      </div>
    `;
    listaProdutos.appendChild(card);
  });
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = document.getElementById('nome').value.trim();
    const descricao = document.getElementById('descricao').value.trim();
    const preco = parseFloat(document.getElementById('preco').value.trim());
    const imagem = document.getElementById('imagem').value.trim();

    if (!nome || isNaN(preco)) {
      alert('Preencha corretamente os campos obrigatórios!');
      return;
    }

    if (indexEdicao !== null) {
      produtos[indexEdicao] = { nome, descricao, preco, imagem };
      indexEdicao = null;
    } else {
      produtos.push({ nome, descricao, preco, imagem });
    }

    salvarProdutos();
    renderizarProdutos();
    form.reset();
  });
}

function editarProduto(index) {
  const p = produtos[index];
  indexEdicao = index;

  document.getElementById('nome').value = p.nome;
  document.getElementById('descricao').value = p.descricao;
  document.getElementById('preco').value = p.preco;
  document.getElementById('imagem').value = p.imagem;
}

function excluirProduto(index) {
  if (confirm('Deseja realmente excluir este produto?')) {
    produtos.splice(index, 1);
    salvarProdutos();
    renderizarProdutos();
  }
}

// -------- CARRINHO DE COMPRAS --------
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

function salvarCarrinho() {
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  atualizarContadorCarrinho();

  const listaCarrinho = document.getElementById('listaCarrinho');
  if (listaCarrinho) {
    renderizarCarrinho();
  }
}

function atualizarContadorCarrinho() {
  const contador = document.getElementById('cart-count');
  if (contador) contador.textContent = carrinho.reduce((t, item) => t + item.quantidade, 0);
}

function mostrarMensagem(texto) {
  const mensagemDiv = document.getElementById('mensagemCarrinho');
  if (!mensagemDiv) return;

  mensagemDiv.textContent = texto;
  mensagemDiv.classList.remove('hide');
  mensagemDiv.classList.add('show');

  setTimeout(() => {
    mensagemDiv.classList.remove('show');
    mensagemDiv.classList.add('hide');
  }, 3000);
}

function adicionarAoCarrinho(index) {
  const produto = produtos[index];
  carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

  const existente = carrinho.find(item => item.nome === produto.nome);

  if (existente) {
    existente.quantidade += 1;
  } else {
    carrinho.push({ ...produto, quantidade: 1 });
  }

  salvarCarrinho();
  mostrarMensagem(`${produto.nome} foi adicionado ao carrinho! ✅`);
}

function renderizarCarrinho() {
  const listaCarrinho = document.getElementById('listaCarrinho');
  const totalCarrinho = document.getElementById('totalCarrinho');
  if (!listaCarrinho) return;

  carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
  listaCarrinho.innerHTML = '';

  let total = 0;

  carrinho.forEach((item, i) => {
    total += item.preco * item.quantidade;

    const card = document.createElement('div');
    card.classList.add('product-card');
    card.innerHTML = `
      <img src="${validarImagem(item.imagem)}" alt="${item.nome}">
      <h3>${item.nome}</h3>
      <p>${item.descricao}</p>
      <p class="preco">R$ ${parseFloat(item.preco).toFixed(2)}</p>
      <div class="actions">
        <button onclick="mudarQuantidade(${i}, -1)">-</button>
        <span>${item.quantidade}</span>
        <button onclick="mudarQuantidade(${i}, 1)">+</button>
        <button onclick="removerDoCarrinho(${i})"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    listaCarrinho.appendChild(card);
  });

  totalCarrinho.innerHTML = `<h3>Total: R$ ${total.toFixed(2)}</h3>`;
}

function mudarQuantidade(i, valor) {
  carrinho[i].quantidade += valor;

  if (carrinho[i].quantidade <= 0) {
    carrinho.splice(i, 1);
  }

  salvarCarrinho();
}

function removerDoCarrinho(i) {
  carrinho.splice(i, 1);
  salvarCarrinho();
}

function finalizarCompra() {
  if (carrinho.length === 0) {
    mostrarMensagem("⚠️ Seu carrinho está vazio!");
    return;
  }

  carrinho = [];
  salvarCarrinho();

  // Redireciona para a página final
  window.location.href = "compra.html";
}


// -------- INICIALIZAÇÃO --------
document.addEventListener('DOMContentLoaded', () => {
  renderizarProdutos();
  renderizarCarrinho();
  atualizarContadorCarrinho();
});
