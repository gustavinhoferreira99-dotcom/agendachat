/* AgendaChat: recebe as notificações de novos agendamentos e, no celular da recepção, as cobranças do clube */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data.json()}catch(_){d={title:'AgendaChat',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'AgendaChat',{
    body:d.body||'',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./?admin',wa:d.wa||'',ack:d.ack||null}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const nd=e.notification.data||{};
  // celular da recepção: abre direto o WhatsApp do cliente com a mensagem pronta e marca a cobrança como enviada
  if(nd.wa&&/^https:\/\/wa\.me\//.test(nd.wa)){
    const ack=nd.ack&&nd.ack.id?fetch('https://cdejbtrdfogzerqwjplz.supabase.co/functions/v1/recepcao',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'ack',id:nd.ack.id,k:nd.ack.k}),keepalive:true}).catch(()=>{}):Promise.resolve();
    e.waitUntil(Promise.all([ack,self.clients.openWindow(nd.wa)]));return}
  const u=new URL((e.notification.data&&e.notification.data.url)||'./?admin',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){if('focus' in c){if(c.navigate)c.navigate(u).catch(()=>{});return c.focus()}}
    return self.clients.openWindow(u)}));
});
