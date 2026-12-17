import { useEffect, useState } from 'react';
import { hueOf, ALGOS } from '../constants.js';
import { snapshot } from '../simulation.js';

export default function Simulation({ result, algoKey }) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const done = time >= result.totalTime;
  useEffect(() => {
    if (!playing || done) return;
    const timer = setTimeout(() => setTime(t => Math.min(t + 1, result.totalTime)), 1000 / speed);
    return () => clearTimeout(timer);
  }, [playing, done, speed, time, result.totalTime]);
  const { ready, pending, completed, running, previous } = snapshot(result, algoKey, time, started);
  const preempted = previous && running && previous.index !== running.index && previous.completion > time;
  const token = p => <div className="sim-token" key={p.index} style={{'--h': hueOf(p.index)}}><b>{p.id}</b><small>{p.remaining} left</small></div>;
  const queue = (name, items, empty) => <div className="sim-queue"><h3>{name} ({items.length})</h3><div className="sim-tokens">{items.length ? items.map(token) : <span className="muted">{empty}</span>}</div></div>;
  return <section className="panel sim-panel" aria-live="off">
    <div className="sim-heading"><div><div className="eyebrow">Interactive simulation · {ALGOS[algoKey].short}</div><h2>CPU scheduling animation</h2></div><b className="sim-clock">Time: {time} / {result.totalTime}</b></div>
    <div className="row-actions">
      <button className="btn primary" onClick={() => { if(done) setTime(0); setStarted(true); setPlaying(!(playing && !done)); }}>{playing && !done ? 'Pause' : done ? 'Replay' : started ? 'Resume' : 'Start'}</button>
      <button className="btn" disabled={done} onClick={() => {setPlaying(false); if(started) setTime(t => Math.min(t+1,result.totalTime)); setStarted(true);}}>Step</button>
      <button className="btn" onClick={() => {setPlaying(false); setStarted(false); setTime(0);}}>Reset</button>
      <label className="sim-speed">Speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[0.5,1,2,4].map(s=><option key={s} value={s}>{s}×</option>)}</select></label>
    </div>
    {queue('Not yet arrived', pending, 'All processes have arrived')}
    <div className="sim-flow">
      {queue('Ready queue', ready, 'Queue empty')}
      <div className="sim-arrow" aria-hidden="true">→</div>
      <div className={'sim-cpu'+(running?' active':'')}><h3>CPU</h3>{running ? <div key={running.index} className="sim-running">{token(running)}<progress max={running.burst} value={running.burst-running.remaining}/><small>Executing · {running.burst-running.remaining}/{running.burst} units</small></div> : <p className="muted">{done?'Finished':started?'Idle':'Waiting to start'}</p>}</div>
      <div className="sim-arrow" aria-hidden="true">→</div>
      {queue('Completed', completed, 'No completed processes')}
    </div>
    <div className="sim-status">{done?'All processes completed.':!started?'Press Start to dispatch the first available process.':preempted?`${previous.id} preempted → ready queue; ${running.id} dispatched.`:running?`${running.id} is executing during time ${time}–${time+1}.`:'CPU idle — waiting for the next arrival.'}</div>
    <progress className="sim-total" max={result.totalTime} value={time}/>
  </section>;
}
