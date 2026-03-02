// ══════════════════════════════════════════════════════
//  ObraFácil — valor.js
//  Responsável por: itens, localStorage, PDF e modais
// ══════════════════════════════════════════════════════

// ── Carrega dados salvos ou começa do zero
let items = [];
try {
  items = JSON.parse(localStorage.getItem('obrafacil_items') || '[]');
} catch (e) {
  items = [];
}

// ────────────────────────────────────────
//  PERSISTÊNCIA
// ────────────────────────────────────────

function saveItems() {
  localStorage.setItem('obrafacil_items', JSON.stringify(items));
}

// ────────────────────────────────────────
//  FORMATAÇÃO
// ────────────────────────────────────────

function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ────────────────────────────────────────
//  ENDEREÇO DA OBRA
// ────────────────────────────────────────

function saveAddress() {
  const rua    = document.getElementById('addr-rua').value.trim();
  const bairro = document.getElementById('addr-bairro').value.trim();
  const cep    = document.getElementById('addr-cep').value.trim();
  const cidade = document.getElementById('addr-cidade').value.trim();

  if (!rua || !bairro || !cep || !cidade) {
    showAddrStatus('⚠️ Preencha todos os campos do endereço.', '#c0392b');
    return;
  }

  const address = { rua, bairro, cep, cidade };
  localStorage.setItem('obrafacil_address', JSON.stringify(address));
  showAddrStatus('✅ Endereço salvo com sucesso!', '#2a7a2a');
}

function loadAddress() {
  try {
    const saved = JSON.parse(localStorage.getItem('obrafacil_address') || 'null');
    if (!saved) return;
    document.getElementById('addr-rua').value    = saved.rua    || '';
    document.getElementById('addr-bairro').value = saved.bairro || '';
    document.getElementById('addr-cep').value    = saved.cep    || '';
    document.getElementById('addr-cidade').value = saved.cidade || '';
  } catch (e) {}
}

function getAddress() {
  try {
    return JSON.parse(localStorage.getItem('obrafacil_address') || 'null');
  } catch (e) { return null; }
}

function showAddrStatus(msg, color) {
  const el = document.getElementById('addr-status');
  el.textContent = msg;
  el.style.color = color;
  setTimeout(() => { el.textContent = ''; }, 3500);
}

// Máscara automática de CEP: 00000-000
document.addEventListener('DOMContentLoaded', () => {
  const cepInput = document.getElementById('addr-cep');
  if (cepInput) {
    cepInput.addEventListener('input', () => {
      let v = cepInput.value.replace(/\D/g, '').substring(0, 8);
      if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5);
      cepInput.value = v;
    });
  }
  loadAddress();
});

// ────────────────────────────────────────
// ────────────────────────────────────────

function addItem() {
  const category = document.getElementById('category').value;
  const material = document.getElementById('material').value.trim();
  const qty      = parseFloat(document.getElementById('qty').value);
  const unit     = document.getElementById('unit').value;
  const price    = parseFloat(document.getElementById('price').value);

  if (!material)        { alert('Informe o material ou serviço.');  return; }
  if (!qty || qty <= 0) { alert('Informe uma quantidade válida.');   return; }
  if (!price || price <= 0) { alert('Informe um preço válido.');     return; }

  items.push({ id: Date.now(), category, material, qty, unit, price });
  saveItems();
  renderList();
  clearForm();
}

// ────────────────────────────────────────
//  LIMPAR FORMULÁRIO
// ────────────────────────────────────────

function clearForm() {
  document.getElementById('material').value = '';
  document.getElementById('qty').value      = '';
  document.getElementById('price').value    = '';
}

// ────────────────────────────────────────
//  REMOVER ITEM
// ────────────────────────────────────────

function removeItem(id) {
  items = items.filter(i => i.id !== id);
  saveItems();
  renderList();
}

// ────────────────────────────────────────
//  RENDERIZAR LISTA
// ────────────────────────────────────────

function renderList() {
  const listEl  = document.getElementById('list');
  const totalEl = document.getElementById('total');

  if (items.length === 0) {
    listEl.innerHTML = '<p class="empty-msg">Nenhum item adicionado ainda.</p>';
    totalEl.textContent = 'Total: R$ 0,00';
    return;
  }

  let total = 0;

  listEl.innerHTML = items.map(item => {
    const subtotal = item.qty * item.price;
    total += subtotal;
    return `
      <div class="item-row">
        <div class="item-info">
          <span class="item-name">${item.material}</span>
          <span class="item-category">[${item.category}]</span><br>
          <span class="item-detail">
            ${item.qty} ${item.unit || 'un'} &times; ${formatBRL(item.price)}
            = <span class="item-subtotal">${formatBRL(subtotal)}</span>
          </span>
        </div>
        <button class="btn-remove" onclick="removeItem(${item.id})" title="Remover item">✕</button>
      </div>`;
  }).join('');

  totalEl.textContent = 'Total: ' + formatBRL(total);
}

// ────────────────────────────────────────
//  LIMPAR TUDO
// ────────────────────────────────────────

function clearAll() {
  if (!confirm('Deseja realmente limpar todos os itens?')) return;
  items = [];
  saveItems();
  renderList();
}

// ────────────────────────────────────────
//  EXPORTAR PDF
// ────────────────────────────────────────

function exportPDF() {
  if (items.length === 0) {
    alert('Adicione itens antes de exportar.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // — Cabeçalho —
  doc.setFillColor(26, 26, 26);
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Obra Fácil — Orçamento da Obra', 14, 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(180, 180, 180);
  const hoje = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  });
  doc.text('Emitido em: ' + hoje, 14, 25);

  // — Endereço da obra (se cadastrado) —
  let y = 38;
  const addr = getAddress();
  if (addr && addr.rua) {
    doc.setFillColor(245, 240, 235);
    doc.rect(14, y, 182, 14, 'F');
    doc.setDrawColor(216, 207, 197);
    doc.rect(14, y, 182, 14, 'S');
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Local da Obra:', 17, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`${addr.rua}  —  ${addr.bairro}  —  ${addr.cidade}  —  CEP: ${addr.cep}`, 17, y + 11);
    y += 20;
  } else {
    y += 4;
  }

  // — Cabeçalho da tabela —
  doc.setFillColor(232, 87, 10);
  doc.rect(14, y, 182, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Categoria',  16, y + 5.5);
  doc.text('Material',   50, y + 5.5);
  doc.text('Qtd',       112, y + 5.5);
  doc.text('Unid.',     126, y + 5.5);
  doc.text('Unit.',     148, y + 5.5);
  doc.text('Subtotal',  196, y + 5.5, { align: 'right' });

  // — Linhas da tabela —
  y += 10;
  let total = 0;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  items.forEach((item, idx) => {
    const subtotal = item.qty * item.price;
    total += subtotal;

    // fundo zebrado
    if (idx % 2 === 0) {
      doc.setFillColor(249, 246, 242);
      doc.rect(14, y - 1, 182, 8, 'F');
    }

    doc.setTextColor(60, 60, 60);
    doc.text(item.category,                     16, y + 5);
    doc.text(item.material.substring(0, 28),    50, y + 5);
    doc.text(String(item.qty),                 112, y + 5);
    doc.text(item.unit || 'un',                126, y + 5);
    doc.text(formatBRL(item.price),            148, y + 5);
    doc.text(formatBRL(subtotal),              196, y + 5, { align: 'right' });

    y += 9;

    // nova página se necessário
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  // — Total geral —
  y += 4;
  doc.setFillColor(26, 26, 26);
  doc.rect(14, y, 182, 11, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL GERAL:', 16, y + 7.5);
  doc.text(formatBRL(total), 196, y + 7.5, { align: 'right' });

  doc.save('orcamento-obrafacil.pdf');
}

// ────────────────────────────────────────
//  WHATSAPP — CONTATO
// ────────────────────────────────────────

function enviarWhatsApp() {
  const nome = document.getElementById('contato-nome').value.trim();
  const msg  = document.getElementById('contato-msg').value.trim();

  if (!nome) { alert('Por favor, informe seu nome.'); return; }
  if (!msg)  { alert('Por favor, escreva sua mensagem.'); return; }

  const numero = '5562996170120';
  const texto  = `Olá! Sou *${nome}* e entrei em contato pelo site *Obra Fácil Orçamento*.\n\n${msg}`;
  const url    = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

  window.open(url, '_blank');
  closeModal('modal-contato');

  // Limpa os campos após envio
  document.getElementById('contato-nome').value = '';
  document.getElementById('contato-msg').value  = '';
}

// ────────────────────────────────────────
// ────────────────────────────────────────

function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

// Fechar clicando fora do modal
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// Fechar com Esc
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
  }
});

// ────────────────────────────────────────
//  INICIALIZAÇÃO
// ────────────────────────────────────────
renderList();
