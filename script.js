(() => {
  const CHAVE_TEMA = 'barbaro.tema.98';
  const CHAVE_VISITAS = 'barbaro.visitas.98';

  // 1. Seletor de tema retrô (Papel 1998 | GeoCities | CRT Verde)
  const botoesTema = Array.from(document.querySelectorAll('[data-set-tema]'));
  function aplicarTema(tema) {
    const valido = ['papel', 'geocities', 'crt'].includes(tema) ? tema : 'papel';
    document.body.setAttribute('data-tema', valido);
    for (const btn of botoesTema) {
      const ativo = btn.getAttribute('data-set-tema') === valido;
      btn.classList.toggle('ativo', ativo);
      btn.setAttribute('aria-pressed', String(ativo));
    }
    try {
      localStorage.setItem(CHAVE_TEMA, valido);
    } catch {
      // ignora em modo privado restrito
    }
  }

  let temaInicial = 'papel';
  try {
    temaInicial = localStorage.getItem(CHAVE_TEMA) || 'papel';
  } catch {
    temaInicial = 'papel';
  }
  aplicarTema(temaInicial);
  for (const btn of botoesTema) {
    btn.addEventListener('click', () => aplicarTema(btn.getAttribute('data-set-tema')));
  }

  // 2. Relógio estilo barra de status 1998 (horário de Brasília)
  const relogioEl = document.getElementById('relogio-90');
  function atualizarRelogio() {
    if (!relogioEl) return;
    try {
      const hora = new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'America/Sao_Paulo',
      }).format(new Date());
      relogioEl.textContent = `MG/BR · ${hora}`;
    } catch {
      relogioEl.textContent = 'Online · MG/BR';
    }
  }
  atualizarRelogio();
  setInterval(atualizarRelogio, 1000);

  // 3. Contador de visitas LED 7 segmentos (100% local, zero rastreadores)
  const contadorEl = document.getElementById('contador-visitas');
  if (contadorEl) {
    let n = 1998;
    try {
      const salvo = Number(localStorage.getItem(CHAVE_VISITAS));
      n = Number.isFinite(salvo) && salvo >= 1998 ? salvo + 1 : 1998;
      localStorage.setItem(CHAVE_VISITAS, String(n));
    } catch {
      n = 1998;
    }
    contadorEl.textContent = String(n).padStart(6, '0');
  }

  // 4. Copiar e-mail com 1 clique
  const btnCopiar = document.getElementById('btn-copiar-email');
  const avisoCopia = document.getElementById('aviso-copia');
  if (btnCopiar) {
    btnCopiar.addEventListener('click', async () => {
      const email = 'f.montalvao@outlook.com';
      try {
        await navigator.clipboard.writeText(email);
        if (avisoCopia) avisoCopia.textContent = '✓ E-mail f.montalvao@outlook.com copiado!';
      } catch {
        if (avisoCopia) avisoCopia.textContent = `E-mail: ${email}`;
      }
    });
  }

  // 5. Repositórios públicos ao vivo do GitHub (@barbaro-br) com fallback silencioso
  const listaReposEl = document.getElementById('lista-repos');
  const REPOS_IGNORAR = new Set(['barbaro-br', 'barbaro-br.github.io', 'evolution-api']);

  async function carregarReposGithub() {
    if (!listaReposEl) return;
    try {
      const resp = await fetch('https://api.github.com/users/barbaro-br/repos?sort=updated&per_page=12');
      if (!resp.ok) return;
      const dados = await resp.json();
      if (!Array.isArray(dados)) return;
      const selecionados = dados
        .filter((r) => r && !r.fork && !REPOS_IGNORAR.has(r.name))
        .slice(0, 6);
      if (selecionados.length === 0) return;

      listaReposEl.innerHTML = '';
      for (const r of selecionados) {
        const card = document.createElement('div');
        card.className = 'repo-item';

        const topo = document.createElement('div');
        topo.className = 'repo-topo';

        const link = document.createElement('a');
        link.href = r.html_url;
        link.target = '_blank';
        link.rel = 'noopener';
        const strong = document.createElement('strong');
        strong.textContent = r.name;
        link.appendChild(strong);
        topo.appendChild(link);

        if (r.language) {
          const lang = document.createElement('span');
          lang.className = 'tag-lang';
          lang.textContent = r.language;
          topo.appendChild(lang);
        }

        const desc = document.createElement('p');
        desc.className = 'pequeno';
        desc.textContent = r.description || 'Repositório público de estudos e projetos backend em Java.';

        card.appendChild(topo);
        card.appendChild(desc);
        listaReposEl.appendChild(card);
      }
    } catch {
      // Mantém o fallback estático no HTML sem quebrar nada
    }
  }
  carregarReposGithub();

  // 6. Terminal Unix Interativo 1998 (barbaro@mg:~$)
  const saidaEl = document.getElementById('terminal-saida');
  const formEl = document.getElementById('terminal-form');
  const inputEl = document.getElementById('terminal-cmd');

  const COMANDOS = {
    help: [
      'Comandos disponíveis:',
      '  whoami    -> resumo de Francisco Montalvão',
      '  projetos  -> sistemas em produção (Supermeta, RepassaZap, SimpleCote)',
      '  stack     -> principais tecnologias',
      '  contato   -> GitHub, LinkedIn e e-mail',
      '  uname     -> info do sistema',
      '  ls        -> listar arquivos',
      '  clear     -> limpar tela',
    ],
    whoami: [
      'Francisco Montalvão (@barbaro-br) — Minas Gerais, Brasil.',
      'Anos vendendo no campo -> hoje projeta e opera sistemas reais em produção.',
      'Especialidade: Java 25, Spring Boot 4, Go, PostgreSQL 18 e SaaS ponta a ponta.',
    ],
    projetos: [
      '[1] Supermeta (https://super-meta.tech) — SaaS + APK Android + PWA para representantes Martins.',
      '[2] RepassaZap (https://repassazap.com.br) — Automação comercial WhatsApp em Go + Evolution API.',
      '[3] SimpleCote (https://simplecote.app) — Cotações e precificação ágil para equipes comerciais.',
      '[4] Editex (https://editex-pdf.vercel.app) — Editor de PDF 100% local no navegador (MuPDF WebAssembly + OCR).',
      '[5] gestao-de-pedidos — Sistema de pedidos em Java/Spring Boot (open source no GitHub).',
    ],
    stack: [
      'Back-end: Java 21/25, Spring Boot 4, Go, OAuth2/JWT, REST contract-first',
      'Banco:    PostgreSQL 18, SQLite, Flyway (110+ migrations), jOOQ, Hibernate multi-tenant',
      'Front:    Angular 22, TypeScript, PWA (Web Push VAPID), Capacitor Android',
      'Seg/Ops:  Docker, Linux VPS, Nginx, Caddy, Cloudflare WAF, ECDH+AES-GCM, SSL Pinning',
    ],
    contato: [
      'LinkedIn: https://www.linkedin.com/in/br-barbaro',
      'GitHub:   https://github.com/barbaro-br',
      'E-mail:   f.montalvao@outlook.com',
    ],
    uname: ['Linux barbaro-mg 2.0.36 #1 SMP Minas Gerais GNU/Linux (zero Windows aqui!)'],
    'uname -a': ['Linux barbaro-mg 2.0.36 #1 SMP Minas Gerais GNU/Linux (zero Windows aqui!)'],
    ls: ['README   projetos/   stack.conf   contato.txt   .vimrc'],
    vim: ['NVIM v0.10 · -- NORMAL -- (dica: digite :q! para sair 😄)'],
    nvim: ['NVIM v0.10 · -- NORMAL -- (dica: digite :q! para sair 😄)'],
  };

  function executarComando(bruto) {
    if (!saidaEl) return;
    const cmd = (bruto || '').trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      saidaEl.innerHTML = '<div>Tela limpa. Digite <code>help</code> para ver os comandos.</div>';
      return;
    }
    const linhaCmd = document.createElement('div');
    linhaCmd.className = 'terminal-linha-cmd';
    linhaCmd.textContent = `barbaro@mg:~$ ${cmd}`;
    saidaEl.appendChild(linhaCmd);

    const linhas = COMANDOS[cmd] || [
      `Comando '${cmd}' não reconhecido. Digite 'help' para listar os comandos.`,
    ];
    for (const texto of linhas) {
      const div = document.createElement('div');
      div.textContent = texto;
      saidaEl.appendChild(div);
    }
    saidaEl.scrollTop = saidaEl.scrollHeight;
  }

  if (formEl && inputEl) {
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      executarComando(inputEl.value);
      inputEl.value = '';
    });
  }
  for (const btn of document.querySelectorAll('[data-cmd]')) {
    btn.addEventListener('click', () => executarComando(btn.getAttribute('data-cmd')));
  }
})();
