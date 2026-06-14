import { useState, useMemo, useRef } from "react";

const initialCourriers = [
  { id: 1, ref: "C-2025-0148", objet: "Demande de subvention programme FAFPA", expediteur: "Min. de l'Économie", nature: "entrant", priorite: "urgent", statut: "attente", date: "2025-06-09", description: "Demande de financement pour le programme de formation professionnelle FAFPA exercice 2025-2026.", destinataire: "Directeur Financier", fichier: "subvention_fafpa.pdf", dossierSC: "1938-2", dossierSDFC: "757", provenance: "DG" },
  { id: 2, ref: "C-2025-0147", objet: "Rapport trimestriel de trésorerie", expediteur: "Direction Comptable", nature: "interne", priorite: "haute", statut: "transmis", date: "2025-06-08", description: "Rapport de trésorerie du 1er trimestre 2025 pour validation et signature.", destinataire: "DFC", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "Direction Comptable" },
  { id: 3, ref: "C-2025-0146", objet: "Réponse appel d'offres — Fournitures bureau", expediteur: "Sté TECHNO-BF", nature: "entrant", priorite: "normal", statut: "recu", date: "2025-06-07", description: "Offre de fournitures de bureau en réponse à l'appel d'offres N°12/DFC/2025.", destinataire: "Commission des marchés", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "Sté TECHNO-BF" },
  { id: 4, ref: "C-2025-0145", objet: "Convocation réunion CODIR — 20 juin", expediteur: "Cabinet du Directeur", nature: "sortant", priorite: "haute", statut: "traite", date: "2025-06-06", description: "Convocation des membres du CODIR pour la réunion du 20 juin 2025 à 09h00.", destinataire: "Membres CODIR", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "Cabinet DFC" },
  { id: 5, ref: "C-2025-0144", objet: "Note de service — Congés annuels 2025", expediteur: "DRH", nature: "interne", priorite: "normal", statut: "transmis", date: "2025-06-05", description: "Planning des congés annuels du personnel DFC pour l'exercice 2025.", destinataire: "Ensemble du personnel", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "DRH" },
  { id: 6, ref: "C-2025-0143", objet: "Demande de remboursement frais de mission", expediteur: "Chef de Service Budget", nature: "interne", priorite: "normale", statut: "attente", date: "2025-06-04", description: "Demande de remboursement des frais de mission à Bobo-Dioulasso.", destinataire: "Secrétariat DFC", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "Service Budget" },
  { id: 7, ref: "C-2025-0142", objet: "Transmission bilan annuel 2024", expediteur: "DFC", nature: "sortant", priorite: "urgent", statut: "traite", date: "2025-06-03", description: "Transmission du bilan financier annuel 2024 au Ministère de tutelle.", destinataire: "Min. des Finances", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "DFC" },
  { id: 8, ref: "C-2025-0141", objet: "Relance paiement facture N°089/2025", expediteur: "Fournisseur AFRIQUE-PRINT", nature: "entrant", priorite: "haute", statut: "attente", date: "2025-06-02", description: "Relance pour paiement de la facture N°089/2025 d'un montant de 1 250 000 FCFA.", destinataire: "Direction Comptable", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "AFRIQUE-PRINT" },
  { id: 9, ref: "C-2025-0140", objet: "Approbation plan de formation 2025", expediteur: "DRH", nature: "interne", priorite: "normal", statut: "recu", date: "2025-06-01", description: "Soumission du plan de formation annuel 2025 pour approbation de la Direction.", destinataire: "Directeur DFC", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "DRH" },
  { id: 10, ref: "C-2025-0139", objet: "Réponse inspection des finances", expediteur: "DFC", nature: "sortant", priorite: "urgent", statut: "traite", date: "2025-05-31", description: "Réponse aux observations formulées par l'Inspection des Finances lors de la mission de contrôle.", destinataire: "Inspection des Finances", fichier: "", dossierSC: "", dossierSDFC: "", provenance: "DFC" },
];

const STATUT_CONFIG = {
  recu: { label: "Reçu", bg: "#EAF3DE", color: "#27500A" },
  attente: { label: "En attente", bg: "#FAEEDA", color: "#633806" },
  traite: { label: "Traité", bg: "#E6F1FB", color: "#0C447C" },
  transmis: { label: "Transmis", bg: "#EEEDFE", color: "#3C3489" },
};
const PRIO_CONFIG = {
  urgent: { label: "Urgent", bg: "#FCEBEB", color: "#791F1F" },
  haute: { label: "Haute", bg: "#FAEEDA", color: "#633806" },
  normal: { label: "Normal", bg: "#F1EFE8", color: "#444441" },
  normale: { label: "Normal", bg: "#F1EFE8", color: "#444441" },
};
const NATURE_CONFIG = {
  entrant: { label: "Entrant", bg: "#E6F1FB", color: "#0C447C" },
  sortant: { label: "Sortant", bg: "#EAF3DE", color: "#27500A" },
  interne: { label: "Interne", bg: "#FAEEDA", color: "#633806" },
};

const NATURE_TYPES = ["Lettre", "Rapport", "Facture", "Proforma/devis", "BR", "Autre"];
const IMPUTATION_DEST = ["DFC", "Secrétariat DFC", "SR", "SB", "SFC", "AUTRE(S)"];
const INSTRUCTIONS_DFC = [
  "Projet de réponse à rédiger", "Pour information", "M'en parler", "Pour vérification",
  "Pour diffusion", "Pour nécessaire à faire", "Me représenter et me rendre compte",
  "Pour classement", "M'en faire copie", "Pour paiement", "Urgence signalée", "Me voir avec"
];

const Chip = ({ type, config }) => (
  <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 10, fontSize: 11, fontWeight: 500, background: config[type]?.bg, color: config[type]?.color }}>
    {config[type]?.label}
  </span>
);

const nextRef = (list) => {
  const nums = list.map(c => parseInt(c.ref.split("-")[2]) || 0);
  return `C-2025-${String(Math.max(...nums) + 1).padStart(4, "0")}`;
};

const fmtDate = (d) => {
  if (!d) return "";
  const [y, m, j] = d.split("-");
  return `${j}/${m}/${y}`;
};

const today = () => new Date().toISOString().slice(0, 10);

// ─── Fiche d'imputation ───────────────────────────────────────────────────────
function FicheImputation({ courrier, onClose, onSave }) {
  const printRef = useRef();

  const defaultFiche = {
    dossierSC: courrier?.dossierSC || "",
    dateSC: courrier?.date || today(),
    dossierSDFC: courrier?.dossierSDFC || "",
    dateSDFC: courrier?.date || today(),
    provenance: courrier?.provenance || courrier?.expediteur || "",
    naturesCoches: [],
    objet: courrier?.objet || "",
    imputations: [],
    instructions: [],
    instructionsCompl: "",
    dateReaction: "",
  };

  const [fiche, setFiche] = useState(defaultFiche);

  const toggle = (arr, key, val) => {
    setFiche(f => ({ ...f, [key]: f[key].includes(val) ? f[key].filter(x => x !== val) : [...f[key], val] }));
  };

  const inp = { border: "none", borderBottom: "1px solid #333", background: "transparent", fontSize: 11, fontFamily: "serif", width: "100%", outline: "none", padding: "1px 2px" };

  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const win = window.open("", "_blank", "width=800,height=900");
    win.document.write(`<!DOCTYPE html><html><head>
      <title>Fiche d'imputation — ${courrier?.ref || ""}</title>
      <style>
        @page { size: A4; margin: 15mm 12mm; }
        body { font-family: "Times New Roman", serif; font-size: 11pt; color: #000; margin: 0; }
        * { box-sizing: border-box; }
        table { border-collapse: collapse; width: 100%; }
        td, th { border: 1px solid #000; padding: 4px 6px; }
        .no-border td { border: none; }
        input[type=text], textarea { border: none; border-bottom: 1px solid #000; background: transparent; font-family: "Times New Roman", serif; font-size: 11pt; width: 100%; outline: none; }
        .cb-row { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 10pt; }
        .cb-item { display: flex; align-items: center; gap: 4px; white-space: nowrap; }
        .box { display: inline-block; width: 12px; height: 12px; border: 1px solid #000; text-align: center; line-height: 12px; font-size: 9pt; }
        .section-title { font-weight: bold; font-size: 10pt; margin: 6px 0 3px; text-decoration: underline; }
        .header-logo { width: 60px; height: 60px; border: 1px solid #000; display: flex; align-items: center; justify-content: center; font-size: 8pt; text-align: center; }
        @media print { body { -webkit-print-color-adjust: exact; } }
      </style>
    </head><body>${content}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  };

  const handleSave = () => {
    onSave && onSave(fiche);
    onClose();
  };

  const CB = ({ checked, onChange, label }) => (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "pointer", fontSize: 10, whiteSpace: "nowrap" }}>
      <span style={{ display: "inline-block", width: 13, height: 13, border: "1.5px solid #333", borderRadius: 2, textAlign: "center", lineHeight: "11px", fontSize: 9, background: checked ? "#185FA5" : "transparent", color: checked ? "#fff" : "transparent", flexShrink: 0 }} onClick={onChange}>✓</span>
      {label}
    </label>
  );

  const EditLine = ({ value, onChange, style = {}, placeholder = "" }) => (
    <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ ...inp, ...style }} />
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "20px 0" }}>
      <div style={{ background: "#fff", width: 700, borderRadius: 8, boxShadow: "0 8px 40px rgba(0,0,0,0.18)", margin: "auto" }}>

        {/* Toolbar */}
        <div style={{ background: "#185FA5", borderRadius: "8px 8px 0 0", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fff", fontSize: 13, fontWeight: 500 }}>
            <i className="ti ti-file-description" style={{ fontSize: 18 }} aria-hidden="true"></i>
            Fiche d'imputation — {courrier?.ref || "Nouveau"}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSave} style={{ background: "rgba(255,255,255,0.2)", color: "#fff", border: "1px solid rgba(255,255,255,0.4)", borderRadius: 6, padding: "5px 12px", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--font-sans)" }}>
              <i className="ti ti-device-floppy" aria-hidden="true"></i> Enregistrer
            </button>
            <button onClick={handlePrint} style={{ background: "#fff", color: "#185FA5", border: "none", borderRadius: 6, padding: "5px 12px", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--font-sans)", fontWeight: 500 }}>
              <i className="ti ti-printer" aria-hidden="true"></i> Imprimer
            </button>
            <button onClick={onClose} style={{ background: "transparent", color: "rgba(255,255,255,0.8)", border: "none", cursor: "pointer", fontSize: 18, padding: "0 4px" }}>
              <i className="ti ti-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        {/* Fiche éditable */}
        <div ref={printRef} style={{ padding: "20px 24px", fontFamily: "serif", fontSize: 11, color: "#000" }}>

          {/* En-tête */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 10 }}>
            <tbody>
              <tr>
                <td rowSpan={3} style={{ border: "1px solid #000", width: 72, textAlign: "center", verticalAlign: "middle", padding: 6 }}>
                  <div style={{ width: 60, height: 60, border: "1px solid #555", borderRadius: "50%", margin: "auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, textAlign: "center", lineHeight: 1.2, color: "#333" }}>LOGO<br/>DFC</div>
                </td>
                <td colSpan={2} style={{ border: "1px solid #000", textAlign: "center", fontWeight: "bold", fontSize: 12, padding: "4px 8px", letterSpacing: 0.5 }}>
                  PROCESSUS GÉRER LES ARCHIVES ET LA DOCUMENTATION
                </td>
                <td style={{ border: "1px solid #000", padding: "3px 6px", fontSize: 10, whiteSpace: "nowrap" }}>
                  <div><b>Référence :</b> GAD-DI-04-V01</div>
                </td>
              </tr>
              <tr>
                <td colSpan={2} style={{ border: "1px solid #000", textAlign: "center", fontSize: 11, fontWeight: "bold", padding: "3px 8px" }}>
                  Fiche d'imputation du courrier DFC
                </td>
                <td style={{ border: "1px solid #000", padding: "3px 6px", fontSize: 10, whiteSpace: "nowrap" }}>
                  <div><b>Date d'App :</b> 08/04/2026</div>
                  <div><b>Version :</b> 01</div>
                </td>
              </tr>
              <tr>
                <td colSpan={2} style={{ border: "1px solid #000", padding: "3px 8px", fontSize: 10 }}>&nbsp;</td>
                <td style={{ border: "1px solid #000", padding: "3px 6px", fontSize: 10 }}><b>Page 1 sur 1</b></td>
              </tr>
            </tbody>
          </table>

          {/* Titre direction */}
          <div style={{ fontWeight: "bold", fontSize: 11, marginBottom: 10 }}>DIRECTION FINANCIÈRE ET COMPTABLE</div>

          {/* Corps fiche */}
          <div style={{ border: "1.5px solid #000", padding: "10px 14px" }}>

            {/* Dossiers */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 20px", marginBottom: 8, fontSize: 10.5 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                <span style={{ whiteSpace: "nowrap" }}>Dossier service courrier N°</span>
                <EditLine value={fiche.dossierSC} onChange={v => setFiche(f => ({ ...f, dossierSC: v }))} style={{ width: 80 }} />
                <span style={{ whiteSpace: "nowrap", marginLeft: 8 }}>Date du jour</span>
                <EditLine value={fiche.dateSC} onChange={v => setFiche(f => ({ ...f, dateSC: v }))} style={{ width: 90 }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                <span style={{ whiteSpace: "nowrap" }}>Dossier S.DFC N°</span>
                <EditLine value={fiche.dossierSDFC} onChange={v => setFiche(f => ({ ...f, dossierSDFC: v }))} style={{ width: 80 }} />
                <span style={{ whiteSpace: "nowrap", marginLeft: 8 }}>Date du jour</span>
                <EditLine value={fiche.dateSDFC} onChange={v => setFiche(f => ({ ...f, dateSDFC: v }))} style={{ width: 90 }} />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, fontSize: 10.5 }}>
              <span style={{ whiteSpace: "nowrap" }}>Provenance du courrier</span>
              <EditLine value={fiche.provenance} onChange={v => setFiche(f => ({ ...f, provenance: v }))} />
            </div>

            <div style={{ borderTop: "1px solid #555", margin: "8px 0" }}></div>

            {/* Nature */}
            <div style={{ marginBottom: 6, fontSize: 10.5 }}>
              <span style={{ fontWeight: "bold" }}>Nature : </span>
              <span style={{ display: "inline-flex", gap: 14, flexWrap: "wrap", marginLeft: 4 }}>
                {NATURE_TYPES.map(n => (
                  <CB key={n} checked={fiche.naturesCoches.includes(n)} onChange={() => toggle(fiche, "naturesCoches", n)} label={n} />
                ))}
              </span>
            </div>

            {/* Objet */}
            <div style={{ marginBottom: 10, fontSize: 10.5 }}>
              <div style={{ display: "flex", gap: 4, alignItems: "flex-start" }}>
                <span style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>Objet</span>
                <div style={{ flex: 1 }}>
                  <textarea value={fiche.objet} onChange={e => setFiche(f => ({ ...f, objet: e.target.value }))}
                    rows={3} style={{ ...inp, resize: "none", border: "none", borderBottom: "1px solid #333", width: "100%", fontFamily: "serif", fontSize: 11 }} />
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid #555", margin: "8px 0" }}></div>

            {/* Imputé à */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: "bold", fontSize: 10.5, marginBottom: 4 }}>
                Imputé à :
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px" }}>
                {IMPUTATION_DEST.map(d => (
                  <CB key={d} checked={fiche.imputations.includes(d)} onChange={() => toggle(fiche, "imputations", d)} label={d} />
                ))}
              </div>
            </div>

            <div style={{ borderTop: "1px solid #555", margin: "8px 0" }}></div>

            {/* Instructions DFC */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: "bold", fontSize: 10.5, textDecoration: "underline", marginBottom: 6 }}>
                INSTRUCTIONS DU DIRECTEUR FINANCIER ET COMPTABLE
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px 12px" }}>
                {INSTRUCTIONS_DFC.map(ins => (
                  <CB key={ins} checked={fiche.instructions.includes(ins)} onChange={() => toggle(fiche, "instructions", ins)} label={ins} />
                ))}
              </div>
            </div>

            <div style={{ borderTop: "1px solid #555", margin: "8px 0" }}></div>

            {/* Instructions complémentaires */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: "bold", fontSize: 10.5, textDecoration: "underline", marginBottom: 4 }}>
                INSTRUCTIONS COMPLÉMENTAIRES DU D.F.C.
              </div>
              <textarea value={fiche.instructionsCompl} onChange={e => setFiche(f => ({ ...f, instructionsCompl: e.target.value }))}
                rows={3} placeholder="Saisir les instructions complémentaires…"
                style={{ ...inp, resize: "none", border: "none", borderBottom: "1px solid #333", width: "100%", fontFamily: "serif", fontSize: 11 }} />
            </div>

            {/* Date de réaction */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 10.5 }}>
              <span style={{ fontWeight: "bold" }}>DATE DE RÉACTION :</span>
              <EditLine value={fiche.dateReaction} onChange={v => setFiche(f => ({ ...f, dateReaction: v }))} placeholder="jj/mm/aaaa" style={{ width: 120 }} />
            </div>
          </div>

          {/* Pied de page */}
          <div style={{ textAlign: "center", fontStyle: "italic", fontSize: 9, marginTop: 10, color: "#555" }}>
            Avant utilisation d'un document papier, vérifier sa validité
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── App principale ───────────────────────────────────────────────────────────
export default function App() {
  const [courriers, setCourriers] = useState(initialCourriers);
  const [activeNav, setActiveNav] = useState("tableau");
  const [activeSidebar, setActiveSidebar] = useState("entrants");
  const [search, setSearch] = useState("");
  const [filterNature, setFilterNature] = useState("tous");
  const [filterStatut, setFilterStatut] = useState("tous");
  const [filterPrio, setFilterPrio] = useState("tous");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [modal, setModal] = useState(null);
  const [ficheOpen, setFicheOpen] = useState(false);
  const [form, setForm] = useState({});
  const [notification, setNotification] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const PER_PAGE = 8;

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const sidebarFilter = (c) => {
    if (activeSidebar === "entrants") return c.nature === "entrant";
    if (activeSidebar === "sortants") return c.nature === "sortant";
    if (activeSidebar === "internes") return c.nature === "interne";
    if (activeSidebar === "attente") return c.statut === "attente";
    if (activeSidebar === "transmission") return c.statut === "transmis";
    if (activeSidebar === "accuses") return c.statut === "recu";
    if (activeSidebar === "suivi") return c.statut !== "traite";
    if (activeSidebar === "archives") return c.statut === "traite";
    return true;
  };

  const filtered = useMemo(() => courriers.filter(c => {
    const q = search.toLowerCase();
    return (!q || c.ref.toLowerCase().includes(q) || c.objet.toLowerCase().includes(q) || c.expediteur.toLowerCase().includes(q))
      && (filterNature === "tous" || c.nature === filterNature)
      && (filterStatut === "tous" || c.statut === filterStatut)
      && (filterPrio === "tous" || c.priorite === filterPrio || (filterPrio === "normal" && c.priorite === "normale"))
      && sidebarFilter(c);
  }), [courriers, search, filterNature, filterStatut, filterPrio, activeSidebar]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const stats = useMemo(() => ({
    today: courriers.filter(c => c.date === "2025-06-09").length,
    attente: courriers.filter(c => c.statut === "attente").length,
    urgent: courriers.filter(c => c.priorite === "urgent").length,
    traite: courriers.filter(c => c.statut === "traite").length,
  }), [courriers]);

  const counts = {
    entrants: courriers.filter(c => c.nature === "entrant" && c.statut !== "traite").length,
    internes: courriers.filter(c => c.nature === "interne" && c.statut !== "traite").length,
    attente: courriers.filter(c => c.statut === "attente").length,
  };

  const openNew = () => {
    setForm({ objet: "", expediteur: "", nature: "entrant", priorite: "normal", statut: "recu", date: today(), description: "", destinataire: "", dossierSC: "", dossierSDFC: "", provenance: "" });
    setModal("new");
  };

  const saveNew = () => {
    if (!form.objet || !form.expediteur) return notify("Objet et expéditeur obligatoires", "error");
    const c = { ...form, id: Date.now(), ref: nextRef(courriers) };
    setCourriers(prev => [c, ...prev]);
    setModal(null);
    notify(`Courrier ${c.ref} enregistré avec succès`);
  };

  const transmit = () => {
    setCourriers(prev => prev.map(c => c.id === selected.id ? { ...c, statut: "transmis", destinataire: form.destinataire || c.destinataire } : c));
    setModal(null);
    notify(`Courrier transmis à ${form.destinataire || selected.destinataire}`);
  };

  const archive = () => {
    setCourriers(prev => prev.map(c => c.id === selected.id ? { ...c, statut: "traite" } : c));
    setModal(null);
    notify("Courrier archivé et marqué comme traité");
  };

  const saveFiche = (ficheData) => {
    if (selected) {
      setCourriers(prev => prev.map(c => c.id === selected.id ? { ...c, ...ficheData, ficheSaved: true } : c));
    }
    notify("Fiche d'imputation enregistrée");
  };

  const sidebarItems = [
    { key: "entrants", icon: "ti-inbox", label: "Courriers entrants", badge: counts.entrants, badgeColor: "#E24B4A" },
    { key: "sortants", icon: "ti-send", label: "Courriers sortants" },
    { key: "internes", icon: "ti-arrows-exchange", label: "Courriers internes", badge: counts.internes, badgeColor: "#EF9F27", badgeTextColor: "#412402" },
    { key: "attente", icon: "ti-clock", label: "En attente de réponse", badge: counts.attente, badgeColor: "#185FA5" },
    null,
    { key: "transmission", icon: "ti-route", label: "Transmission" },
    { key: "accuses", icon: "ti-file-check", label: "Accusés de réception" },
    { key: "suivi", icon: "ti-bookmark", label: "Suivi & relances" },
    null,
    { key: "archives", icon: "ti-archive", label: "Classement archivé" },
    { key: "recherche", icon: "ti-search", label: "Recherche avancée" },
  ];

  const sidebarLabels = { 0: "Courriers", 4: "Traitement", 8: "Archives" };

  const ModalWrap = ({ children }) => (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setModal(null)}>
      <div onClick={e => e.stopPropagation()} style={{ background: "var(--color-background-primary)", borderRadius: 12, border: "0.5px solid var(--color-border-tertiary)", width: 520, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto" }}>
        {children}
      </div>
    </div>
  );

  const ModalHeader = ({ title, icon }) => (
    <div style={{ padding: "14px 20px", borderBottom: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 500, fontSize: 14 }}>
        <i className={`ti ${icon}`} style={{ fontSize: 17, color: "#185FA5" }} aria-hidden="true"></i>
        {title}
      </div>
      <button onClick={() => setModal(null)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 18 }}><i className="ti ti-x" aria-hidden="true"></i></button>
    </div>
  );

  const Field = ({ label, children }) => (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3, fontWeight: 500 }}>{label}</label>
      {children}
    </div>
  );

  const inp = { width: "100%", padding: "6px 10px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 12.5, fontFamily: "var(--font-sans)" };

  const RapportsView = () => {
    const byNature = { entrant: courriers.filter(c => c.nature === "entrant").length, sortant: courriers.filter(c => c.nature === "sortant").length, interne: courriers.filter(c => c.nature === "interne").length };
    const byStatut = { recu: courriers.filter(c => c.statut === "recu").length, attente: courriers.filter(c => c.statut === "attente").length, transmis: courriers.filter(c => c.statut === "transmis").length, traite: courriers.filter(c => c.statut === "traite").length };
    const total = courriers.length;
    const Bar = ({ val, max, color }) => (
      <div style={{ height: 7, borderRadius: 4, background: "var(--color-background-tertiary)", marginTop: 5 }}>
        <div style={{ height: 7, borderRadius: 4, background: color, width: `${Math.round((val / Math.max(max, 1)) * 100)}%` }}></div>
      </div>
    );
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 18 }}>
          {[
            { l: "Total courriers", v: total, c: "#185FA5" },
            { l: "Taux de clôture", v: `${Math.round((byStatut.traite / total) * 100)} %`, c: "#3B6D11" },
            { l: "Urgents", v: courriers.filter(c => c.priorite === "urgent").length, c: "#A32D2D" },
          ].map(s => (
            <div key={s.l} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 4 }}>{s.l}</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: s.c }}>{s.v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { title: "Par nature", data: byNature, cfg: NATURE_CONFIG },
            { title: "Par statut", data: byStatut, cfg: STATUT_CONFIG },
          ].map(g => (
            <div key={g.title} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "14px 16px" }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>{g.title}</div>
              {Object.entries(g.data).map(([k, v]) => (
                <div key={k} style={{ marginBottom: 9 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <span style={{ color: g.cfg[k]?.color }}>{g.cfg[k]?.label}</span>
                    <span style={{ fontWeight: 500 }}>{v}</span>
                  </div>
                  <Bar val={v} max={total} color={g.cfg[k]?.color} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--color-text-primary)", minHeight: "100vh", background: "var(--color-background-tertiary)" }}>
      <h2 className="sr-only">Application de traitement des courriers — DFC</h2>

      {notification && (
        <div style={{ position: "fixed", top: 16, right: 16, zIndex: 300, background: notification.type === "error" ? "#FCEBEB" : "#EAF3DE", color: notification.type === "error" ? "#791F1F" : "#27500A", border: `0.5px solid ${notification.type === "error" ? "#F09595" : "#C0DD97"}`, borderRadius: 8, padding: "10px 16px", fontSize: 12.5, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
          <i className={`ti ${notification.type === "error" ? "ti-alert-circle" : "ti-check"}`} aria-hidden="true"></i>
          {notification.msg}
        </div>
      )}

      {/* FICHE IMPUTATION */}
      {ficheOpen && (
        <FicheImputation
          courrier={selected}
          onClose={() => setFicheOpen(false)}
          onSave={saveFiche}
        />
      )}

      {/* TOP BAR */}
      <div style={{ background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}><span style={{ color: "#185FA5" }}>DFC</span> · Gestion des courriers</div>
          <nav style={{ display: "flex", gap: 3 }}>
            {[{ k: "tableau", l: "Tableau de bord" }, { k: "registre", l: "Registre" }, { k: "envoi", l: "Envoi" }, { k: "rapports", l: "Rapports" }].map(n => (
              <button key={n.k} onClick={() => setActiveNav(n.k)} style={{ padding: "5px 13px", borderRadius: 20, fontSize: 12, cursor: "pointer", border: "0.5px solid transparent", color: activeNav === n.k ? "#0C447C" : "var(--color-text-secondary)", background: activeNav === n.k ? "#E6F1FB" : "transparent", fontFamily: "var(--font-sans)", fontWeight: activeNav === n.k ? 500 : 400 }}>
                {n.l}
              </button>
            ))}
          </nav>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative", fontSize: 18, color: "var(--color-text-secondary)" }}>
            <i className="ti ti-bell" aria-hidden="true"></i>
            <div style={{ position: "absolute", top: -2, right: -2, width: 7, height: 7, background: "#E24B4A", borderRadius: "50%", border: "1.5px solid var(--color-background-primary)" }}></div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#E6F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, color: "#185FA5" }}>SD</div>
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Secrétaire DFC</span>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", minHeight: "calc(100vh - 49px)" }}>
        {/* SIDEBAR */}
        <aside style={{ background: "var(--color-background-primary)", borderRight: "0.5px solid var(--color-border-tertiary)", padding: "12px 0", position: "sticky", top: 49, height: "calc(100vh - 49px)", overflowY: "auto" }}>
          {sidebarItems.map((item, i) => {
            if (item === null) return <div key={`sep-${i}`} style={{ height: 1, background: "var(--color-border-tertiary)", margin: "6px 0" }}></div>;
            const label = sidebarLabels[i];
            const isActive = activeSidebar === item.key && activeNav !== "tableau";
            return (
              <div key={item.key}>
                {label && <div style={{ fontSize: 10, fontWeight: 500, color: "var(--color-text-tertiary)", padding: "8px 14px 3px", letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>}
                <button onClick={() => { setActiveSidebar(item.key); setActiveNav("registre"); setPage(1); }} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12.5, color: isActive ? "#0C447C" : "var(--color-text-secondary)", background: isActive ? "#E6F1FB" : "transparent", border: "none", width: "100%", textAlign: "left", fontFamily: "var(--font-sans)", fontWeight: isActive ? 500 : 400 }}>
                  <i className={`ti ${item.icon}`} style={{ fontSize: 15 }} aria-hidden="true"></i>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge > 0 && <span style={{ background: item.badgeColor || "#E24B4A", color: item.badgeTextColor || "#fff", fontSize: 10, padding: "1px 6px", borderRadius: 10, fontWeight: 500 }}>{item.badge}</span>}
                </button>
              </div>
            );
          })}
        </aside>

        {/* MAIN */}
        <main style={{ padding: 18, background: "var(--color-background-secondary)" }}>

          {/* TABLEAU DE BORD */}
          {activeNav === "tableau" && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 17, fontWeight: 500, marginBottom: 3 }}>Tableau de bord</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Synthèse de l'activité courrier — DFC</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 16 }}>
                {[
                  { label: "Reçus aujourd'hui", value: stats.today, color: "#185FA5", icon: "ti-inbox" },
                  { label: "En attente", value: stats.attente, color: "#BA7517", icon: "ti-clock" },
                  { label: "Urgents", value: stats.urgent, color: "#A32D2D", icon: "ti-alert-circle" },
                  { label: "Traités ce mois", value: stats.traite, color: "#3B6D11", icon: "ti-check" },
                ].map(s => (
                  <div key={s.label} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                      <i className={`ti ${s.icon}`} style={{ fontSize: 15, color: s.color }} aria-hidden="true"></i>
                      <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{s.label}</span>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 500, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "14px 16px", marginBottom: 14 }}>
                <div style={{ fontWeight: 500, marginBottom: 12, fontSize: 13 }}>Courriers urgents en attente</div>
                {courriers.filter(c => c.priorite === "urgent" && c.statut !== "traite").map(c => (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", cursor: "pointer" }}
                    onClick={() => { setSelected(c); setModal("detail"); }}>
                    <i className="ti ti-alert-circle" style={{ color: "#A32D2D", fontSize: 15 }} aria-hidden="true"></i>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 12 }}>{c.objet}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{c.expediteur} · {fmtDate(c.date)}</div>
                    </div>
                    <Chip type={c.statut} config={STATUT_CONFIG} />
                    <button onClick={e => { e.stopPropagation(); setSelected(c); setFicheOpen(true); }} style={{ background: "#E6F1FB", color: "#0C447C", border: "0.5px solid #B5D4F4", borderRadius: 6, padding: "3px 8px", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontFamily: "var(--font-sans)", whiteSpace: "nowrap" }}>
                      <i className="ti ti-file-description" style={{ fontSize: 13 }} aria-hidden="true"></i>Fiche
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: "right" }}>
                <button onClick={() => { setActiveNav("registre"); setActiveSidebar("entrants"); }} style={{ background: "#185FA5", color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "var(--font-sans)" }}>
                  Voir le registre complet <i className="ti ti-arrow-right" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          )}

          {/* RAPPORTS */}
          {activeNav === "rapports" && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 17, fontWeight: 500, marginBottom: 3 }}>Rapports & statistiques</div>
              </div>
              <RapportsView />
            </div>
          )}

          {/* ENVOI */}
          {activeNav === "envoi" && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 17, fontWeight: 500, marginBottom: 3 }}>Préparer un envoi</div>
              </div>
              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: 20, maxWidth: 560 }}>
                {["objet", "expediteur", "destinataire"].map(k => (
                  <Field key={k} label={{ objet: "Objet", expediteur: "Expéditeur / Service émetteur", destinataire: "Destinataire" }[k]}>
                    <input style={inp} value={form[k] || ""} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} />
                  </Field>
                ))}
                <Field label="Description">
                  <textarea rows={3} style={{ ...inp, resize: "vertical" }} value={form.description || ""} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                </Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                  <Field label="Nature">
                    <select style={inp} value={form.nature || "sortant"} onChange={e => setForm(p => ({ ...p, nature: e.target.value }))}>
                      <option value="sortant">Sortant</option><option value="interne">Interne</option>
                    </select>
                  </Field>
                  <Field label="Priorité">
                    <select style={inp} value={form.priorite || "normal"} onChange={e => setForm(p => ({ ...p, priorite: e.target.value }))}>
                      <option value="urgent">Urgent</option><option value="haute">Haute</option><option value="normal">Normal</option>
                    </select>
                  </Field>
                  <Field label="Date">
                    <input type="date" style={inp} value={form.date || today()} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                  </Field>
                </div>
                <button onClick={() => {
                  if (!form.objet || !form.expediteur) return notify("Objet et expéditeur requis", "error");
                  const c = { ...form, id: Date.now(), ref: nextRef(courriers), statut: "recu", nature: form.nature || "sortant", priorite: form.priorite || "normal", date: form.date || today() };
                  setCourriers(prev => [c, ...prev]); setForm({}); notify(`Courrier ${c.ref} enregistré`);
                }} style={{ background: "#185FA5", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12, cursor: "pointer", fontFamily: "var(--font-sans)" }}>
                  Enregistrer
                </button>
              </div>
            </div>
          )}

          {/* REGISTRE */}
          {activeNav === "registre" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "6px 10px" }}>
                  <i className="ti ti-search" style={{ color: "var(--color-text-tertiary)", fontSize: 15 }} aria-hidden="true"></i>
                  <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Rechercher par référence, objet, expéditeur…" style={{ border: "none", background: "transparent", fontSize: 12.5, color: "var(--color-text-primary)", outline: "none", width: "100%", fontFamily: "var(--font-sans)" }} />
                  {search && <button onClick={() => setSearch("")} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--color-text-tertiary)", fontSize: 14 }}><i className="ti ti-x" aria-hidden="true"></i></button>}
                </div>
                <button onClick={() => setShowFilters(f => !f)} style={{ background: showFilters ? "#E6F1FB" : "var(--color-background-primary)", color: showFilters ? "#0C447C" : "var(--color-text-secondary)", border: `0.5px solid ${showFilters ? "#B5D4F4" : "var(--color-border-secondary)"}`, borderRadius: 8, padding: "7px 10px", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--font-sans)" }}>
                  <i className="ti ti-filter" aria-hidden="true"></i> Filtres
                </button>
                <button onClick={openNew} style={{ background: "#185FA5", color: "#fff", border: "none", borderRadius: 8, padding: "7px 12px", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap", fontFamily: "var(--font-sans)" }}>
                  <i className="ti ti-plus" aria-hidden="true"></i> Nouveau courrier
                </button>
              </div>

              {showFilters && (
                <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "12px 14px", marginBottom: 12, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                  {[
                    { label: "Nature", val: filterNature, set: setFilterNature, opts: [["tous","Toutes natures"],["entrant","Entrant"],["sortant","Sortant"],["interne","Interne"]] },
                    { label: "Statut", val: filterStatut, set: setFilterStatut, opts: [["tous","Tous statuts"],["recu","Reçu"],["attente","En attente"],["transmis","Transmis"],["traite","Traité"]] },
                    { label: "Priorité", val: filterPrio, set: setFilterPrio, opts: [["tous","Toutes priorités"],["urgent","Urgent"],["haute","Haute"],["normal","Normal"]] },
                  ].map(f => (
                    <div key={f.label}>
                      <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 3 }}>{f.label}</label>
                      <select value={f.val} onChange={e => { f.set(e.target.value); setPage(1); }} style={inp}>
                        {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 12 }}>
                {[
                  { label: "Reçus aujourd'hui", value: stats.today, color: "#185FA5" },
                  { label: "En attente", value: stats.attente, color: "#BA7517" },
                  { label: "Urgents", value: stats.urgent, color: "#A32D2D" },
                  { label: "Traités", value: stats.traite, color: "#3B6D11" },
                ].map(s => (
                  <div key={s.label} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 10, color: "var(--color-text-secondary)", marginBottom: 3 }}>{s.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 500, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 95px 85px 85px 110px", borderBottom: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-secondary)", padding: "7px 14px", fontSize: 10.5, fontWeight: 500, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  <div>Réf.</div><div>Objet / Expéditeur</div><div>Nature</div><div>Priorité</div><div>Statut</div><div style={{ textAlign: "right" }}>Actions</div>
                </div>
                {paginated.length === 0 && (
                  <div style={{ padding: "32px 0", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: 13 }}>
                    <i className="ti ti-inbox-off" style={{ fontSize: 26, display: "block", marginBottom: 8 }} aria-hidden="true"></i>
                    Aucun courrier trouvé
                  </div>
                )}
                {paginated.map((c, i) => (
                  <div key={c.id} onClick={() => { setSelected(c); setModal("detail"); }}
                    style={{ display: "grid", gridTemplateColumns: "80px 1fr 95px 85px 85px 110px", padding: "9px 14px", borderBottom: i < paginated.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none", alignItems: "center", cursor: "pointer", background: selected?.id === c.id ? "#dceefb" : "transparent" }}
                    onMouseEnter={e => { if (selected?.id !== c.id) e.currentTarget.style.background = "#f0f7ff"; }}
                    onMouseLeave={e => { if (selected?.id !== c.id) e.currentTarget.style.background = "transparent"; }}>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-secondary)", fontWeight: 500 }}>{c.ref}</div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 12, color: "var(--color-text-primary)" }}>{c.objet}</div>
                      <div style={{ fontSize: 10.5, color: "var(--color-text-secondary)", marginTop: 1 }}>{c.expediteur} · {fmtDate(c.date)}</div>
                    </div>
                    <div><Chip type={c.nature} config={NATURE_CONFIG} /></div>
                    <div><Chip type={c.priorite} config={PRIO_CONFIG} /></div>
                    <div><Chip type={c.statut} config={STATUT_CONFIG} /></div>
                    <div style={{ display: "flex", gap: 3, justifyContent: "flex-end" }} onClick={e => e.stopPropagation()}>
                      <button onClick={() => { setSelected(c); setModal("detail"); }} title="Détail" style={{ width: 26, height: 26, borderRadius: 4, border: "0.5px solid var(--color-border-tertiary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ti ti-eye" aria-hidden="true"></i></button>
                      <button onClick={() => { setSelected(c); setFicheOpen(true); }} title="Fiche d'imputation" style={{ width: 26, height: 26, borderRadius: 4, border: "0.5px solid #B5D4F4", background: "#E6F1FB", cursor: "pointer", color: "#0C447C", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ti ti-file-description" aria-hidden="true"></i></button>
                      <button onClick={() => { setSelected(c); setForm({ destinataire: c.destinataire }); setModal("transmit"); }} title="Transmettre" style={{ width: 26, height: 26, borderRadius: 4, border: "0.5px solid var(--color-border-tertiary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ti ti-route" aria-hidden="true"></i></button>
                      <button onClick={() => { setSelected(c); setModal("archive"); }} title="Archiver" style={{ width: 26, height: 26, borderRadius: 4, border: "0.5px solid var(--color-border-tertiary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ti ti-archive" aria-hidden="true"></i></button>
                    </div>
                  </div>
                ))}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", borderTop: "0.5px solid var(--color-border-tertiary)", fontSize: 11, color: "var(--color-text-secondary)" }}>
                  <span>{filtered.length === 0 ? 0 : (page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} sur {filtered.length} courrier{filtered.length > 1 ? "s" : ""}</span>
                  <div style={{ display: "flex", gap: 3 }}>
                    <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} style={{ width:26,height:26,borderRadius:4,border:"0.5px solid var(--color-border-tertiary)",background:"transparent",cursor:page===1?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:page===1?0.4:1,fontSize:14 }}><i className="ti ti-chevron-left" aria-hidden="true"></i></button>
                    {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
                      <button key={p} onClick={()=>setPage(p)} style={{ width:26,height:26,borderRadius:4,border:`0.5px solid ${page===p?"#B5D4F4":"var(--color-border-tertiary)"}`,background:page===p?"#E6F1FB":"transparent",color:page===p?"#0C447C":"var(--color-text-secondary)",cursor:"pointer",fontSize:12,fontWeight:page===p?500:400,fontFamily:"var(--font-sans)" }}>{p}</button>
                    ))}
                    <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ width:26,height:26,borderRadius:4,border:"0.5px solid var(--color-border-tertiary)",background:"transparent",cursor:page===totalPages?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:page===totalPages?0.4:1,fontSize:14 }}><i className="ti ti-chevron-right" aria-hidden="true"></i></button>
                  </div>
                  <span>{PER_PAGE} / page</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL NOUVEAU */}
      {modal === "new" && (
        <ModalWrap>
          <ModalHeader title="Enregistrer un courrier" icon="ti-file-plus" />
          <div style={{ padding: "14px 20px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ gridColumn: "1/-1" }}>
                <Field label="Objet *"><input style={inp} value={form.objet||""} onChange={e=>setForm(p=>({...p,objet:e.target.value}))} /></Field>
              </div>
              <Field label="Expéditeur *"><input style={inp} value={form.expediteur||""} onChange={e=>setForm(p=>({...p,expediteur:e.target.value}))} /></Field>
              <Field label="Destinataire"><input style={inp} value={form.destinataire||""} onChange={e=>setForm(p=>({...p,destinataire:e.target.value}))} /></Field>
              <Field label="Provenance"><input style={inp} value={form.provenance||""} onChange={e=>setForm(p=>({...p,provenance:e.target.value}))} /></Field>
              <Field label="Dossier S.DFC N°"><input style={inp} value={form.dossierSDFC||""} onChange={e=>setForm(p=>({...p,dossierSDFC:e.target.value}))} /></Field>
              <Field label="Nature">
                <select style={inp} value={form.nature||"entrant"} onChange={e=>setForm(p=>({...p,nature:e.target.value}))}>
                  <option value="entrant">Entrant</option><option value="sortant">Sortant</option><option value="interne">Interne</option>
                </select>
              </Field>
              <Field label="Priorité">
                <select style={inp} value={form.priorite||"normal"} onChange={e=>setForm(p=>({...p,priorite:e.target.value}))}>
                  <option value="urgent">Urgent</option><option value="haute">Haute</option><option value="normal">Normal</option>
                </select>
              </Field>
              <Field label="Date"><input type="date" style={inp} value={form.date||today()} onChange={e=>setForm(p=>({...p,date:e.target.value}))} /></Field>
              <Field label="Statut">
                <select style={inp} value={form.statut||"recu"} onChange={e=>setForm(p=>({...p,statut:e.target.value}))}>
                  <option value="recu">Reçu</option><option value="attente">En attente</option><option value="transmis">Transmis</option>
                </select>
              </Field>
              <div style={{ gridColumn:"1/-1" }}>
                <Field label="Description"><textarea rows={2} style={{...inp,resize:"vertical"}} value={form.description||""} onChange={e=>setForm(p=>({...p,description:e.target.value}))} /></Field>
              </div>
            </div>
          </div>
          <div style={{ padding:"10px 20px",borderTop:"0.5px solid var(--color-border-tertiary)",display:"flex",justifyContent:"flex-end",gap:8 }}>
            <button onClick={()=>setModal(null)} style={{ padding:"6px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"transparent",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Annuler</button>
            <button onClick={saveNew} style={{ padding:"6px 14px",borderRadius:8,border:"none",background:"#185FA5",color:"#fff",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Enregistrer</button>
          </div>
        </ModalWrap>
      )}

      {/* MODAL DETAIL */}
      {modal === "detail" && selected && (
        <ModalWrap>
          <ModalHeader title={`Courrier ${selected.ref}`} icon="ti-file-description" />
          <div style={{ padding:"14px 20px" }}>
            <div style={{ display:"flex",gap:6,marginBottom:12,flexWrap:"wrap" }}>
              <Chip type={selected.nature} config={NATURE_CONFIG} />
              <Chip type={selected.priorite} config={PRIO_CONFIG} />
              <Chip type={selected.statut} config={STATUT_CONFIG} />
              {selected.ficheSaved && <span style={{ display:"inline-flex",alignItems:"center",gap:3,padding:"2px 8px",borderRadius:10,fontSize:11,fontWeight:500,background:"#EEEDFE",color:"#3C3489" }}><i className="ti ti-file-check" style={{fontSize:12}} aria-hidden="true"></i>Fiche enregistrée</span>}
            </div>
            {[["Référence",selected.ref],["Objet",selected.objet],["Expéditeur",selected.expediteur],["Destinataire",selected.destinataire||"—"],["Provenance",selected.provenance||"—"],["Date",fmtDate(selected.date)],["Description",selected.description||"—"]].map(([k,v])=>(
              <div key={k} style={{ marginBottom:9 }}>
                <div style={{ fontSize:10.5,color:"var(--color-text-secondary)",marginBottom:1 }}>{k}</div>
                <div style={{ fontSize:12.5,fontFamily:k==="Référence"?"var(--font-mono)":"var(--font-sans)",fontWeight:k==="Référence"?500:400 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ padding:"10px 20px",borderTop:"0.5px solid var(--color-border-tertiary)",display:"flex",gap:8,flexWrap:"wrap",justifyContent:"flex-end" }}>
            <button onClick={()=>{setFicheOpen(true);setModal(null);}} style={{ padding:"6px 12px",borderRadius:8,border:"0.5px solid #B5D4F4",background:"#E6F1FB",color:"#0C447C",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:5,fontFamily:"var(--font-sans)" }}><i className="ti ti-file-description" aria-hidden="true"></i>Fiche d'imputation</button>
            <button onClick={()=>{setForm({destinataire:selected.destinataire});setModal("transmit");}} style={{ padding:"6px 12px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"transparent",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:5,fontFamily:"var(--font-sans)" }}><i className="ti ti-route" aria-hidden="true"></i>Transmettre</button>
            <button onClick={()=>setModal("archive")} style={{ padding:"6px 12px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"transparent",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:5,fontFamily:"var(--font-sans)" }}><i className="ti ti-archive" aria-hidden="true"></i>Archiver</button>
            <button onClick={()=>setModal(null)} style={{ padding:"6px 14px",borderRadius:8,border:"none",background:"#185FA5",color:"#fff",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Fermer</button>
          </div>
        </ModalWrap>
      )}

      {/* MODAL TRANSMISSION */}
      {modal === "transmit" && selected && (
        <ModalWrap>
          <ModalHeader title="Transmettre le courrier" icon="ti-route" />
          <div style={{ padding:"14px 20px" }}>
            <div style={{ background:"#E6F1FB",borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:12,color:"#0C447C" }}>
              <strong>{selected.ref}</strong> — {selected.objet}
            </div>
            <Field label="Transmettre à *"><input style={inp} value={form.destinataire||""} onChange={e=>setForm(p=>({...p,destinataire:e.target.value}))} placeholder="Service ou personne" /></Field>
            <Field label="Instructions"><textarea rows={2} style={{...inp,resize:"vertical"}} value={form.note||""} onChange={e=>setForm(p=>({...p,note:e.target.value}))} /></Field>
          </div>
          <div style={{ padding:"10px 20px",borderTop:"0.5px solid var(--color-border-tertiary)",display:"flex",justifyContent:"flex-end",gap:8 }}>
            <button onClick={()=>setModal("detail")} style={{ padding:"6px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"transparent",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Retour</button>
            <button onClick={transmit} style={{ padding:"6px 14px",borderRadius:8,border:"none",background:"#185FA5",color:"#fff",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Confirmer</button>
          </div>
        </ModalWrap>
      )}

      {/* MODAL ARCHIVE */}
      {modal === "archive" && selected && (
        <ModalWrap>
          <ModalHeader title="Archiver le courrier" icon="ti-archive" />
          <div style={{ padding:"14px 20px" }}>
            <div style={{ background:"#FAEEDA",borderRadius:8,padding:"10px 12px",fontSize:12,color:"#633806",marginBottom:10 }}>
              Le courrier sera marqué <strong>Traité</strong> et archivé.
            </div>
            <div style={{ fontSize:12.5 }}><strong>{selected.ref}</strong> — {selected.objet}</div>
          </div>
          <div style={{ padding:"10px 20px",borderTop:"0.5px solid var(--color-border-tertiary)",display:"flex",justifyContent:"flex-end",gap:8 }}>
            <button onClick={()=>setModal("detail")} style={{ padding:"6px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"transparent",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Annuler</button>
            <button onClick={archive} style={{ padding:"6px 14px",borderRadius:8,border:"none",background:"#3B6D11",color:"#fff",cursor:"pointer",fontSize:12,fontFamily:"var(--font-sans)" }}>Confirmer</button>
          </div>
        </ModalWrap>
      )}
    </div>
  );
}
