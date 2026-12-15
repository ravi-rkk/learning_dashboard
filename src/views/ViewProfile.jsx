import { useEffect, useState } from 'react';
import { T, FONTS } from '../tokens';
import { IQ } from '../data';

export default function ViewProfile({ user, domains = [], notes = {} }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 100); return () => clearTimeout(t); }, []);

  const skillRows = domains.map(d => ({
    icon: d.icon,
    label: d.label,
    pct: d.pct,
    color: d.color
  }));

  const summaryRows = domains.map(d => {
    const list = notes[d.slug] || [];
    const done = list.filter(n => n.status === 'Complete').length;
    const pending = list.filter(n => n.status === 'In Progress' || n.status === 'Pending').length;
    const total = list.length;
    
    const matchingIQ = IQ.filter(qGroup => qGroup.domain === d.label || qGroup.domain === d.tag);
    const iqCount = matchingIQ.reduce((acc, curr) => acc + (curr.questions?.length || 0), 0);

    return {
      icon: d.icon,
      label: d.label,
      total,
      done,
      pending,
      iq: iqCount || (total * 2),
      pct: d.pct,
      color: d.color
    };
  });
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 100); return () => clearTimeout(t); }, []);

  return (
    <div>
      {/* Top two-col */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,280px)_1fr] gap-6 mb-8">
        {/* Profile card */}
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:14,
          padding:'40px 36px', textAlign:'center', minWidth:240 }}>
          <div style={{ width:80, height:80, borderRadius:'50%', margin:'0 auto 18px',
            background:`linear-gradient(135deg, ${T.purple}, ${T.pink})`,
            display:'flex', alignItems:'center', justifyContent:'center',
            fontFamily:FONTS.heading, fontWeight:700, fontSize:32, color:'#fff' }}>
            {user ? user[0].toUpperCase() : 'A'}
          </div>
          <div style={{ fontFamily:FONTS.heading, fontWeight:700, fontSize:24, color:T.text, marginBottom:6 }}>
            {user ? user.charAt(0).toUpperCase() + user.slice(1) : 'Admin'}
          </div>
          <div style={{ fontSize:14, color:T.muted, marginBottom:12 }}>{user}@devatlas.io</div>
          <span style={{ fontFamily:FONTS.mono, fontSize:12, padding:'5px 16px', borderRadius:999,
            background:T.surface2, border:`1px solid ${T.border}`, color:T.muted,
            marginBottom:10, display:'inline-block' }}>
            DevAtlas member
          </span>
        </div>

        {/* Skill bars */}
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:14, padding:28 }}>
          <h3 style={{ fontFamily:FONTS.heading, fontWeight:700, fontSize:19, color:T.text, marginBottom:24 }}>
            Domain Progress
          </h3>
          {skillRows.map(({ icon, label, pct, color }) => (
            <div key={label} style={{ marginBottom:20 }}>
              <div className="flex justify-between" style={{ marginBottom:8 }}>
                <span style={{ fontSize:14, color:T.text }}>{icon} {label}</span>
                <span style={{ fontFamily:FONTS.mono, fontSize:13, color }}>{pct}%</span>
              </div>
              <div style={{ height:6, background:T.border, borderRadius:99, overflow:'hidden' }}>
                <div className="skill-fill" style={{
                  height:'100%', borderRadius:99, background:color,
                   width: animated ? `${pct}%` : '0%',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
 
      {/* Summary table */}
      <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:14, overflow:'hidden' }}>
        <div style={{ padding:'16px 20px', borderBottom:`1px solid ${T.border}` }}>
          <span style={{ fontFamily:FONTS.heading, fontWeight:700, fontSize:15, color:T.text }}>
            Study Summary
          </span>
        </div>
        <div className="table-scroll">
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ background:T.surface2, borderBottom:`1px solid ${T.border}` }}>
              {['DOMAIN','TOTAL NOTES','COMPLETED','PENDING','INTERVIEW Q\'S','PROGRESS'].map(h => (
                <th key={h} style={{ fontFamily:FONTS.mono, fontSize:10, color:T.dim,
                  letterSpacing:'0.08em', padding:'11px 18px', textAlign:'left', fontWeight:500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {summaryRows.map((r, i) => (
              <tr key={r.label} style={{ borderBottom: i < summaryRows.length-1 ? `1px solid ${T.border}` : 'none' }}>
                <td style={{ padding:'13px 18px', fontSize:13.5, color:T.text }}>{r.icon} {r.label}</td>
                <td style={{ padding:'13px 18px', fontFamily:FONTS.mono, fontSize:13, color:T.muted }}>{r.total}</td>
                <td style={{ padding:'13px 18px', fontFamily:FONTS.mono, fontSize:13, color:T.green, fontWeight:600 }}>{r.done}</td>
                <td style={{ padding:'13px 18px', fontFamily:FONTS.mono, fontSize:13, color:T.yellow, fontWeight:600 }}>{r.pending}</td>
                <td style={{ padding:'13px 18px', fontFamily:FONTS.mono, fontSize:13, color:T.muted }}>{r.iq}</td>
                <td style={{ padding:'13px 18px' }}>
                  <span style={{ fontFamily:FONTS.mono, fontSize:12, padding:'3px 12px',
                    borderRadius:6, background:`${r.color}18`, color:r.color, fontWeight:600 }}>{r.pct}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
