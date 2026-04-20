// Quote editor view

function QuoteView({ state, setState, totals, tweaks }) {
  const q = state.quote;
  const setQ = (patch) => setState(s => ({ ...s, quote: { ...s.quote, ...patch } }));
  const setClient = (patch) => setQ({ client: { ...q.client, ...patch } });
  const setCond = (patch) => setQ({ conditions: { ...q.conditions, ...patch } });

  // Items
  const updItem = (id, patch) => setQ({ items: q.items.map(i => i.id === id ? { ...i, ...patch } : i) });
  const delItem = (id) => setQ({ items: q.items.filter(i => i.id !== id) });
  const addItem = () => setQ({
    items: [...q.items, { id: uid("i"), mid: "", qty: 1, price: 0, margin: 20, desc: "", unit: "un", sku: "" }],
  });
  const pickMat = (id, mid) => {
    const m = state.materials.find(x => x.id === mid);
    if (!m) return;
    updItem(id, { mid, sku: m.sku, desc: m.desc, unit: m.unit, price: m.price, margin: m.margin });
  };

  // HH
  const updHH = (id, patch) => setQ({ hh: q.hh.map(h => h.id === id ? { ...h, ...patch } : h) });
  const delHH = (id) => setQ({ hh: q.hh.filter(h => h.id !== id) });
  const addHH = () => setQ({
    hh: [...q.hh, { id: uid("h"), rid: "", qty: 8, rate: 0, role: "" }],
  });
  const pickRole = (id, rid) => {
    const r = state.roles.find(x => x.id === rid);
    if (!r) return;
    updHH(id, { rid, role: r.role, rate: r.rate });
  };

  return (
    <>
      <Topbar
        title={q.projectName}
        crumb={<>Cotización <span className="mono">{q.id}</span> · {statusBadge(q.status)}</>}
        actions={
          <>
            <button className="btn"><Icon.copy /> Duplicar</button>
            <button className="btn dark"><Icon.check /> Marcar enviada</button>
            <button className="btn primary" onClick={() => setState(s => ({...s, route:"print"}))}>
              <Icon.print /> Imprimir / Exportar
            </button>
          </>
        }
      />
      <div className="content">
        <div className="quote-layout">
          <div>
            {/* Cliente */}
            <div className="section-title">
              <span className="n">01</span>
              <h3>Datos del cliente</h3>
            </div>
            <div className="card"><div className="card-body">
              <div className="grid-2">
                <div className="field">
                  <label>Razón social</label>
                  <input value={q.client.name} onChange={e => setClient({ name: e.target.value })} />
                </div>
                <div className="field">
                  <label>RUT</label>
                  <input value={q.client.rut} onChange={e => setClient({ rut: e.target.value })} />
                </div>
                <div className="field">
                  <label>Contacto</label>
                  <input value={q.client.contact} onChange={e => setClient({ contact: e.target.value })} />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input value={q.client.email} onChange={e => setClient({ email: e.target.value })} />
                </div>
                <div className="field">
                  <label>Teléfono</label>
                  <input value={q.client.phone} onChange={e => setClient({ phone: e.target.value })} />
                </div>
                <div className="field">
                  <label>Dirección</label>
                  <input value={q.client.address} onChange={e => setClient({ address: e.target.value })} />
                </div>
              </div>
              <div className="grid-2" style={{marginTop: 14}}>
                <div className="field">
                  <label>Nombre del proyecto</label>
                  <input value={q.projectName} onChange={e => setQ({ projectName: e.target.value })} />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Fecha emisión</label>
                    <input type="date" value={q.createdAt} onChange={e => setQ({ createdAt: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Válida hasta</label>
                    <input type="date" value={q.validUntil} onChange={e => setQ({ validUntil: e.target.value })} />
                  </div>
                </div>
              </div>
            </div></div>

            {/* Materiales */}
            <div className="section-title">
              <span className="n">02</span>
              <h3>Detalle de materiales</h3>
              <span className="hint">{q.items.length} ítems · {clp(totals.matClient)} cliente</span>
            </div>
            <div className="card">
              <div className="card-head">
                <div className="row" style={{gap:8}}>
                  <span className="badge brand">Neto {clp(totals.matNet)}</span>
                  <span className="badge">Margen {clp(totals.matMarg)}</span>
                </div>
                <button className="btn primary sm" onClick={addItem}>
                  <Icon.plus /> Agregar material
                </button>
              </div>
              <div className="card-body flush" style={{overflow:"auto"}}>
                <table className="data">
                  <thead>
                    <tr>
                      <th style={{width: 220}}>Material (catálogo)</th>
                      <th>Descripción</th>
                      <th style={{width: 60}}>Un.</th>
                      <th style={{width: 90}} className="num">Cant.</th>
                      <th style={{width: 120}} className="num">Precio neto</th>
                      <th style={{width: 80}} className="num">Marg. %</th>
                      <th style={{width: 130}} className="num">Total cliente</th>
                      <th style={{width: 44}}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.items.map(it => (
                      <tr key={it.id}>
                        <td>
                          <select value={it.mid || ""} onChange={e => pickMat(it.id, e.target.value)}>
                            <option value="">— Elegir del catálogo —</option>
                            {state.materials.map(m => (
                              <option key={m.id} value={m.id}>{m.sku} · {m.desc.slice(0, 40)}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input value={it.desc} onChange={e => updItem(it.id, { desc: e.target.value })} />
                        </td>
                        <td>
                          <input value={it.unit} onChange={e => updItem(it.id, { unit: e.target.value })} />
                        </td>
                        <td className="num">
                          <input className="num" type="number" value={it.qty}
                                 onChange={e => updItem(it.id, { qty: +e.target.value })} />
                        </td>
                        <td className="num">
                          <input className="num" type="number" value={it.price}
                                 onChange={e => updItem(it.id, { price: +e.target.value })} />
                        </td>
                        <td className="num">
                          <input className="num" type="number" value={it.margin}
                                 onChange={e => updItem(it.id, { margin: +e.target.value })} />
                        </td>
                        <td className="num" style={{fontWeight:600}}>{clp(itemClient(it))}</td>
                        <td>
                          <button className="btn danger icon" onClick={() => delItem(it.id)} title="Eliminar">
                            <Icon.trash />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {q.items.length === 0 && (
                      <tr><td colSpan={8}><div className="empty">Sin materiales. Agrega uno desde el catálogo.</div></td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* HH */}
            <div className="section-title">
              <span className="n">03</span>
              <h3>Horas Hombre profesionales</h3>
              <span className="hint">{q.hh.length} roles · {clp(totals.hhTotal)}</span>
            </div>
            <div className="card">
              <div className="card-head">
                <div className="row">
                  <span className="badge deep">Total HH {clp(totals.hhTotal)}</span>
                </div>
                <button className="btn primary sm" onClick={addHH}>
                  <Icon.plus /> Agregar rol
                </button>
              </div>
              <div className="card-body flush" style={{overflow:"auto"}}>
                <table className="data">
                  <thead>
                    <tr>
                      <th style={{width: 260}}>Rol / Perfil</th>
                      <th>Descripción / alcance</th>
                      <th style={{width: 100}} className="num">HH</th>
                      <th style={{width: 140}} className="num">Valor HH</th>
                      <th style={{width: 140}} className="num">Subtotal</th>
                      <th style={{width: 44}}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.hh.map(h => (
                      <tr key={h.id}>
                        <td>
                          <select value={h.rid || ""} onChange={e => pickRole(h.id, e.target.value)}>
                            <option value="">— Elegir perfil —</option>
                            {state.roles.map(r => (
                              <option key={r.id} value={r.id}>{r.role}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input value={h.notes || ""} placeholder="Ej: Levantamiento, diseño y puesta en servicio"
                                 onChange={e => updHH(h.id, { notes: e.target.value })} />
                        </td>
                        <td className="num">
                          <input className="num" type="number" value={h.qty}
                                 onChange={e => updHH(h.id, { qty: +e.target.value })} />
                        </td>
                        <td className="num">
                          <input className="num" type="number" value={h.rate}
                                 onChange={e => updHH(h.id, { rate: +e.target.value })} />
                        </td>
                        <td className="num" style={{fontWeight:600}}>{clp(hhNet(h))}</td>
                        <td>
                          <button className="btn danger icon" onClick={() => delHH(h.id)}>
                            <Icon.trash />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {q.hh.length === 0 && (
                      <tr><td colSpan={6}><div className="empty">Sin roles de HH.</div></td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Condiciones */}
            <div className="section-title">
              <span className="n">04</span>
              <h3>Condiciones comerciales</h3>
            </div>
            <div className="card"><div className="card-body">
              <div className="grid-2">
                <div className="field">
                  <label>Forma de pago</label>
                  <textarea value={q.conditions.paymentTerms}
                            onChange={e => setCond({ paymentTerms: e.target.value })} />
                </div>
                <div className="field">
                  <label>Garantía</label>
                  <textarea value={q.conditions.warranty}
                            onChange={e => setCond({ warranty: e.target.value })} />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Plazo entrega (días hábiles)</label>
                    <input type="number" value={q.conditions.deliveryDays}
                           onChange={e => setCond({ deliveryDays: +e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Validez (días)</label>
                    <input type="number" value={q.conditions.validity}
                           onChange={e => setCond({ validity: +e.target.value })} />
                  </div>
                </div>
                <div className="field">
                  <label>Observaciones / notas técnicas</label>
                  <textarea value={q.conditions.notes}
                            onChange={e => setCond({ notes: e.target.value })} />
                </div>
              </div>
            </div></div>
          </div>

          {/* Totals sticky panel */}
          <div className="totals-panel">
            <div style={{padding:"14px 18px 10px", borderBottom:"1px solid var(--line)"}}>
              <div className="muted" style={{fontSize:11,textTransform:"uppercase",letterSpacing:".1em",fontWeight:600}}>Resumen</div>
              <div style={{fontWeight:700,marginTop:4,fontSize:13}}>{q.id}</div>
            </div>
            <div className="row">
              <span>Materiales (neto)</span>
              <span>{clp(totals.matNet)}</span>
            </div>
            <div className="row">
              <span>Margen materiales</span>
              <span>{clp(totals.matMarg)}</span>
            </div>
            <div className="row strong">
              <span>Materiales al cliente</span>
              <span>{clp(totals.matClient)}</span>
            </div>
            <div className="row strong">
              <span>Horas Hombre</span>
              <span>{clp(totals.hhTotal)}</span>
            </div>
            <div className="row">
              <span className="muted">Subtotal neto</span>
              <span>{clp(totals.subtotal)}</span>
            </div>
            {tweaks.ivaEnabled && (
              <div className="row">
                <span className="muted">IVA {totals.ivaRate}%</span>
                <span>{clp(totals.iva)}</span>
              </div>
            )}
            <div className="row total">
              <span>TOTAL{tweaks.ivaEnabled ? "" : " NETO"}</span>
              <span className="accent">{clp(totals.total)}</span>
            </div>
            <div style={{padding:"14px 18px"}}>
              <button className="btn primary" style={{width:"100%"}}
                      onClick={() => setState(s => ({...s, route:"print"}))}>
                <Icon.print /> Preparar impresión
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { QuoteView });
