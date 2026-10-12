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
  function lee(){let o=mem;try{const s=localStorage.getItem(K);if(s!=null)o=JSON.parse(s)}catch(e){}
    return o&&o.v===1?{v:1,items:arr(o.items),promos:arr(o.promos),extras:arr(o.extras)}:vacia();}
  function guarda(o){mem=o;try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
  const n=o=>o.items.length+o.promos.length+o.extras.length;
  const IVA=0.16,SP=0.036*1.16,SF=3*1.16;  // comisión de tarjeta: tarjeta.py
  const fmt=x=>'$'+x.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
  function totales(o){let s=0;o.items.forEach(x=>s+=x.p*x.q);o.promos.forEach(x=>s+=x.p*x.q);s=Math.round(s*100)/100;const iva=Math.round(s*IVA*100)/100,t=s+iva,tc=t>0?Math.ceil((t+SF)/(1-SP)):0;return{s,iva,t,tc};}
  // al: «Existencias al 4 de diciembre de 2026»; cab: renglones de taller, CP y vehículo (solo el cotizador); vin: el que
  // escribió el taller. El último renglón, siempre (Fernando, 8-dic 18:33; encargo ballena-1208-1644278d): el VIN es opcional.
  function texto(o,al,cab,vin){const x=totales(o);let t='*Pedido para Ballena Refacciones*'+(cab||'')+'\n('+al.toLowerCase()+')\n',k=0;
    o.items.forEach(p=>{t+='\n'+(++k)+'. '+p.n+'\n   No. de parte '+p.np+' · '+p.mv+' · '+p.u+'\n   '+p.q+' × '+fmt(p.p)+' = '+fmt(p.p*p.q)+' + IVA\n'});
    o.promos.forEach(p=>{t+='\n'+(++k)+'. Promoción: '+p.t+'\n   '+(p.pp?p.q+' × '+fmt(p.p)+' = '+fmt(p.p*p.q):'Todo el paquete: '+fmt(p.p))+' + IVA\n'});
    if(o.extras.length){t+='\n*Por cotizar:*\n';o.extras.forEach(e=>t+='- '+e.q+' × '+e.desc+'\n');}
    if(o.items.length||o.promos.length)t+='\nSubtotal: '+fmt(x.s)+'\nIVA 16 %: '+fmt(x.iva)+'\n*Total: '+fmt(x.t)+'*\nTotal con tarjeta: '+fmt(x.tc)+'\n';
    return t+'\n¿Me confirman existencia y flete?'+(o.extras.length?' Y cotícenme las piezas que no encontré.':'')+' Pago por transferencia o tarjeta.'+'\nVIN (opcional, para revisar que le quede): '+(vin||'');}
  return{K,lee,guarda,n,totales,texto,fmt};})();
