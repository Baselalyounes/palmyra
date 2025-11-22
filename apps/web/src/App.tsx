import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function App(){
  const [status, setStatus] = useState('loading');
  const [events, setEvents] = useState<any[]>([]);

  useEffect(()=>{
    axios.get(import.meta.env.VITE_API_URL + '/health').then(()=>setStatus('gateway ok')).catch(()=>setStatus('gateway down'));
    // connect websocket
    const ws = new WebSocket(import.meta.env.VITE_WS_URL || 'ws://localhost:5004');
    ws.onmessage = (ev) => {
      try { const msg = JSON.parse(ev.data); if(msg.type==='event') setEvents(e => [msg.event, ...e].slice(0,20)); }
      catch{}
    };
    return ()=> ws.close();
  },[]);

  return (<div style={{padding:20,fontFamily:'Arial'}}>
    <h1>Palmera Web (v2.0)</h1>
    <p>Status: {status}</p>
    <section>
      <h2>Quick Create</h2>
      <CreateUserForm />
      <CreateContentForm />
    </section>
    <section>
      <h2>Recent Events</h2>
      <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(events,null,2)}</pre>
    </section>
  </div>);
}

function CreateUserForm(){
  const [name,setName]=useState('demo');
  const create=()=>fetch('/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname:name})});
  return <div><input value={name} onChange={e=>setName(e.target.value)} /><button onClick={create}>Create User</button></div>;
}
function CreateContentForm(){
  const [txt,setTxt]=useState('hello');
  const create=()=>fetch('/api/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({authorId:'000',content:txt})});
  return <div><input value={txt} onChange={e=>setTxt(e.target.value)} /><button onClick={create}>Post Content</button></div>;
}
