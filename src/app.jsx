// Main app composition

function App() {
  const [auth, setAuth] = React.useState(() => loadAuth());
  const [session, setSession] = React.useState(() => loadSession());
  const [state, setState] = React.useState(() => loadState());
  const [tweaks, setTweaks] = React.useState(() => window.__TWEAKS__ || {});
  const [tweaksOpen, setTweaksOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => { saveState(state); }, [state]);
  React.useEffect(() => { applyTweaks(tweaks); }, [tweaks]);
  React.useEffect(() => { if (auth) saveAuth(auth); }, [auth]);
  React.useEffect(() => { saveSession(session); }, [session]);

  // Re-validate session: user must still exist
  React.useEffect(() => {
    if (session && auth) {
      const u = auth.users.find(u => u.id === session.id);
      if (!u) setSession(null);
    }
  }, [auth]);

  useEditModeBridge(tweaksOpen, setTweaksOpen);

  window.state = state;

  // Register SW (PWA install + offline)
  React.useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }, []);

  // Not authenticated -> login screen
  if (!session) {
    return (
      <LoginScreen
        auth={auth}
        onSetup={(a) => { setAuth(a); setSession({ id: a.users[0].id, username: a.users[0].username, name: a.users[0].name, role: a.users[0].role }); }}
        onLogin={(u) => setSession({ id: u.id, username: u.username, name: u.name, role: u.role })}
      />
    );
  }

  const totals = quoteTotals(state.quote, tweaks);
  const setRoute = (r) => setState(s => ({ ...s, route: r }));

  window.__storeHelpers = { matsCount: state.materials.length };

  let view;
  switch (state.route) {
    case "quote":     view = <QuoteView state={state} setState={setState} totals={totals} tweaks={tweaks} />; break;
    case "materials": view = <MaterialsView state={state} setState={setState} />; break;
    case "hh":        view = <HHView state={state} setState={setState} />; break;
    case "print":     view = <PrintView state={state} setState={setState} totals={totals} tweaks={tweaks} />; break;
    case "users":     view = <UsersView auth={auth} setAuth={setAuth} session={session} />; break;
    default:          view = <Dashboard state={state} setState={setState} setRoute={setRoute} totals={totals} />;
  }

  // Pull title/actions for mobile topbar from route
  const routeTitles = {
    dashboard:  { crumb: "MAB · Cotizaciones", title: "Panel" },
    quote:      { crumb: `Cotización ${state.quote.id}`, title: state.quote.projectName },
    materials:  { crumb: "Catálogo", title: "Materiales" },
    hh:         { crumb: "Biblioteca", title: "Horas Hombre" },
    print:      { crumb: state.quote.id, title: "Imprimir / Exportar" },
    users:      { crumb: "Administración", title: "Usuarios" },
  }[state.route] || { crumb: "", title: "" };

  const mobileActions = (state.route === "quote") ? (
    <button className="btn primary" onClick={() => setRoute("print")}>
      <Icon.print />
    </button>
  ) : (state.route === "dashboard") ? (
    <button className="btn primary" onClick={() => setRoute("quote")}>
      <Icon.plus />
    </button>
  ) : null;

  const onLogout = () => { setSession(null); setDrawerOpen(false); };

  return (
    <div className="app">
      <Sidebar route={state.route} setRoute={setRoute} tweaks={tweaks}
               session={session} onLogout={onLogout} />
      <MobileTopbar title={routeTitles.title} crumb={routeTitles.crumb}
                    actions={mobileActions} onMenu={() => setDrawerOpen(true)} />
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}
                    route={state.route} setRoute={setRoute}
                    session={session} onLogout={onLogout} tweaks={tweaks} />
      <main className="main">{view}</main>
      <MobileBottomNav route={state.route} setRoute={setRoute} />
      <TweaksPanel open={tweaksOpen} setOpen={setTweaksOpen}
                   tweaks={tweaks} setTweaks={setTweaks} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
