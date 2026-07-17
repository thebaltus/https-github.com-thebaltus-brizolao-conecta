// =========================================================
// Brizolão Conecta — mural digital de comunicação escolar
// Dados persistidos em localStorage (protótipo sem backend)
// =========================================================

const STORAGE_KEY = 'brizolao-conecta:avisos';
const READ_KEY = 'brizolao-conecta:lidos';

const CATEGORIA_LABEL = {
  academico: 'Acadêmico',
  administrativo: 'Administrativo',
  evento: 'Evento',
};

const DESTINATARIO_LABEL = {
  todos: 'Toda a escola',
  fundamental: 'Ensino Fundamental',
  medio: 'Ensino Médio',
};

// ---------- estado ----------
let state = {
  role: 'familia', // 'familia' | 'equipe'
  filtro: 'todos',
};

// ---------- dados de exemplo (usados apenas na primeira execução) ----------
function seedData() {
  const hoje = new Date();
  const emDias = (n) => {
    const d = new Date(hoje);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  return [
    {
      id: crypto.randomUUID(),
      titulo: 'Reunião de pais — 6º ano',
      categoria: 'evento',
      destinatario: 'fundamental',
      mensagem: 'Reunião de pais e responsáveis do 6º ano para apresentação do resultado do 2º bimestre.',
      data: emDias(4),
      autor: 'Coordenação Pedagógica',
      criadoEm: Date.now() - 1000 * 60 * 60 * 5,
    },
    {
      id: crypto.randomUUID(),
      titulo: 'Prova de Matemática remarcada',
      categoria: 'academico',
      destinatario: 'medio',
      mensagem: 'A avaliação de Matemática do 2º ano do Ensino Médio foi remarcada para a próxima segunda-feira.',
      data: emDias(2),
      autor: 'Prof. Ricardo — Matemática',
      criadoEm: Date.now() - 1000 * 60 * 60 * 20,
    },
    {
      id: crypto.randomUUID(),
      titulo: 'Entrega de documentos para rematrícula',
      categoria: 'administrativo',
      destinatario: 'todos',
      mensagem: 'A secretaria informa que os documentos para rematrícula devem ser entregues até o fim do mês.',
      data: emDias(10),
      autor: 'Secretaria Escolar',
      criadoEm: Date.now() - 1000 * 60 * 60 * 40,
    },
  ];
}

// ---------- persistência ----------
function loadAvisos() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const inicial = seedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inicial));
    return inicial;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveAvisos(avisos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(avisos));
}

function loadLidos() {
  const raw = localStorage.getItem(READ_KEY);
  try {
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLidos(lidos) {
  localStorage.setItem(READ_KEY, JSON.stringify(lidos));
}

// ---------- elementos ----------
const muralEl = document.getElementById('mural');
const agendaListEl = document.getElementById('agenda-list');
const unreadCounterEl = document.getElementById('unread-counter');
const composerEl = document.getElementById('composer');
const composerFormEl = document.getElementById('composer-form');

// ---------- render ----------
function formatarData(iso) {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

function tempoRelativo(timestamp) {
  const diffMin = Math.round((Date.now() - timestamp) / 60000);
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `há ${diffH}h`;
  const diffD = Math.round(diffH / 24);
  return `há ${diffD}d`;
}

function render() {
  const avisos = loadAvisos();
  const lidos = new Set(loadLidos());

  const filtrados = avisos
    .filter((a) => state.filtro === 'todos' || a.categoria === state.filtro)
    .sort((a, b) => b.criadoEm - a.criadoEm);

  muralEl.innerHTML = '';

  if (filtrados.length === 0) {
    const vazio = document.createElement('p');
    vazio.className = 'aviso-empty';
    vazio.textContent = 'Nenhum aviso nessa categoria por enquanto.';
    muralEl.appendChild(vazio);
  }

  filtrados.forEach((aviso, i) => {
    const card = document.createElement('article');
    card.className = 'aviso-card' + (lidos.has(aviso.id) ? '' : ' unread');
    card.style.setProperty('--tilt', `${(i % 2 === 0 ? -1 : 1) * (0.4 + (i % 3) * 0.3)}deg`);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Aviso: ${aviso.titulo}. Toque para marcar como lido.`);

    card.innerHTML = `
      <span class="aviso-tag ${aviso.categoria}">${CATEGORIA_LABEL[aviso.categoria]}</span>
      <h3 class="aviso-titulo">${escapeHtml(aviso.titulo)}</h3>
      <p class="aviso-mensagem">${escapeHtml(aviso.mensagem)}</p>
      <div class="aviso-meta">
        <span>${escapeHtml(aviso.autor)} · ${DESTINATARIO_LABEL[aviso.destinatario]}</span>
        <span>${formatarData(aviso.data)}</span>
      </div>
    `;

    const marcarComoLido = () => {
      if (!lidos.has(aviso.id)) {
        lidos.add(aviso.id);
        saveLidos([...lidos]);
        render();
      }
    };

    card.addEventListener('click', marcarComoLido);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        marcarComoLido();
      }
    });

    muralEl.appendChild(card);
  });

  renderAgenda(avisos);
  renderUnreadCounter(avisos, lidos);
}

function renderAgenda(avisos) {
  const hojeISO = new Date().toISOString().slice(0, 10);
  const proximos = avisos
    .filter((a) => a.categoria === 'evento' && a.data >= hojeISO)
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, 5);

  agendaListEl.innerHTML = '';

  if (proximos.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'agenda-empty';
    vazio.textContent = 'Nenhum evento futuro no momento.';
    agendaListEl.appendChild(vazio);
    return;
  }

  proximos.forEach((evento) => {
    const li = document.createElement('li');
    li.className = 'agenda-item';
    li.innerHTML = `
      <span class="agenda-data">${formatarData(evento.data)}</span>
      <span class="agenda-titulo">${escapeHtml(evento.titulo)}</span>
    `;
    agendaListEl.appendChild(li);
  });
}

function renderUnreadCounter(avisos, lidos) {
  const naoLidos = avisos.filter((a) => !lidos.has(a.id)).length;
  if (naoLidos > 0) {
    unreadCounterEl.hidden = false;
    unreadCounterEl.textContent = `${naoLidos} aviso${naoLidos > 1 ? 's' : ''} não lido${naoLidos > 1 ? 's' : ''}`;
  } else {
    unreadCounterEl.hidden = true;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- interações ----------
document.querySelectorAll('.role-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.role-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.role = btn.dataset.role;
    composerEl.hidden = state.role !== 'equipe';
  });
});

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.filtro = btn.dataset.filter;
    render();
  });
});

composerFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = new FormData(composerFormEl);

  const novoAviso = {
    id: crypto.randomUUID(),
    titulo: form.get('titulo').trim(),
    categoria: form.get('categoria'),
    destinatario: form.get('destinatario'),
    mensagem: form.get('mensagem').trim(),
    data: form.get('data'),
    autor: 'Equipe do Colégio Brizolão',
    criadoEm: Date.now(),
  };

  const avisos = loadAvisos();
  avisos.push(novoAviso);
  saveAvisos(avisos);

  composerFormEl.reset();
  render();
});

// ---------- inicialização ----------
render();
