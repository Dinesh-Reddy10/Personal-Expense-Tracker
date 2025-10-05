// charts.js - simple SVG charts (pie + bar) built with vanilla JS + SVG
const Charts = (()=>{
  function renderPie(container, data){
    container.innerHTML = '';
    const total = data.reduce((s,i)=>s+i.value,0);
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS,'svg'); svg.setAttribute('viewBox','0 0 100 100'); svg.setAttribute('width','100%'); svg.setAttribute('height','100%');

    let start = 0;
    data.forEach((d,i)=>{
      const value = total? d.value/total : 0;
      const end = start + value;
      const large = value > 0.5 ? 1 : 0;
      const a0 = 2*Math.PI*start - Math.PI/2;
      const a1 = 2*Math.PI*end - Math.PI/2;
      const x0 = 50 + 50*Math.cos(a0), y0 = 50 + 50*Math.sin(a0);
      const x1 = 50 + 50*Math.cos(a1), y1 = 50 + 50*Math.sin(a1);
      const path = document.createElementNS(svgNS,'path');
      if(value === 0){ start=end; return }
      const dpath = `M50 50 L ${x0} ${y0} A 50 50 0 ${large} 1 ${x1} ${y1} Z`;
      path.setAttribute('d', dpath);
      path.setAttribute('fill', d.color);
      svg.appendChild(path);
      start = end;
    });

    const legend = document.createElement('div'); legend.className = 'legend';
    data.forEach(d=>{
      const item = document.createElement('div'); item.style.display='flex'; item.style.alignItems='center'; item.style.gap='8px'; item.style.marginTop='6px'
      const sw = document.createElement('span'); sw.style.width='12px'; sw.style.height='12px'; sw.style.background=d.color; sw.style.display='inline-block'; sw.style.borderRadius='3px'
      const label = document.createElement('span'); label.textContent = `${d.label} (${d.value})`; label.style.color='var(--muted)'; label.style.fontSize='12px'
      item.appendChild(sw); item.appendChild(label);
      legend.appendChild(item);
    });

    container.appendChild(svg);
    container.appendChild(legend);
  }

  function renderBar(container, months){
    container.innerHTML='';
    const svgNS='http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS,'svg'); svg.setAttribute('viewBox','0 0 100 40'); svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
    const max = Math.max(1, ...months.map(m=>m.value));
    const w = 100 / months.length;
    months.forEach((m,i)=>{
      const h = (m.value/max) * 30;
      const rect = document.createElementNS(svgNS,'rect');
      rect.setAttribute('x',(i*w+5).toString()); rect.setAttribute('y',(35-h).toString()); rect.setAttribute('width', (w-6).toString()); rect.setAttribute('height', h.toString());
      rect.setAttribute('rx','2'); rect.setAttribute('fill','#06b6d4');
      svg.appendChild(rect);
      const tx = document.createElementNS(svgNS,'text'); tx.setAttribute('x',(i*w+5+(w-6)/2).toString()); tx.setAttribute('y','38'); tx.setAttribute('text-anchor','middle'); tx.setAttribute('font-size','3'); tx.setAttribute('fill','#cfe9ff'); tx.textContent = m.label.slice(0,3);
      svg.appendChild(tx);
    });
    container.appendChild(svg);
  }

  return {renderPie, renderBar}
})();
window.Charts = Charts;
