// Replay the backend schedule, rather than implementing a second scheduler.
export function snapshot(result, algoKey, time, started = true) {
  const active = started && result.segments.find(s => s.start <= time && time < s.end && s.id !== null);
  const prior = started && result.segments.find(s => s.start <= time-1 && time-1 < s.end && s.id !== null);
  const rows = result.rows.map(p => ({...p, remaining: p.burst - result.segments.reduce((sum,s) => sum + (s.index === p.index ? Math.max(0, Math.min(time,s.end)-s.start) : 0),0)}));
  const running = active ? rows.find(p=>p.index===active.index) : null;
  const previous = prior ? rows.find(p=>p.index===prior.index) : null;
  const ready = rows.filter(p=>p.arrival<=time && p.remaining>0 && p.index!==running?.index);
  ready.sort((a,b)=>(algoKey==='sjf'?a.burst-b.burst:algoKey==='srtf'?a.remaining-b.remaining:0)||a.arrival-b.arrival||a.index-b.index);
  return {running, previous, ready, pending:rows.filter(p=>p.arrival>time).sort((a,b)=>a.arrival-b.arrival||a.index-b.index), completed:rows.filter(p=>p.remaining===0).sort((a,b)=>a.completion-b.completion)};
}
