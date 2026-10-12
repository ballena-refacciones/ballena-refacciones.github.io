// Orden del cliente, la misma en el cotizador (cotizador_tail.html; genera_cotizador.py la pone antes de la cola) y en
// las fichas /parte (genera_partes.py; se sirve como /orden.js). Encargo ballena-1204-6b8fa065 (OK de Fernando, 4-dic
// 15:20). Se guarda en el navegador del cliente (localStorage); si no se puede (modo privado, bloqueado), vive solo
// mientras la página esté abierta. Cada pieza va por número de parte y marca (no por renglón: DATA.p cambia cada día),
// con lo que necesita el texto del pedido y la fecha de existencias en que se agregó; el cotizador la vuelve a poner
// con los datos del día al abrir. Un solo texto del pedido para los dos: el que leen el receptor (contesta.js,
// leePedido), el call center y avisa_pedidos.py.
const ORD=(()=>{const K='ballena_orden';let mem=null;
  const vacia=()=>({v:1,items:[],promos:[],extras:[]});
  const arr=x=>Array.isArray(x)?x:[];
  // Folio del pedido (encargo ballena-1215-b13bd485; OK de Fernando, 15-dic 13:26): «C-» y 4 caracteres sin los que se
  // confunden (0/O, 1/I), uno por pedido. Nace con la orden, se guarda con ella y sigue igual mientras no cambie; una vez
  // enviada (WhatsApp, copiar o Excel: enviado()), si la orden cambia, el siguiente pedido lleva folio nuevo. El mensaje
  // del pedido termina con «Folio C-XXXX» y el mismo folio va en los eventos de GA4, para unir clic → mensaje → venta.
  const AF='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',FO=/^C-[2-9A-HJ-NP-Z]{4}$/;
  function nuevo(){let r=[];try{r=[...crypto.getRandomValues(new Uint8Array(4))]}catch(e){}
    if(r.length!==4)r=[0,0,0,0].map(()=>Math.floor(Math.random()*256));return 'C-'+r.map(x=>AF[x%32]).join('');}
  const firma=o=>JSON.stringify([o.items.map(x=>[x.np,x.mk,x.q]),o.promos.map(x=>[x.id,x.q]),o.extras.map(x=>[x.desc,x.q])]);
  function lee(){let o=mem;try{const s=localStorage.getItem(K);if(s!=null)o=JSON.parse(s)}catch(e){}
    if(!(o&&o.v===1))return vacia();const r={v:1,items:arr(o.items),promos:arr(o.promos),extras:arr(o.extras)};
    if(typeof o.fo==='string'&&FO.test(o.fo)){r.fo=o.fo;r.fs=o.fs?1:0}return r;}
  function guarda(o){const a=lee(),g={v:1,items:arr(o.items),promos:arr(o.promos),extras:arr(o.extras)};
    if(n(g)){if(a.fo&&!(a.fs&&firma(a)!==firma(g))){g.fo=a.fo;g.fs=a.fs}else{g.fo=nuevo();g.fs=0}}
    mem=g;try{localStorage.setItem(K,JSON.stringify(g))}catch(e){}}
  // La orden guardada ya salió (WhatsApp, copiar o Excel): si cambia, la siguiente lleva otro folio.
  function enviado(){const a=lee();if(a.fo&&!a.fs){a.fs=1;mem=a;try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}}}
  const folio=()=>lee().fo||'';
  const n=o=>o.items.length+o.promos.length+o.extras.length;
  const IVA=0.16,SP=0.036*1.16,SF=3*1.16;  // comisión de tarjeta: tarjeta.py
  const fmt=x=>'$'+x.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
  function totales(o){let s=0;o.items.forEach(x=>s+=x.p*x.q);o.promos.forEach(x=>s+=x.p*x.q);s=Math.round(s*100)/100;const iva=Math.round(s*IVA*100)/100,t=s+iva,tc=t>0?Math.ceil((t+SF)/(1-SP)):0;return{s,iva,t,tc};}
  // al: «Existencias al 4 de diciembre de 2026»; cab: renglones de taller, CP y vehículo (solo el cotizador); vin: el que
  // escribió el taller. Renglón del VIN opcional (Fernando, 8-dic 18:33; encargo ballena-1208-1644278d) y, al final, el
  // folio (15-dic 13:26): el de la orden (o.fo) o, si no trae, el de la orden guardada; sin folio, sin ese renglón.
  function texto(o,al,cab,vin){const fo=o.fo||folio();const x=totales(o);let t='*Pedido para Ballena Refacciones*'+(cab||'')+'\n('+al.toLowerCase()+')\n',k=0;
    o.items.forEach(p=>{t+='\n'+(++k)+'. '+p.n+'\n   No. de parte '+p.np+' · '+p.mv+' · '+p.u+'\n   '+p.q+' × '+fmt(p.p)+' = '+fmt(p.p*p.q)+' + IVA\n'});
    o.promos.forEach(p=>{t+='\n'+(++k)+'. Promoción: '+p.t+'\n   '+(p.pp?p.q+' × '+fmt(p.p)+' = '+fmt(p.p*p.q):'Todo el paquete: '+fmt(p.p))+' + IVA\n'});
    if(o.extras.length){t+='\n*Por cotizar:*\n';o.extras.forEach(e=>t+='- '+e.q+' × '+e.desc+'\n');}
    if(o.items.length||o.promos.length)t+='\nSubtotal: '+fmt(x.s)+'\nIVA 16 %: '+fmt(x.iva)+'\n*Total: '+fmt(x.t)+'*\nTotal con tarjeta: '+fmt(x.tc)+'\n';
    return t+'\n¿Me confirman existencia y flete?'+(o.extras.length?' Y cotícenme las piezas que no encontré.':'')+' Pago por transferencia o tarjeta.'+'\nVIN (opcional, para revisar que le quede): '+(vin||'')+(fo?'\nFolio '+fo:'');}
  return{K,lee,guarda,n,totales,texto,fmt,folio,nuevo,enviado};})();
