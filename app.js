(async () => {
  const [
    { initializeApp },
    {
      getFirestore,
      collection,
      addDoc,
      updateDoc,
      deleteDoc,
      setDoc,
      getDoc,
      doc,
      onSnapshot,
      query,
      orderBy,
      serverTimestamp
    }
  ] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
  ]);

const firebaseConfig = {
  apiKey: "AIzaSyClkf0awNGkqzv9n_mQrkK6UaDDovBWHKc",
  authDomain: "listacamping-41b64.firebaseapp.com",
  projectId: "listacamping-41b64",
  storageBucket: "listacamping-41b64.firebasestorage.app",
  messagingSenderId: "630191411913",
  appId: "1:630191411913:web:61190a852f78e6226db318"
};

const svgIcon = (d) => `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  edit: svgIcon('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
  trash: svgIcon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
  link: svgIcon('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  x: svgIcon('<path d="M6 6l12 12M18 6L6 18"/>'),
  chevron: svgIcon('<path d="M6 9l6 6 6-6"/>'),
  calendar: svgIcon('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'),
  list: svgIcon('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  tabs: svgIcon('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M8 6v4"/>'),
  plus: svgIcon('<path d="M12 5v14M5 12h14"/>'),
  wallet: svgIcon('<path d="M4 7a2 2 0 0 1 2-2h11v4"/><path d="M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2z"/><circle cx="16" cy="13.5" r="1"/>'),
  chart: svgIcon('<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>'),
  folder: svgIcon('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  check: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>'),
  tent: svgIcon('<path d="M2 19h20M4 19L12 5l8 14"/><path d="M9.5 19L12 14l2.5 5"/>'),
  eye: svgIcon('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: svgIcon('<path d="M3 3l18 18"/><path d="M10.6 10.6a2.5 2.5 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.3 4.3"/><path d="M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7a9.8 9.8 0 0 0 4-.8"/>')
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const secoesRef = collection(db, "secoes");

const sectionsContainer = document.getElementById("sectionsContainer");
const tabsContainer = document.getElementById("tabsContainer");
const newSectionForm = document.getElementById("newSectionForm");
const sectionInput = document.getElementById("sectionInput");
const statusDot = document.getElementById("statusDot");
const layoutToggle = document.getElementById("layoutToggle");
const exportReportBtn = document.getElementById("exportReportBtn");

// Gerenciamento do Calendário da Viagem (Esconder/Expandir e Ações)
const tripCalendarCard = document.getElementById("tripCalendarCard");
const tripCalendarHeader = document.getElementById("tripCalendarHeader");
const calendarTimeline = document.getElementById("calendarTimeline");
const tripEventsList = document.getElementById("tripEventsList");
const tripAddEventForm = document.getElementById("tripAddEventForm");
const tripEmojiInput = document.getElementById("tripEmojiInput");
const tripDateSelect = document.getElementById("tripDateSelect");
const tripDescInput = document.getElementById("tripDescInput");

// Estado de colapso do calendário no localStorage
if (localStorage.getItem("tripCalendarCollapsed") === "true") {
  tripCalendarCard.classList.add("collapsed");
}

tripCalendarHeader.addEventListener("click", () => {
  tripCalendarCard.classList.toggle("collapsed");
  localStorage.setItem(
    "tripCalendarCollapsed",
    tripCalendarCard.classList.contains("collapsed")
  );
});

// Referência do documento de eventos do calendário no Firestore
const tripCalendarDocRef = doc(db, "configuracoes", "calendarioViagem");

// Eventos padrão caso o Firestore ainda esteja vazio
const defaultTripEvents = [
  { id: "e1", emoji: "🚗", data: "2026-12-29", desc: "Pegar o carro em Itanhaém e ir para São Tomé" },
  { id: "e2", emoji: "🎒", data: "2027-01-02", desc: "Ir embora de São Tomé" },
  { id: "e3", emoji: "🔑", data: "2027-01-03", desc: "Devolver o Carro" }
];

let currentTripEvents = [];

// Escutar eventos do calendário em tempo real no Firestore
onSnapshot(tripCalendarDocRef, async (docSnap) => {
  if (docSnap.exists()) {
    const data = docSnap.data();
    currentTripEvents = Array.isArray(data.eventos) ? data.eventos : [];
    renderCalendar();
  } else {
    // Inicializar documento com os eventos padrão na primeira vez
    try {
      await setDoc(tripCalendarDocRef, {
        eventos: defaultTripEvents,
        atualizadoEm: serverTimestamp()
      });
    } catch (err) {
      console.error("Erro ao inicializar calendário no Firestore:", err);
      currentTripEvents = defaultTripEvents;
      renderCalendar();
    }
  }
}, (error) => {
  console.error("Erro ao carregar calendário do Firestore:", error);
  currentTripEvents = defaultTripEvents;
  renderCalendar();
});

async function saveTripEvents(events) {
  try {
    await setDoc(tripCalendarDocRef, {
      eventos: events,
      atualizadoEm: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    alert("Erro ao salvar ação no calendário. Verifique a conexão.");
    console.error("Erro ao salvar tripEvents no Firestore:", err);
  }
}

const tripDaysInfo = [
  { date: "2026-12-29", weekday: "Ter", dayNum: "29", month: "Dez 2026", defaultType: "travel-day" },
  { date: "2026-12-30", weekday: "Qua", dayNum: "30", month: "Dez 2026", defaultType: "camp-active" },
  { date: "2026-12-31", weekday: "Qui", dayNum: "31", month: "Dez 2026", defaultType: "camp-active" },
  { date: "2027-01-01", weekday: "Sex", dayNum: "01", month: "Jan 2027", defaultType: "camp-active" },
  { date: "2027-01-02", weekday: "Sáb", dayNum: "02", month: "Jan 2027", defaultType: "travel-day" },
  { date: "2027-01-03", weekday: "Dom", dayNum: "03", month: "Jan 2027", defaultType: "travel-day" }
];

function formatDateBR(dateStr) {
  const [ano, mes, dia] = dateStr.split("-");
  return `${dia}/${mes}/${ano}`;
}

function renderCalendar() {
  const events = currentTripEvents;

  // Renderizar Grade Timeline
  calendarTimeline.innerHTML = "";
  tripDaysInfo.forEach((day) => {
    const dayEvents = events.filter((e) => e.data === day.date);
    const dayBox = document.createElement("div");
    dayBox.className = `calendar-day-box ${day.defaultType}`;

    let tagsHtml = "";
    if (dayEvents.length > 0) {
      tagsHtml = dayEvents
        .map((ev) => {
          const tagClass = ev.data === "2027-01-03" ? "tag-return" : (ev.data === "2026-12-29" || ev.data === "2027-01-02" ? "tag-departure" : "tag-camp");
          return `<span class="cal-day-tag ${tagClass}" title="${ev.emoji} ${ev.desc}">${ev.emoji} ${ev.desc.substring(0, 16)}${ev.desc.length > 16 ? "..." : ""}</span>`;
        })
        .join("");
    }

    dayBox.innerHTML = `
      <span class="cal-weekday">${day.weekday}</span>
      <span class="cal-day-num">${day.dayNum}</span>
      <span class="cal-month">${day.month}</span>
      <div class="cal-day-tags">${tagsHtml}</div>
    `;
    calendarTimeline.appendChild(dayBox);
  });

  // Renderizar Lista de Ações
  tripEventsList.innerHTML = "";
  if (events.length === 0) {
    tripEventsList.innerHTML = `<div style="color: var(--muted); font-size: 0.85rem; padding: 4px;">Nenhuma ação cadastrada para os dias 29 a 03. Adicione acima!</div>`;
  } else {
    // Ordenar por data
    const sortedEvents = [...events].sort((a, b) => a.data.localeCompare(b.data));

    sortedEvents.forEach((ev) => {
      const itemEl = document.createElement("div");
      itemEl.className = "trip-event-item";

      const infoDiv = document.createElement("div");
      infoDiv.className = "trip-event-info";

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "trip-event-emoji";
      emojiSpan.textContent = ev.emoji || "📍";

      const dateSpan = document.createElement("span");
      dateSpan.className = "trip-event-date";
      dateSpan.textContent = formatDateBR(ev.data) + ":";

      const descSpan = document.createElement("span");
      descSpan.className = "trip-event-desc";
      descSpan.textContent = ev.desc;

      infoDiv.appendChild(emojiSpan);
      infoDiv.appendChild(dateSpan);
      infoDiv.appendChild(descSpan);

      const delBtn = document.createElement("button");
      delBtn.className = "btn-icon-danger";
      delBtn.innerHTML = ICON.x;
      delBtn.title = "Remover ação do calendário";
      delBtn.addEventListener("click", async () => {
        const updated = currentTripEvents.filter((x) => x.id !== ev.id);
        await saveTripEvents(updated);
      });

      itemEl.appendChild(infoDiv);
      itemEl.appendChild(delBtn);
      tripEventsList.appendChild(itemEl);
    });
  }
}

// Formulário para adicionar nova ação
tripAddEventForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const emoji = tripEmojiInput.value.trim() || "📍";
  const data = tripDateSelect.value;
  const desc = tripDescInput.value.trim();

  if (!data || !desc) return;

  const newEvent = {
    id: "ev_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    emoji,
    data,
    desc
  };

  const updated = [...currentTripEvents, newEvent];
  await saveTripEvents(updated);

  tripDescInput.value = "";
});

// Carregar configurações salvas no navegador (LocalStorage)
let currentLayout = localStorage.getItem("layout") || "list"; // 'list' ou 'tabs'
let activeTabId = localStorage.getItem("activeTabId") || null;

updateLayoutButtonUI();

let lastSnapshotDocs = [];

// Alternar Layout (Lista vs Abas)
layoutToggle.addEventListener("click", () => {
  currentLayout = currentLayout === "list" ? "tabs" : "list";
  localStorage.setItem("layout", currentLayout);
  updateLayoutButtonUI();
  renderCachedSections();
});

exportReportBtn.addEventListener("click", exportValuesReportXls);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function exportValuesReportXls() {
  const linhas = [];
  let totalGeral = 0;

  lastSnapshotDocs.forEach((docSnap) => {
    const data = docSnap.data();
    const itens = Array.isArray(data.itens) ? data.itens : [];
    itens.forEach((item) => {
      if (item.valor !== undefined && item.valor !== null && item.valor !== "") {
        const valorNum = parseFloat(item.valor) || 0;
        totalGeral += valorNum;
        linhas.push({
          nome: item.nome || "",
          link: item.link || "",
          valor: valorNum
        });
      }
    });
  });

  if (linhas.length === 0) {
    alert("Nenhum item com valor cadastrado para gerar o relatório.");
    return;
  }

  const agora = new Date();
  const dataFormatada = agora.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  const dataArquivo = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, "0"),
    String(agora.getDate()).padStart(2, "0")
  ].join("-");

  const rowsHtml = linhas
    .map((linha) => {
      const linkCell = linha.link
        ? `<a href="${escapeHtml(linha.link)}">${escapeHtml(linha.link)}</a>`
        : "";
      return `
        <tr>
          <td>${escapeHtml(linha.nome)}</td>
          <td>${linkCell}</td>
          <td style="mso-number-format:'R\\$ #,##0.00'; text-align:right;">${linha.valor.toFixed(2)}</td>
          <td>${escapeHtml(dataFormatada)}</td>
        </tr>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="UTF-8" />
  <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
    <x:Name>Valores</x:Name>
    <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
  </x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
  <style>
    table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11pt; }
    th, td { border: 1px solid #d0d0d0; padding: 6px 10px; }
    th { background: #7a1d3f; color: #ffffff; font-weight: bold; text-align: left; }
    .total-row td { font-weight: bold; background: #f5e7c8; }
  </style>
</head>
<body>
  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th>Link</th>
        <th>Valor</th>
        <th>Data do Relatório</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      <tr class="total-row">
        <td>Total (${linhas.length} ${linhas.length === 1 ? "item" : "itens"})</td>
        <td></td>
        <td style="mso-number-format:'R\\$ #,##0.00'; text-align:right;">${totalGeral.toFixed(2)}</td>
        <td>${escapeHtml(dataFormatada)}</td>
      </tr>
    </tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(["\uFEFF" + html], {
    type: "application/vnd.ms-excel;charset=utf-8;"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `relatorio-valores-camping-${dataArquivo}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function updateLayoutButtonUI() {
  if (currentLayout === "tabs") {
    layoutToggle.innerHTML = ICON.list + "Ver em lista";
    layoutToggle.title = "Mudar para modo Lista";
  } else {
    layoutToggle.innerHTML = ICON.tabs + "Ver em abas";
    layoutToggle.title = "Mudar para modo Abas";
  }
}

// Adicionar nova seção
newSectionForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const titulo = sectionInput.value.trim();
  if (!titulo) return;

  sectionInput.value = "";
  try {
    const docRef = await addDoc(secoesRef, {
      titulo,
      itens: [],
      criadoEm: serverTimestamp()
    });
    if (currentLayout === "tabs") {
      activeTabId = docRef.id;
      localStorage.setItem("activeTabId", activeTabId);
    }
  } catch (err) {
    alert("Erro ao criar seção. Verifique as regras do Firestore.");
    console.error(err);
  }
});

// Escutar mudanças em tempo real
const q = query(secoesRef, orderBy("criadoEm", "asc"));
onSnapshot(
  q,
  (snapshot) => {
    statusDot.classList.add("online");
    lastSnapshotDocs = snapshot.docs;
    renderCachedSections();
  },
  (error) => {
    statusDot.classList.remove("online");
    sectionsContainer.innerHTML = `
      <div class="empty-state">
        Erro de conexão com o banco de dados.<br>
        Verifique se o Firestore foi criado e se as regras permitem leitura/escrita.
      </div>`;
    console.error(error);
  }
);

function renderCachedSections() {
  if (lastSnapshotDocs.length > 0) {
    renderSections(lastSnapshotDocs);
  } else {
    sectionsContainer.innerHTML = `
      <div class="empty-state">
        ${ICON.tent}Nenhuma seção criada ainda.<br>
        Adicione uma seção acima para começar!
      </div>`;
    tabsContainer.style.display = "none";
  }
}

function renderSections(docs) {
  if (docs.length === 0) {
    sectionsContainer.innerHTML = `
      <div class="empty-state">
        ${ICON.tent}Nenhuma seção criada ainda.<br>
        Adicione uma seção acima para começar!
      </div>`;
    tabsContainer.style.display = "none";
    return;
  }

  // Validação da aba ativa no modo abas
  const docIds = docs.map(d => d.id);
  if (!activeTabId || (!docIds.includes(activeTabId) && activeTabId !== "finance")) {
    activeTabId = docIds[0];
    localStorage.setItem("activeTabId", activeTabId);
  }

  sectionsContainer.innerHTML = "";

  if (currentLayout === "tabs") {
    tabsContainer.style.display = "flex";
    tabsContainer.innerHTML = "";

    // Criar os botões de abas para cada seção
    docs.forEach((docSnap) => {
      const data = docSnap.data();
      const sectionId = docSnap.id;
      const itens = Array.isArray(data.itens) ? data.itens : [];
      let totalChecks = 0;
      let checkedCount = 0;
      itens.forEach((i) => {
        const q = Math.max(1, parseInt(i.qtd, 10) || 1);
        totalChecks += q;
        if (Array.isArray(i.checks)) {
          checkedCount += i.checks.filter(Boolean).length;
        } else if (i.p1 || i.p2) {
          checkedCount += 1;
        }
      });

      const tabBtn = document.createElement("button");
      tabBtn.className = `tab-btn ${sectionId === activeTabId ? "active" : ""}`;
      tabBtn.textContent = `${data.titulo} (${checkedCount}/${totalChecks})`;
      
      tabBtn.addEventListener("click", () => {
        activeTabId = sectionId;
        localStorage.setItem("activeTabId", activeTabId);
        renderSections(lastSnapshotDocs);
      });

      tabsContainer.appendChild(tabBtn);
    });

    // Aba exclusiva para visualização de Valores e Gastos Totais
    const financeTabBtn = document.createElement("button");
    financeTabBtn.className = `tab-btn tab-btn-finance ${activeTabId === "finance" ? "active" : ""}`;
    financeTabBtn.innerHTML = ICON.wallet + "Gastos e valores";
    financeTabBtn.title = "Visualizar valores de todos os itens e total geral";
    financeTabBtn.addEventListener("click", () => {
      activeTabId = "finance";
      localStorage.setItem("activeTabId", activeTabId);
      renderSections(lastSnapshotDocs);
    });
    tabsContainer.appendChild(financeTabBtn);

    // Exibir aba de finanças ou o card da seção ativa
    if (activeTabId === "finance") {
      sectionsContainer.appendChild(createFinanceView(docs));
    } else {
      const activeDoc = docs.find(d => d.id === activeTabId);
      if (activeDoc) {
        sectionsContainer.appendChild(createSectionCard(activeDoc));
      }
    }

  } else {
    // Modo Lista tradicional (exibe todas)
    tabsContainer.style.display = "none";
    docs.forEach((docSnap) => {
      sectionsContainer.appendChild(createSectionCard(docSnap));
    });
    // No modo lista, exibe também o resumo financeiro ao final
    sectionsContainer.appendChild(createFinanceView(docs));
  }
}

function createFinanceView(docs) {
  const container = document.createElement("div");
  container.className = "finance-card";

  let totalGeral = 0;
  let totalItensComValor = 0;

  // Calcular o total geral primeiro
  docs.forEach(docSnap => {
    const data = docSnap.data();
    const itens = Array.isArray(data.itens) ? data.itens : [];
    itens.forEach(item => {
      if (item.valor !== undefined && item.valor !== null && item.valor !== "") {
        const v = parseFloat(item.valor) || 0;
        totalGeral += v;
        totalItensComValor++;
      }
    });
  });

  // Topo com Totalizadores (Apenas Leitura)
  const header = document.createElement("div");
  header.className = "finance-header";
  header.innerHTML = `
    <div class="finance-title">
      <span class="title-with-ico">${ICON.chart}Resumo de gastos</span>
    </div>
    <div class="finance-total-card">
      <span class="finance-total-label">Total geral estimado</span>
      <span class="finance-total-amount">
        ${totalGeral.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </span>
    </div>
  `;
  container.appendChild(header);

  if (totalItensComValor === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `
      ${ICON.wallet}Nenhum item com valor cadastrado ainda.<br>
      Defina o valor dos itens nas seções clicando no botão <strong>"+ R$"</strong> ou informando ao criar um item.
    `;
    container.appendChild(empty);
    return container;
  }

  // Detalhamento por Seção
  docs.forEach(docSnap => {
    const data = docSnap.data();
    const itens = Array.isArray(data.itens) ? data.itens : [];
    const itensComValor = itens.filter(
      item => item.valor !== undefined && item.valor !== null && item.valor !== ""
    );

    if (itensComValor.length === 0) return;

    const subtotalSecao = itensComValor.reduce((sum, item) => sum + (parseFloat(item.valor) || 0), 0);

    const secDiv = document.createElement("div");
    secDiv.className = "finance-section";

    const secTitle = document.createElement("div");
    secTitle.className = "finance-section-title";
    secTitle.innerHTML = `
      <span class="title-with-ico">${ICON.folder}${data.titulo} (${itensComValor.length} itens)</span>
      <span style="font-weight: 700; color: var(--forest);">
        ${subtotalSecao.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </span>
    `;
    secDiv.appendChild(secTitle);

    const table = document.createElement("table");
    table.className = "finance-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>Item</th>
          <th style="text-align: right;">Valor</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");
    itensComValor.forEach(item => {
      const tr = document.createElement("tr");
      const vNum = parseFloat(item.valor) || 0;
      
      let linkHtml = "";
      if (item.link) {
        linkHtml = `
          <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="finance-link-icon" title="Abrir link do item">${ICON.link}</a>
        `;
      }

      tr.innerHTML = `
        <td>
          <span>${item.nome}</span>
          ${linkHtml}
        </td>
        <td class="col-val">
          ${vNum.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
        </td>
      `;
      tbody.appendChild(tr);
    });

    secDiv.appendChild(table);
    container.appendChild(secDiv);
  });

  return container;
}

function createSectionCard(docSnap) {
  const data = docSnap.data();
  const sectionId = docSnap.id;
  const itens = Array.isArray(data.itens) ? data.itens : [];
  
  let totalChecks = 0;
  let totalConcluidos = 0;
  itens.forEach((i) => {
    const q = Math.max(1, parseInt(i.qtd, 10) || 1);
    totalChecks += q;
    if (Array.isArray(i.checks)) {
      totalConcluidos += i.checks.filter(Boolean).length;
    } else if (i.p1 || i.p2) {
      totalConcluidos += 1;
    }
  });

  const card = document.createElement("div");
  card.className = "section-card";

  // Cabeçalho da seção
  const header = document.createElement("div");
  header.className = "section-header";
  
  const titleGroup = document.createElement("div");
  titleGroup.className = "section-title-group";

  const titleSpan = document.createElement("span");
  titleSpan.className = "section-title";
  titleSpan.textContent = data.titulo;
  titleSpan.title = "Dois cliques para renomear a seção";

  const toggleIcon = document.createElement("span");
  toggleIcon.className = "section-toggle-icon";
  toggleIcon.innerHTML = ICON.chevron;

  titleSpan.addEventListener("dblclick", (e) => {
    e.stopPropagation();
    const novoTitulo = prompt("Renomear seção:", data.titulo);
    if (novoTitulo !== null && novoTitulo.trim() !== "") {
      updateDoc(doc(db, "secoes", sectionId), { titulo: novoTitulo.trim() });
    }
  });

  const badgesGroup = document.createElement("div");
  badgesGroup.className = "badges-group";
  badgesGroup.innerHTML = `
    <span class="badge">${ICON.check}${totalConcluidos}/${totalChecks} concluídos</span>
  `;

  titleGroup.appendChild(titleSpan);
  titleGroup.appendChild(toggleIcon);
  titleGroup.appendChild(badgesGroup);

  const headerActions = document.createElement("div");
  headerActions.style.display = "flex";
  headerActions.style.alignItems = "center";
  headerActions.style.gap = "4px";

  const hideDoneStorageKey = `sectionHideDone_${sectionId}`;
  let hideDone = localStorage.getItem(hideDoneStorageKey) === "true";
  if (hideDone) {
    card.classList.add("hide-done");
  }

  const togglePendingBtn = document.createElement("button");
  togglePendingBtn.className = `btn-link-icon${hideDone ? " active" : ""}`;
  togglePendingBtn.innerHTML = hideDone ? ICON.eyeOff : ICON.eye;
  togglePendingBtn.title = hideDone
    ? "Mostrando apenas pendentes (clique para mostrar todos)"
    : "Mostrar apenas itens pendentes";
  togglePendingBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    hideDone = !hideDone;
    localStorage.setItem(hideDoneStorageKey, hideDone);
    card.classList.toggle("hide-done", hideDone);
    togglePendingBtn.classList.toggle("active", hideDone);
    togglePendingBtn.innerHTML = hideDone ? ICON.eyeOff : ICON.eye;
    togglePendingBtn.title = hideDone
      ? "Mostrando apenas pendentes (clique para mostrar todos)"
      : "Mostrar apenas itens pendentes";
  });

  const renameSectionBtn = document.createElement("button");
  renameSectionBtn.className = "btn-link-icon";
  renameSectionBtn.innerHTML = ICON.edit;
  renameSectionBtn.title = "Renomear seção";
  renameSectionBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const novoTitulo = prompt("Renomear seção:", data.titulo);
    if (novoTitulo !== null && novoTitulo.trim() !== "") {
      updateDoc(doc(db, "secoes", sectionId), { titulo: novoTitulo.trim() });
    }
  });

  const deleteSectionBtn = document.createElement("button");
  deleteSectionBtn.className = "btn-icon-danger";
  deleteSectionBtn.innerHTML = ICON.trash;
  deleteSectionBtn.title = "Excluir seção";
  deleteSectionBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (confirm(`Excluir a seção "${data.titulo}" e todos os seus itens?`)) {
      await deleteDoc(doc(db, "secoes", sectionId));
    }
  });

  headerActions.appendChild(togglePendingBtn);
  headerActions.appendChild(renameSectionBtn);
  headerActions.appendChild(deleteSectionBtn);

  header.appendChild(titleGroup);
  header.appendChild(headerActions);

  // Estado de colapso da seção salvo no localStorage
  const storageKey = `sectionCollapsed_${sectionId}`;
  if (localStorage.getItem(storageKey) === "true") {
    card.classList.add("collapsed");
  }

  header.addEventListener("click", (e) => {
    // Se clicar em botão de ação ou links, não altera estado de colapso
    if (e.target.closest("button") || e.target.closest("a")) return;
    card.classList.toggle("collapsed");
    localStorage.setItem(storageKey, card.classList.contains("collapsed"));
  });

  // Corpo da seção (escondido quando colapsado)
  const sectionBody = document.createElement("div");
  sectionBody.className = "section-body";

  // Lista de itens
  const ul = document.createElement("ul");
  ul.className = "item-list";

  itens.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "item-row";

    const itemContent = document.createElement("div");
    itemContent.className = "item-content";

    const qtd = Math.max(1, parseInt(item.qtd, 10) || 1);
    let checks = Array.isArray(item.checks) ? [...item.checks] : [];
    if (checks.length !== qtd) {
      const legacyChecked = !!(item.p1 || item.p2);
      const newChecks = [];
      for (let c = 0; c < qtd; c++) {
        newChecks.push(checks[c] !== undefined ? !!checks[c] : (c === 0 && legacyChecked));
      }
      checks = newChecks;
    }

    const isAllDone = checks.length > 0 && checks.every(Boolean);
    if (isAllDone) {
      li.classList.add("item-done");
    }

    const span = document.createElement("span");
    span.className = `item-text ${isAllDone ? "done-both" : ""}`;
    span.textContent = item.nome;
    span.title = "Clique para editar o item";

    span.addEventListener("click", (e) => {
      e.preventDefault();
      const novoNome = prompt("Editar item:", item.nome);
      if (novoNome !== null && novoNome.trim() !== "") {
        const updatedItens = [...itens];
        updatedItens[index] = { ...item, nome: novoNome.trim() };
        updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
      }
    });

    // Grupo de checkboxes e quantidade
    const checksGroup = document.createElement("div");
    checksGroup.className = "checks-group";

    // Tag de Valor/Gasto
    const valorBtn = document.createElement("button");
    valorBtn.type = "button";
    const temValor = item.valor !== undefined && item.valor !== null && item.valor !== "";
    valorBtn.className = `item-valor-tag ${!temValor ? "empty" : ""}`;
    const valorNum = parseFloat(item.valor) || 0;
    valorBtn.textContent = temValor
      ? valorNum.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
      : "+ R$";
    valorBtn.title = temValor
      ? `Gasto: R$ ${valorNum.toFixed(2)} (Clique para editar ou remover)`
      : "Clique para adicionar valor/gasto a este item";
    valorBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      const atual = temValor ? valorNum.toFixed(2) : "";
      const res = prompt(
        "Valor / Gasto do item em R$ (ex: 49.90):\nDeixe vazio para remover.",
        atual
      );
      if (res !== null) {
        const limpo = res.trim().replace(",", ".");
        const updatedItens = [...itens];
        const itemAtualizado = { ...item };
        if (limpo === "" || isNaN(parseFloat(limpo))) {
          delete itemAtualizado.valor;
        } else {
          itemAtualizado.valor = parseFloat(limpo);
        }
        updatedItens[index] = itemAtualizado;
        await updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
      }
    });

    // Tag / Badge de Quantidade (clicável para alterar a quantidade)
    const qtyBadge = document.createElement("span");
    qtyBadge.className = "item-qty-badge";
    qtyBadge.textContent = String(qtd);
    qtyBadge.title = "Quantidade deste item (clique para alterar)";
    qtyBadge.addEventListener("click", async () => {
      const res = prompt(`Alterar quantidade de "${item.nome}":`, qtd);
      if (res !== null) {
        const novaQtd = parseInt(res.trim(), 10);
        if (!isNaN(novaQtd) && novaQtd >= 1) {
          const updatedItens = [...itens];
          const updatedChecks = [];
          for (let i = 0; i < novaQtd; i++) {
            updatedChecks.push(checks[i] !== undefined ? !!checks[i] : false);
          }
          const itemAtualizado = { ...item, qtd: novaQtd, checks: updatedChecks };
          delete itemAtualizado.p1;
          delete itemAtualizado.p2;
          updatedItens[index] = itemAtualizado;
          await updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
        }
      }
    });

    // Contêiner de Checkboxes (1 checkbox por unidade da quantidade)
    const checksBoxContainer = document.createElement("div");
    checksBoxContainer.className = "item-checkboxes-container";

    for (let c = 0; c < qtd; c++) {
      const checkInput = document.createElement("input");
      checkInput.type = "checkbox";
      checkInput.className = "item-checkbox-single";
      checkInput.title = qtd > 1 ? `Item ${c + 1} de ${qtd}` : "Marcar concluído";
      checkInput.checked = !!checks[c];

      checkInput.addEventListener("change", async () => {
        const updatedItens = [...itens];
        const newChecks = [...checks];
        newChecks[c] = checkInput.checked;
        const itemAtualizado = { ...item, qtd, checks: newChecks };
        delete itemAtualizado.p1;
        delete itemAtualizado.p2;
        updatedItens[index] = itemAtualizado;
        await updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
      });

      checksBoxContainer.appendChild(checkInput);
    }

    checksGroup.appendChild(qtyBadge);
    checksGroup.appendChild(checksBoxContainer);
    checksGroup.appendChild(valorBtn);

    itemContent.appendChild(span);
    itemContent.appendChild(checksGroup);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "item-actions";

    // Botão para abrir o link (se houver)
    if (item.link) {
      const linkBtn = document.createElement("a");
      linkBtn.className = "btn-link-icon";
      linkBtn.href = item.link;
      linkBtn.target = "_blank";
      linkBtn.rel = "noopener noreferrer";
      linkBtn.innerHTML = ICON.link;
      linkBtn.title = `Abrir link: ${item.link}`;
      actionsDiv.appendChild(linkBtn);
    }

    // Botão para adicionar/editar/remover link
    const editLinkBtn = document.createElement("button");
    editLinkBtn.className = `btn-link-icon ${!item.link ? "btn-link-empty" : ""}`;
    editLinkBtn.innerHTML = item.link ? ICON.edit : ICON.link;
    editLinkBtn.title = item.link
      ? "Editar ou remover link do item"
      : "Adicionar link ao item";
    editLinkBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      const promptMsg = item.link
        ? `Editar link (deixe vazio para remover):\nLink atual: ${item.link}`
        : "Inserir URL do link para este item (ex: https://...):";
      const res = prompt(promptMsg, item.link || "");
      if (res !== null) {
        let novoLink = res.trim();
        if (novoLink && !novoLink.startsWith("http://") && !novoLink.startsWith("https://")) {
          novoLink = "https://" + novoLink;
        }
        const updatedItens = [...itens];
        const itemAtualizado = { ...item };
        if (novoLink) {
          itemAtualizado.link = novoLink;
        } else {
          delete itemAtualizado.link;
        }
        updatedItens[index] = itemAtualizado;
        await updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
      }
    });
    actionsDiv.appendChild(editLinkBtn);

    const delItemBtn = document.createElement("button");
    delItemBtn.className = "btn-icon-danger";
    delItemBtn.innerHTML = ICON.x;
    delItemBtn.title = "Remover item";
    delItemBtn.addEventListener("click", async () => {
      const updatedItens = itens.filter((_, i) => i !== index);
      await updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
    });

    actionsDiv.appendChild(delItemBtn);

    li.appendChild(itemContent);
    li.appendChild(actionsDiv);
    ul.appendChild(li);
  });

  // Formulário para novo item com campo de quantidade
  const addForm = document.createElement("form");
  addForm.className = "add-item-form";
  addForm.innerHTML = `
    <input type="text" placeholder="Adicionar item..." required />
    <input type="number" class="item-qty-input" min="1" value="1" placeholder="Qtd" title="Quantidade do item" required />
    <input type="url" placeholder="Link (opcional)" />
    <input type="number" class="item-val-input" step="0.01" min="0" placeholder="R$ Valor" />
    <button type="submit" class="btn-primary" aria-label="Adicionar item" title="Adicionar item">${ICON.plus}</button>
  `;

  addForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inputs = addForm.querySelectorAll("input");
    const nome = inputs[0].value.trim();
    const qtdRaw = inputs[1].value.trim();
    let link = inputs[2].value.trim();
    const valorRaw = inputs[3].value.trim();
    
    if (!nome) return;

    const qtd = Math.max(1, parseInt(qtdRaw, 10) || 1);
    const checks = new Array(qtd).fill(false);

    if (link && !link.startsWith("http://") && !link.startsWith("https://")) {
      link = "https://" + link;
    }

    inputs[0].value = "";
    inputs[1].value = "1";
    inputs[2].value = "";
    inputs[3].value = "";

    const novoItem = { nome, qtd, checks };
    if (link) novoItem.link = link;
    if (valorRaw !== "" && !isNaN(parseFloat(valorRaw))) {
      novoItem.valor = parseFloat(valorRaw);
    }

    const updatedItens = [...itens, novoItem];
    await updateDoc(doc(db, "secoes", sectionId), { itens: updatedItens });
  });

  sectionBody.appendChild(ul);
  sectionBody.appendChild(addForm);

  card.appendChild(header);
  card.appendChild(sectionBody);
  return card;
}
})();
