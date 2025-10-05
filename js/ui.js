// ui.js - small UI helpers: toasts, modals, formatters
const UI = (()=>{
  const toastRoot = document.getElementById('toastRoot');

  function toast(message, opts={type:'success',timeout:3000}){
    const el = document.createElement('div');
    el.className = 'toast '+(opts.type==='error'?'error':'');
    el.textContent = message;
    toastRoot.appendChild(el);
    setTimeout(()=>{el.remove()}, opts.timeout || 3000);
  }

  function formatCurrency(amount){
    try{
      return new Intl.NumberFormat(undefined,{style:'currency',currency:'INR',maximumFractionDigits:2}).format(amount);
    }catch(e){return '₹'+Number(amount).toFixed(2)}
  }

  function formatDate(dateISO){
    const d = new Date(dateISO);
    const opts = {year:'numeric',month:'short',day:'numeric'};
    return d.toLocaleDateString(undefined, opts);
  }

  function uuid(){
    return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
  }

  return {toast, formatCurrency, formatDate, uuid}
})();
window.UI = UI;
