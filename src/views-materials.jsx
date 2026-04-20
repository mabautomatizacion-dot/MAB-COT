// Materials library view + bulk import modal

function MaterialsView({ state, setState }) {
  const [q, setQ] = React.useState("");
  const [cat, setCat] = React.useState("Todas");
  const [importOpen, setImportOpen] = React.useState(false);
  const cats = ["Todas", ...Array.from(new Set(state.materials.map(m => m.cat))).sort()];

  const filtered = state.materials.filter(m => {
    if (cat !== "Todas" && m.cat !== cat) return false;
    if (!q) return true;
    const t = (m.sku + " " + m.desc + " " + m.cat).toLowerCase();
    return t.includes(q.toLowerCase());
  });

  const update = (id, patch) => setState(s => ({
    ...s,
    materials: s.materials.map(m => m.id === id ? { ...m, ...patch } : m),
  }));
  const remove = (id) => setState(s => ({ ...s, materials: s.materials.filter(m => m.id !== id) }));
  const add = () => setState(s => ({
    ...s,
    materials: [{ id: uid("m"), sku: "", desc: "Nuevo ítem", unit: "un", price: 0, margin: 20, cat: cat === "Todas" ? "Iluminación" : cat }, ...s.materials],
  }));

  return (
    <>
      <Topbar
        title="Biblioteca de materiales"
        crumb="Catálogo"
        actions={
          <>
            <button className="btn" onClick={() => setImportOpen(true)}>
              <Icon.upload /> Importar masivo
            </button>
            <button className="btn primary" onClick={add}>
              <Icon.plus /> Nuevo material
            </button>
          </>
        }
      />
      <div className="content narrow">
        <div className="card">
          <div className="card-head">
            <div className="row" style={{flex:1, gap: 10}}>
              <div className="row" style={{flex:1, maxWidth: 360, gap: 8, padding: "6px 10px", border:"1px solid var(--line-strong)", borderRadius: 8}}>
                <Icon.search size={16} />
                <input value={q} onChange={e => setQ(e.target.value)}
                       placeholder="Buscar por SKU, descripción o categoría…"
                       style={{border:0, background:"transparent", flex:1, outline:"none"}} />
              </div>
              <select className="btn" value={cat} onChange={e => setCat(e.target.value)}
                      style={{appearance:"auto"}}>
                {cats.map(c => <option key={c}>{c}</option>)}
              </select>
              <span className="muted" style={{fontSize:12}}>{filtered.length} de {state.materials.length}</span>
            </div>
          </div>
          <div className="card-body flush" style={{maxHeight:"calc(100vh - 280px)", overflow:"auto"}}>
            <table className="data">
              <thead>
                <tr>
                  <th style={{width: 130}}>SKU</th>
                  <th>Descripción</th>
                  <th style={{width: 150}}>Categoría</th>
                  <th style={{width: 70}}>Unidad</th>
                  <th style={{width: 130}} className="num">Precio neto</th>
                  <th style={{width: 80}} className="num">Margen %</th>
                  <th style={{width: 44}}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty">
                      <div className="ico">∅</div>
                      Sin resultados — ajusta el filtro o agrega un nuevo material.
                    </div>
                  </td></tr>
                ) : filtered.map(m => (
                  <tr key={m.id}>
                    <td className="mono">
                      <input value={m.sku} onChange={e => update(m.id, { sku: e.target.value })} />
                    </td>
                    <td>
                      <input value={m.desc} onChange={e => update(m.id, { desc: e.target.value })} />
                    </td>
                    <td>
                      <input value={m.cat} onChange={e => update(m.id, { cat: e.target.value })} />
                    </td>
                    <td>
                      <input value={m.unit} onChange={e => update(m.id, { unit: e.target.value })} />
                    </td>
                    <td className="num">
                      <input className="num" type="number" value={m.price}
                             onChange={e => update(m.id, { price: +e.target.value })} />
                    </td>
                    <td className="num">
                      <input className="num" type="number" value={m.margin}
                             onChange={e => update(m.id, { margin: +e.target.value })} />
                    </td>
                    <td>
                      <button className="btn danger icon" onClick={() => remove(m.id)} title="Eliminar">
                        <Icon.trash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {importOpen && <ImportModal onClose={() => setImportOpen(false)}
                                  onConfirm={(rows) => {
                                    setState(s => ({ ...s, materials: [...rows, ...s.materials] }));
                                    setImportOpen(false);
                                  }} />}
    </>
  );
}

function ImportModal({ onClose, onConfirm }) {
  const [raw, setRaw] = React.useState(
    "ILU-PAN-30\tPanel LED 30x120 40W 4000K\tun\t24900\t22\tIluminación\n" +
    "CON-EVA-2x1\tCable EVA 2x1.5mm² flexible\tm\t720\t20\tConductores"
  );
  const [sep, setSep] = React.useState("auto");

  const parsed = React.useMemo(() => {
    if (!raw.trim()) return [];
    const splitter = sep === "auto"
      ? (raw.includes("\t") ? "\t" : (raw.includes(";") ? ";" : ","))
      : sep;
    return raw.trim().split("\n").map((line, i) => {
      const cells = line.split(splitter).map(c => c.trim());
      const [sku, desc, unit, price, margin, cat] = cells;
      return {
        id: uid("m"),
        sku: sku || "",
        desc: desc || "(sin descripción)",
        unit: unit || "un",
        price: +(price || 0),
        margin: +(margin || 20),
        cat: cat || "Sin categoría",
        _ok: !!desc && !isNaN(+price),
      };
    });
  }, [raw, sep]);
  const okCount = parsed.filter(r => r._ok).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Importar materiales masivamente</h2>
          <button className="btn ghost" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body stack" style={{gap:16}}>
          <div className="muted" style={{fontSize:12.5, lineHeight:1.5}}>
            Pega desde Excel / Google Sheets. <b>Columnas en orden:</b> <span className="mono">SKU · Descripción · Unidad · Precio · Margen % · Categoría</span>.
            El separador se detecta automáticamente (Tab, «;» o «,»).
          </div>
          <div className="row">
            <label className="muted" style={{fontSize:11.5,fontWeight:600,textTransform:"uppercase",letterSpacing:".08em"}}>Separador</label>
            <select className="btn sm" value={sep} onChange={e => setSep(e.target.value)}>
              <option value="auto">Auto</option>
              <option value="\t">Tab</option>
              <option value=",">Coma</option>
              <option value=";">Punto y coma</option>
            </select>
          </div>
          <textarea value={raw} onChange={e => setRaw(e.target.value)}
                    style={{width:"100%", minHeight:160, fontFamily:"var(--mono)", fontSize:12, padding:10, border:"1px solid var(--line-strong)", borderRadius:8}} />

          {parsed.length > 0 && (
            <div className="card">
              <div className="card-head">
                <div className="row" style={{gap:10}}>
                  <b style={{fontSize:13}}>Vista previa</b>
                  <span className="badge ok">{okCount} válidos</span>
                  {parsed.length - okCount > 0 && <span className="badge">{parsed.length - okCount} con errores</span>}
                </div>
              </div>
              <div className="card-body flush" style={{maxHeight:220, overflow:"auto"}}>
                <table className="data">
                  <thead><tr>
                    <th>SKU</th><th>Descripción</th><th>Unidad</th>
                    <th className="num">Precio</th><th className="num">Margen %</th><th>Categoría</th>
                  </tr></thead>
                  <tbody>
                    {parsed.map(r => (
                      <tr key={r.id} style={{opacity: r._ok ? 1 : .5}}>
                        <td className="mono">{r.sku}</td>
                        <td>{r.desc}</td>
                        <td>{r.unit}</td>
                        <td className="num">{clp(r.price)}</td>
                        <td className="num">{r.margin}%</td>
                        <td>{r.cat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="row" style={{justifyContent:"flex-end"}}>
            <button className="btn" onClick={onClose}>Cancelar</button>
            <button className="btn primary" disabled={okCount === 0}
                    onClick={() => onConfirm(parsed.filter(r => r._ok).map(({_ok, ...r}) => r))}>
              <Icon.check /> Importar {okCount} materiales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MaterialsView, ImportModal });
