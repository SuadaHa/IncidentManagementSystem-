import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertCircle, ArrowUpRight, CheckCircle2, CircleHelp,
  ClipboardList, Clock3, Filter, LayoutDashboard, LogOut, Plus,
  Search, ShieldCheck, Ticket, UserRound, X
} from 'lucide-react';
import { api, clearSession, getUser, setSession, type Incident, type User } from './api';

const categories = ['Account access', 'Wi-Fi', 'Hardware', 'Software', 'Learning platform', 'Other'];
const priorities = ['Low', 'Medium', 'High', 'Urgent'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

export default function App() {
  const [user, setUser] = useState<User | null>(getUser());
  const [page, setPage] = useState<'dashboard'|'incidents'>('dashboard');
  const [items, setItems] = useState<Incident[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState<Incident | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [supportUsers, setSupportUsers] = useState<any[]>([]);
  const [authMode, setAuthMode] = useState<'login'|'register'>('login');

  async function refresh() {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (status) params.set('status', status);
      if (priority) params.set('priority', priority);

      const result = await api<{items: Incident[]}>('/incidents?' + params.toString());
      setItems(result.items);

      if (user.role === 'support') {
        const [dashboard, staff] = await Promise.all([
          api<any>('/dashboard'),
          api<any>('/support-users')
        ]);
        setStats(dashboard);
        setSupportUsers(staff.users);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) refresh();
  }, [user, query, status, priority]);

  async function openIncident(incident: Incident) {
    setSelected(incident);

    try {
      const result = await api<{history:any[]}>(`/incidents/${incident._id}/history`);
      setHistory(result.history);
    } catch (e:any) {
      setError(e.message);
    }
  }

  async function authenticate(form: FormData) {
    setError('');

    try {
      const path = authMode === 'login' ? '/auth/login' : '/auth/register';
      const result = await api<{token:string; user:User}>(path, {
        method:'POST',
        body: JSON.stringify(Object.fromEntries(form))
      });

      setSession(result.token, result.user);
      setUser(result.user);
    } catch (e:any) {
      setError(e.message);
    }
  }

  function logout() {
    clearSession();
    setUser(null);
    setItems([]);
    setStats(null);
    setSelected(null);
  }

  async function createIncident(form: FormData) {
    try {
      await api('/incidents', {
        method:'POST',
        body: JSON.stringify(Object.fromEntries(form))
      });

      setShowCreate(false);
      setNotice('Your incident has been submitted.');
      refresh();
    } catch (e:any) {
      setError(e.message);
    }
  }

  async function updateIncident(form: FormData) {
    if (!selected) return;

    try {
      await api(`/incidents/${selected._id}`, {
        method:'PATCH',
        body: JSON.stringify(Object.fromEntries(form))
      });

      setNotice('Incident updated successfully.');
      setSelected(null);
      refresh();
    } catch (e:any) {
      setError(e.message);
    }
  }

  const openCount = useMemo(() => items.filter(
    i => i.status === 'Open' || i.status === 'In Progress'
  ).length, [items]);

  if (!user) {
    return <AuthScreen mode={authMode} setMode={setAuthMode} onSubmit={authenticate} error={error} />;
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><ShieldCheck size={22}/></div>
        <div><b>CampusDesk</b><small>IT SERVICE MANAGEMENT</small></div>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <button className={`nav-item ${page==='dashboard'?'active':''}`} onClick={()=>setPage('dashboard')}>
        <LayoutDashboard size={18}/> Overview
      </button>

      <button className={`nav-item ${page==='incidents'?'active':''}`} onClick={()=>setPage('incidents')}>
        <ClipboardList size={18}/> {user.role==='support'?'All incidents':'My incidents'}
        <span className="nav-count">{items.length}</span>
      </button>

      <div className="sidebar-bottom">
        <div className="help-card">
          <CircleHelp size={18}/>
          <b>Need help?</b>
          <p>Submit an IT issue and our team will take a look.</p>
          <button onClick={()=>setShowCreate(true)}>Create a ticket <ArrowUpRight size={14}/></button>
        </div>

        <div className="profile">
          <div className="avatar">{user.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</div>
          <div className="profile-info">
            <b>{user.name}</b>
            <small>{user.role==='support'?'IT Support':'Campus user'}</small>
          </div>
          <button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button>
        </div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="crumb">Workspace <span>/</span> <b>{page==='dashboard'?'Overview':'Incidents'}</b></div>
        <div className="top-actions">
          <span className="secure"><ShieldCheck size={15}/> Secure workspace</span>
          <div className="avatar small">{user.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</div>
        </div>
      </header>

      <div className="page-wrap">
        <div className="welcome-row">
          <div>
            <div className="eyebrow">CAMPUS IT SUPPORT</div>
            <h1>{page==='dashboard'?'Good to see you, '+user.name.split(' ')[0] : user.role==='support'?'Incident management':'My incidents'}</h1>
            <p>{page==='dashboard'?'Here is what is happening with your IT support requests.':'Track progress and keep your support requests up to date.'}</p>
          </div>
          <button className="primary-btn" onClick={()=>setShowCreate(true)}><Plus size={17}/> New incident</button>
        </div>

        {error && <div className="alert error"><AlertCircle size={17}/>{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
        {notice && <div className="alert success"><CheckCircle2 size={17}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}

        {page==='dashboard' && <section className="stats-grid">
          <Stat icon={<Ticket/>} label="Total incidents" value={user.role==='support'?(stats?.total ?? '—'):items.length} tone="blue"/>
          <Stat icon={<Clock3/>} label="Awaiting attention" value={user.role==='support'?countStatus(stats,'Open')+countStatus(stats,'In Progress'):openCount} tone="amber"/>
          <Stat icon={<Activity/>} label="In progress" value={user.role==='support'?countStatus(stats,'In Progress'):items.filter(i=>i.status==='In Progress').length} tone="violet"/>
          <Stat icon={<CheckCircle2/>} label="Resolved" value={user.role==='support'?countStatus(stats,'Resolved')+countStatus(stats,'Closed'):items.filter(i=>i.status==='Resolved'||i.status==='Closed').length} tone="green"/>
        </section>}

        {page==='dashboard' && user.role==='support' && <section className="dashboard-grid">
          <div className="panel">
            <div className="panel-heading">
              <div><h3>Incident priorities</h3><p>Current workload by urgency</p></div>
              <span className="subtle-tag">LIVE DATA</span>
            </div>
            <div className="priority-bars">
              {priorities.map(p=>{
                const n=stats?.priorities?.find((x:any)=>x._id===p)?.count||0;
                const max=Math.max(1,...(stats?.priorities||[]).map((x:any)=>x.count));

                return <div className="bar-row" key={p}>
                  <span>{p}</span>
                  <div className="bar-track"><div className={`bar-fill ${p.toLowerCase()}`} style={{width:`${n/max*100}%`}}/></div>
                  <b>{n}</b>
                </div>;
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading"><div><h3>By status</h3><p>Progress across all tickets</p></div></div>
            <div className="status-breakdown">
              {statuses.map(s=><div key={s}>
                <span className={`status-dot ${s.toLowerCase().replace(' ','-')}`}/>
                <span>{s}</span>
                <b>{countStatus(stats,s)}</b>
              </div>)}
            </div>
          </div>
        </section>}

        {page==='dashboard' && user.role==='user' && <section className="panel personal-panel">
          <div className="personal-icon"><ClipboardList/></div>
          <div>
            <h3>Your support overview</h3>
            <p>You currently have <b>{items.length}</b> submitted incidents, with <b>{openCount}</b> still requiring attention.</p>
          </div>
          <button className="text-btn" onClick={()=>setPage('incidents')}>View my incidents <ArrowUpRight size={15}/></button>
        </section>}

        <section className="panel incidents-panel">
          <div className="panel-heading list-heading">
            <div>
              <h3>{page==='dashboard'?'Recent incidents':user.role==='support'?'All incidents':'Your incidents'}</h3>
              <p>{user.role==='support'?'Review, assign and update campus support requests.':'A record of the issues you have reported.'}</p>
            </div>
            <button className="outline-btn" onClick={()=>setPage('incidents')}>View all <ArrowUpRight size={15}/></button>
          </div>

          <div className="filters">
            <div className="search-box">
              <Search size={16}/>
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search incidents..."/>
            </div>
            <div className="filter-select">
              <Filter size={15}/>
              <select value={status} onChange={e=>setStatus(e.target.value)}>
                <option value="">All statuses</option>
                {statuses.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="filter-select">
              <select value={priority} onChange={e=>setPriority(e.target.value)}>
                <option value="">All priorities</option>
                {priorities.map(p=><option key={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {loading ? <div className="empty">Loading incidents…</div> :
          items.length===0 ? <div className="empty">
            <ClipboardList size={28}/>
            <b>No incidents found</b>
            <span>Try changing your filters or create a new incident.</span>
          </div> :
          <div className="table-wrap">
            <table>
              <thead><tr><th>INCIDENT</th><th>CATEGORY</th><th>PRIORITY</th><th>STATUS</th><th>DATE REPORTED</th><th/></tr></thead>
              <tbody>
                {items.slice(0,page==='dashboard'?5:items.length).map(i=><tr key={i._id} onClick={()=>openIncident(i)}>
                  <td><div className="ticket-cell">
                    <span className="ticket-icon"><Ticket size={16}/></span>
                    <div><b>{i.title}</b><small>#{i._id.slice(-6).toUpperCase()}</small></div>
                  </div></td>
                  <td>{i.category}</td>
                  <td><Priority value={i.priority}/></td>
                  <td><Status value={i.status}/></td>
                  <td>{new Date(i.createdAt).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</td>
                  <td><ArrowUpRight size={16} className="row-arrow"/></td>
                </tr>)}
              </tbody>
            </table>
          </div>}
        </section>

        <footer>CampusDesk <span>·</span> University IT Service Desk <span>·</span> Prototype using simulated data</footer>
      </div>
    </main>

    {showCreate && <Modal title="Submit a new incident" subtitle="Describe the issue and our IT team will review it." onClose={()=>setShowCreate(false)}>
      <form action={createIncident} className="form-grid">
        <Field label="Incident title"><input name="title" required minLength={5} maxLength={120} placeholder="e.g. Cannot connect to campus Wi-Fi"/></Field>
        <Field label="Category"><select name="category" required>{categories.map(c=><option key={c}>{c}</option>)}</select></Field>
        <Field label="Priority"><select name="priority">{priorities.map(p=><option key={p}>{p}</option>)}</select></Field>
        <Field label="Description"><textarea name="description" required minLength={10} maxLength={3000} rows={4} placeholder="Explain what happened, where it occurred and any steps you have tried."/></Field>
        <div className="modal-actions">
          <button type="button" className="outline-btn" onClick={()=>setShowCreate(false)}>Cancel</button>
          <button className="primary-btn"><Plus size={16}/> Submit incident</button>
        </div>
      </form>
    </Modal>}

    {selected && <Modal title="Incident details" subtitle={`Ticket #${selected._id.slice(-6).toUpperCase()}`} onClose={()=>setSelected(null)}>
      <div className="detail-title">
        <h3>{selected.title}</h3>
        <div className="detail-tags"><Priority value={selected.priority}/><Status value={selected.status}/></div>
      </div>
      <p className="detail-description">{selected.description}</p>
      <div className="detail-meta">
        <span><small>Category</small><b>{selected.category}</b></span>
        <span><small>Reported</small><b>{new Date(selected.createdAt).toLocaleDateString('en-GB')}</b></span>
        <span><small>Reported by</small><b>{selected.createdBy?.name || 'You'}</b></span>
      </div>

      {selected.resolutionNotes && <div className="resolution"><b>Latest support notes</b><p>{selected.resolutionNotes}</p></div>}

      {user.role==='support' && <form action={updateIncident} className="form-grid staff-form">
        <Field label="Update status"><select name="status" defaultValue={selected.status}>{statuses.map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field label="Assign to"><select name="assignedTo" defaultValue={selected.assignedTo?._id||''}><option value="">Unassigned</option>{supportUsers.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></Field>
        <Field label="Progress / resolution notes"><textarea name="notes" rows={3} placeholder="Record the action taken or next step…"/></Field>
        <Field label="Resolution notes (optional)"><textarea name="resolutionNotes" rows={2} defaultValue={selected.resolutionNotes||''}/></Field>
        <button className="primary-btn">Save changes</button>
      </form>}

      <div className="history">
        <h4>Activity history</h4>
        {history.length===0 ? <p>No history available.</p> :
        history.map((h:any)=><div className="history-row" key={h._id}>
          <span className="history-marker"/>
          <div>
            <b>{h.action}</b>
            <p>{h.notes || (h.newStatus?`Status: ${h.newStatus}`:'Record created')}</p>
            <small>{h.updatedBy?.name || 'User'} · {new Date(h.createdAt).toLocaleString('en-GB')}</small>
          </div>
        </div>)}
      </div>
    </Modal>}
  </div>;
}

function countStatus(stats:any,s:string) {
  return stats?.statuses?.find((x:any)=>x._id===s)?.count||0;
}

function Stat({icon,label,value,tone}:any) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}>{icon}</div>
    <div><span>{label}</span><strong>{value}</strong></div>
    <div className="stat-spark">↗</div>
  </div>;
}

function Priority({value}:{value:string}) {
  return <span className={`priority ${value.toLowerCase()}`}><i/>{value}</span>;
}

function Status({value}:{value:string}) {
  return <span className={`status ${value.toLowerCase().replace(' ','-')}`}><i/>{value}</span>;
}

function Field({label,children}:any) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

function Modal({title,subtitle,onClose,children}:any) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className="modal">
      <div className="modal-head">
        <div><h2>{title}</h2><p>{subtitle}</p></div>
        <button className="icon-button" onClick={onClose}><X/></button>
      </div>
      {children}
    </div>
  </div>;
}

function AuthScreen({mode,setMode,onSubmit,error}:any) {
  return <div className="auth-page">
    <div className="auth-card">
      <div className="brand auth-brand">
        <div className="brand-mark"><ShieldCheck/></div>
        <div><b>CampusDesk</b><small>IT SERVICE MANAGEMENT</small></div>
      </div>

      <div className="eyebrow">UNIVERSITY IT SUPPORT</div>
      <h1>{mode==='login'?'Welcome back':'Create your account'}</h1>
      <p className="auth-intro">Sign in to report issues and track your campus IT support requests.</p>

      {error&&<div className="alert error">{error}</div>}

      <form action={onSubmit} className="auth-form">
        {mode==='register'&&<Field label="Full name"><input name="name" required minLength={2} placeholder="Your name"/></Field>}
        <Field label="Email address"><input name="email" type="email" required placeholder="you@university.ac.uk"/></Field>
        <Field label="Password"><input name="password" type="password" required minLength={8} placeholder="At least 8 characters"/></Field>
        <button className="primary-btn full">{mode==='login'?'Sign in':'Create account'} <ArrowUpRight size={16}/></button>
      </form>

      <div className="auth-switch">
        {mode==='login'?"New to CampusDesk?":"Already have an account?"}
        <button onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Sign in'}</button>
      </div>

      <div className="demo-login">
        <b>Demo access</b>
        <span>Support: support@campus.test / Support123!</span>
        <span>Student: student@campus.test / Student123!</span>
      </div>
    </div>

    <div className="auth-foot">Secure campus support portal · Prototype environment</div>
  </div>;
}
