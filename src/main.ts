import "./style.css";

type Vuln = {
  cveID: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string;
  shortDescription: string;
  knownRansomwareCampaignUse: string;
};

const res = await fetch(`${import.meta.env.BASE_URL}data/kev.json`);
const { vulnerabilities } = (await res.json()) as { vulnerabilities: Vuln[] };

// ordena das mais recentes para as mais antigas
vulnerabilities.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));

// ---------- cards de resumo ----------
const trintaDiasAtras = new Date();
trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
const limite = trintaDiasAtras.toISOString().slice(0, 10);

document.querySelector("#total")!.textContent = String(vulnerabilities.length);
document.querySelector("#recentes")!.textContent = String(
  vulnerabilities.filter((v) => v.dateAdded >= limite).length
);
document.querySelector("#ransomware")!.textContent = String(
  vulnerabilities.filter((v) => v.knownRansomwareCampaignUse === "Known").length
);

// ---------- tabela e filtros ----------
const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const tbody = document.querySelector<HTMLTableSectionElement>("#linhas")!;
const contador = document.querySelector<HTMLParagraphElement>("#contador")!;
const busca = document.querySelector<HTMLInputElement>("#busca")!;
const selectFornecedor = document.querySelector<HTMLSelectElement>("#fornecedor")!;
const soRansomware = document.querySelector<HTMLInputElement>("#so-ransomware")!;

// preenche o select com os fornecedores, em ordem alfabética
const fornecedores = [...new Set(vulnerabilities.map((v) => v.vendorProject))].sort(
  (a, b) => a.localeCompare(b)
);
selectFornecedor.insertAdjacentHTML(
  "beforeend",
  fornecedores
    .map((f) => `<option value="${escapar(f)}">${escapar(f)}</option>`)
    .join("")
);

function render(lista: Vuln[]) {
  contador.textContent = `${lista.length} vulnerabilidades`;
  tbody.innerHTML = lista
    .slice(0, 200)
    .map(
      (v) => `<tr>
        <td>${escapar(v.cveID)}</td>
        <td>${escapar(v.vendorProject)}</td>
        <td>${escapar(v.product)}</td>
        <td>${escapar(v.dateAdded)}</td>
        <td>${v.knownRansomwareCampaignUse === "Known" ? "Sim" : "-"}</td>
      </tr>`
    )
    .join("");
}

function aplicarFiltros() {
  const termo = busca.value.toLowerCase();
  const fornecedor = selectFornecedor.value;
  const apenasRansomware = soRansomware.checked;

  render(
    vulnerabilities.filter(
      (v) =>
        `${v.cveID} ${v.vendorProject} ${v.product}`.toLowerCase().includes(termo) &&
        (!fornecedor || v.vendorProject === fornecedor) &&
        (!apenasRansomware || v.knownRansomwareCampaignUse === "Known")
    )
  );
}

busca.addEventListener("input", aplicarFiltros);
selectFornecedor.addEventListener("change", aplicarFiltros);
soRansomware.addEventListener("change", aplicarFiltros);

aplicarFiltros();