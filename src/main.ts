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

const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const tbody = document.querySelector<HTMLTableSectionElement>("#linhas")!;
const contador = document.querySelector<HTMLParagraphElement>("#contador")!;
const busca = document.querySelector<HTMLInputElement>("#busca")!;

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

busca.addEventListener("input", () => {
  const termo = busca.value.toLowerCase();
  render(
    vulnerabilities.filter((v) =>
      `${v.cveID} ${v.vendorProject} ${v.product}`.toLowerCase().includes(termo)
    )
  );
});

render(vulnerabilities);