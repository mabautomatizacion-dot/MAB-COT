// HH (roles) library view

function HHView({ state, setState }) {
  const update = (id, patch) => setState(s => ({
    ...s,
    roles: s.roles.map(r => r.id === id ? { ...r, ...patch } : r),
  }));
  const remove = (id) => setState(s => ({ ...s, roles: s.roles.filter(r => r.id !== id) }));
  const add = () => setState(s => ({
    ...s,
    roles: [...s.roles, { id: uid("r"), role: "Nuevo rol", rate: 0, unit: "HH" }],
  }));

  const avg = state.roles.length ? state.roles.reduce((a,r)=>a+r.rate,0) / state.roles.length : 0;
  const max = state.roles.reduce((a,r)=>Math.max(a, r.rate), 0);
  const min = state.roles.filter(r=>r.rate>0).reduce((a,r)=>Math.min(a, r.rate), Infinity);

  return (
    <>
      <Topbar
        title="Horas Hombre · Tarifas profesionales"
        crumb="Biblioteca"
        actions={
          <button className="btn primary" onClick={add}>
            <Icon.plus /> Nuevo perfil
          </button>
        }
      />
      <div className="content narrow">
        <div className="kpi-grid" style={{gridTemplateColumns: "repeat(3, 1fr)"}}>
          <div className="kpi">
            <div className="label">Tarifa promedio</div>
            <div className="value">{clp(avg)}</div>
            <div className="delta">{state.roles.length} perfiles activos</div>
          </div>
          <div className="kpi">
            <div className="label">Tarifa máxima</div>
            <div className="value">{clp(max)}</div>
            <div className="delta">/ HH</div>
          </div>
          <div className="kpi">
            <div className="label">Tarifa mínima</div>
            <div className="value">{clp(min === Infinity ? 0 : min)}</div>
            <div className="delta">/ HH</div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Perfiles y tarifa por HH</h2>
            <span className="hint">Los cambios se reflejan en todas las cotizaciones nuevas</span>
          </div>
          <div className="card-body flush">
            <table className="data">
              <thead>
                <tr>
                  <th>Rol / Perfil</th>
                  <th style={{width:80}}>Unidad</th>
                  <th style={{width:180}} className="num">Valor HH (CLP neto)</th>
                  <th style={{width:180}} className="num">Ejemplo 40 HH</th>
                  <th style={{width:44}}></th>
                </tr>
              </thead>
              <tbody>
                {state.roles.map(r => (
                  <tr key={r.id}>
                    <td>
                      <input value={r.role} onChange={e => update(r.id, { role: e.target.value })} />
                    </td>
                    <td>
                      <input value={r.unit} onChange={e => update(r.id, { unit: e.target.value })} />
                    </td>
                    <td className="num">
                      <input className="num" type="number" value={r.rate}
                             onChange={e => update(r.id, { rate: +e.target.value })} />
                    </td>
                    <td className="num muted">{clp(r.rate * 40)}</td>
                    <td>
                      <button className="btn danger icon" onClick={() => remove(r.id)} title="Eliminar">
                        <Icon.trash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="muted" style={{fontSize:12, marginTop:14, lineHeight:1.6}}>
          <b>Tip:</b> estas tarifas son las <b>por defecto</b> al agregar un rol a una cotización.
          Dentro de la cotización puedes sobrescribir la tarifa sin tocar la biblioteca.
        </div>
      </div>
    </>
  );
}

Object.assign(window, { HHView });
