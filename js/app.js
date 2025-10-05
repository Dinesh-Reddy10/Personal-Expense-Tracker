// app.js - main application logic
document.addEventListener('DOMContentLoaded', ()=>{
  // state
  let expenses = Storage.load();
  let categories = Storage.loadCategories();
  let editingId = null;
  let sortNewest = true;
  let pendingDeleteId = null;

  // elements
  const openAddBtn = document.getElementById('openAddBtn');
  const modalOverlay = document.getElementById('modalOverlay');
  const closeModal = document.getElementById('closeModal');
  const expenseForm = document.getElementById('expenseForm');
  const amountEl = document.getElementById('amount');
  const dateEl = document.getElementById('date');
  const noteEl = document.getElementById('note');
  const categorySelect = document.getElementById('categorySelect');
  const newCategory = document.getElementById('newCategory');
  const addCategoryBtn = document.getElementById('addCategoryBtn');
  const saveExpenseBtn = document.getElementById('saveExpense');
  const cancelExpense = document.getElementById('cancelExpense');
  const expensesList = document.getElementById('expensesList');
  const totalSpentEl = document.getElementById('totalSpent');
  const thisMonthEl = document.getElementById('thisMonth');
  const mostCategoryEl = document.getElementById('mostCategory');
  const recentList = document.getElementById('recentList');
  const pieChart = document.getElementById('pieChart');
  const barChart = document.getElementById('barChart');
  const filterCategory = document.getElementById('filterCategory');
  const filterFrom = document.getElementById('filterFrom');
  const filterTo = document.getElementById('filterTo');
  const applyFilters = document.getElementById('applyFilters');
  const clearFilters = document.getElementById('clearFilters');
  const searchInput = document.getElementById('searchInput');
  const sortToggle = document.getElementById('sortToggle');

  // init
  function init(){
    populateCategorySelect();
    populateFilterCategory();
    renderAll();
    attachEvents();
  }

  function attachEvents(){
    openAddBtn.addEventListener('click', ()=>openModal());
    closeModal.addEventListener('click', closeModalFn);
    cancelExpense.addEventListener('click', closeModalFn);

    expenseForm.addEventListener('submit', onSaveExpense);
    addCategoryBtn.addEventListener('click', onAddCategory);
    applyFilters.addEventListener('click', renderAll);
    clearFilters.addEventListener('click', ()=>{filterFrom.value='';filterTo.value='';filterCategory.value='all';renderAll();});

    searchInput.addEventListener('input', debounce(renderAll, 300));
    sortToggle.addEventListener('click', ()=>{sortNewest=!sortNewest; sortToggle.textContent = 'Sort: '+(sortNewest?'Newest':'Oldest'); renderAll()});

    document.getElementById('confirmDelete').addEventListener('click', onConfirmDelete);
    document.getElementById('cancelDelete').addEventListener('click', ()=>document.getElementById('confirmOverlay').classList.add('hidden'));

    // delegate edit/delete buttons
    expensesList.addEventListener('click', (ev)=>{
      const editId = ev.target.getAttribute('data-edit');
      const delId = ev.target.getAttribute('data-delete');
      if(editId){ const item = expenses.find(x=>x.id===editId); if(item) openModal(item); }
      if(delId){ pendingDeleteId = delId; document.getElementById('confirmOverlay').classList.remove('hidden'); }
    });
  }

  function populateCategorySelect(){
    categorySelect.innerHTML='';
    categories.forEach(c=>{const opt=document.createElement('option');opt.value=c.id;opt.textContent=c.id;categorySelect.appendChild(opt)});
  }
  function populateFilterCategory(){
    filterCategory.innerHTML = '<option value="all">All Categories</option>';
    categories.forEach(c=>{const opt=document.createElement('option');opt.value=c.id;opt.textContent=c.id;filterCategory.appendChild(opt)});
  }

  function openModal(expense){
    modalOverlay.classList.remove('hidden');
    modalOverlay.setAttribute('aria-hidden','false');
    if(expense){
      editingId = expense.id;
      document.getElementById('modalTitle').textContent = 'Edit Expense';
      amountEl.value = expense.amount; dateEl.value = expense.date; noteEl.value = expense.note; categorySelect.value = expense.category;
    }else{
      editingId = null; document.getElementById('modalTitle').textContent = 'Add Expense'; expenseForm.reset(); dateEl.value = new Date().toISOString().slice(0,10);
    }
  }
  function closeModalFn(){ modalOverlay.classList.add('hidden'); modalOverlay.setAttribute('aria-hidden','true'); editingId=null; clearFormErrors(); }

  function onAddCategory(){
    const v = newCategory.value.trim(); if(!v) { UI.toast('Enter a category name', {type:'error'}); return }
    if(categories.some(c=>c.id.toLowerCase()===v.toLowerCase())){ UI.toast('Category exists', {type:'error'}); return }
    const color = randomColor(); const cat = {id:v,color,icon:'📁'}; categories.push(cat); Storage.saveCategories(categories); populateCategorySelect(); populateFilterCategory(); newCategory.value=''; UI.toast('Category added');
  }
  function randomColor(){
    const colors=['#F97316','#06B6D4','#7C3AED','#EC4899','#F59E0B','#10B981','#94A3B8','#60A5FA'];
    return colors[Math.floor(Math.random()*colors.length)];
  }

  function validate(){
    clearFormErrors();
    const errors = {};
    const amt = parseFloat(amountEl.value);
    if(isNaN(amt) || amt <= 0) errors.amount = 'Amount must be a positive number';
    if(!dateEl.value) errors.date = 'Date is required'; else if(new Date(dateEl.value) > new Date()) errors.date = 'Date cannot be in the future';
    if(!categorySelect.value) errors.category = 'Category required';
    Object.keys(errors).forEach(k=>{const el = document.querySelector(`.error[data-for="${k}"]`); if(el) el.textContent = errors[k]});
    return Object.keys(errors).length === 0;
  }
  function clearFormErrors(){ document.querySelectorAll('.error').forEach(e=>e.textContent='') }

  function onSaveExpense(e){
    e.preventDefault();
    if(!validate()) return UI.toast('Fix form errors', {type:'error'});
    const payload = {
      id: editingId || UI.uuid(),
      amount: parseFloat(parseFloat(amountEl.value).toFixed(2)),
      date: dateEl.value,
      note: noteEl.value.trim(),
      category: categorySelect.value,
      createdAt: new Date().toISOString()
    };
    if(editingId){
      const idx = expenses.findIndex(x=>x.id===editingId);
      if(idx>-1) expenses[idx] = {...expenses[idx], ...payload};
      UI.toast('Expense updated');
    }else{ expenses.push(payload); UI.toast('Expense added'); }
    Storage.save(expenses);
    closeModalFn(); renderAll();
  }

  function renderAll(){
    let list = [...expenses];
    const sc = searchInput.value.trim().toLowerCase(); if(sc) list = list.filter(x=> (x.note||'').toLowerCase().includes(sc) || x.amount.toString().includes(sc));
    const fc = filterCategory.value; if(fc && fc!=='all') list = list.filter(x=>x.category===fc);
    if(filterFrom.value) list = list.filter(x=> x.date >= filterFrom.value);
    if(filterTo.value) list = list.filter(x=> x.date <= filterTo.value);
    list.sort((a,b)=> sortNewest ? new Date(b.date)-new Date(a.date) : new Date(a.date)-new Date(b.date));

    renderList(list);
    renderSummary();
    renderCharts();
  }

  function renderList(list){
    expensesList.innerHTML='';
    if(list.length===0){ expensesList.innerHTML = `<div class="glass" style="padding:20px;text-align:center;color:var(--muted)">No expenses yet. Click Add to begin.</div>`; return }
    if(window.innerWidth>=1024){
      const head = document.createElement('div'); head.className='table-head'; head.innerHTML = `<div class="cell" style="flex:2">Note</div><div class="cell">Category</div><div class="cell">Date</div><div class="cell">Amount</div><div class="cell">Actions</div>`;
      expensesList.appendChild(head);
      list.forEach(item=>{
        const row = document.createElement('div'); row.className='table-row glass';
        const note = document.createElement('div'); note.className='cell'; note.innerHTML=`<div style="font-weight:700">${item.note||'—'}</div><div class="small-muted">${item.createdAt?new Date(item.createdAt).toLocaleString():''}</div>`;
        const cat = document.createElement('div'); cat.className='cell'; cat.innerHTML = `<span class="cat-badge" style="background:${getCategoryColor(item.category)};padding:6px 8px;border-radius:8px;color:white">${item.category}</span>`;
        const dt = document.createElement('div'); dt.className='cell'; dt.textContent = UI.formatDate(item.date);
        const amt = document.createElement('div'); amt.className='cell amount'; amt.textContent = UI.formatCurrency(item.amount);
        const actions = document.createElement('div'); actions.className='cell'; actions.innerHTML = `<button class="btn" data-edit="${item.id}">Edit</button> <button class="btn ghost" data-delete="${item.id}">Delete</button>`;
        row.appendChild(note); row.appendChild(cat); row.appendChild(dt); row.appendChild(amt); row.appendChild(actions);
        expensesList.appendChild(row);
      });
      return;
    }
    // mobile card layout
    list.forEach(item=>{
      const card = document.createElement('div'); card.className='expense-card glass';
      const info = document.createElement('div'); info.className='expense-info';
      const badge = document.createElement('div'); badge.className='badge'; badge.style.background = getCategoryColor(item.category); badge.textContent = item.category;
      const txt = document.createElement('div'); txt.innerHTML = `<div style="font-weight:700">${item.note||'—'}</div><div class="small-muted">${UI.formatDate(item.date)}</div>`;
      info.appendChild(badge); info.appendChild(txt);
      const right = document.createElement('div'); right.style.display='flex'; right.style.flexDirection='column'; right.style.alignItems='flex-end'; right.style.gap='8px';
      const am = document.createElement('div'); am.className='amount'; am.textContent = UI.formatCurrency(item.amount);
      const actions = document.createElement('div'); actions.innerHTML = `<button class="btn" data-edit="${item.id}">Edit</button> <button class="btn ghost" data-delete="${item.id}">Delete</button>`;
      right.appendChild(am); right.appendChild(actions);
      card.appendChild(info); card.appendChild(right);
      expensesList.appendChild(card);
    });
  }

  function getCategoryColor(catId){
    const c = categories.find(x=>x.id===catId);
    return c? c.color : '#94A3B8';
  }

  function renderSummary(){
    const total = expenses.reduce((s,e)=>s+e.amount,0);
    totalSpentEl.textContent = UI.formatCurrency(total);
    // this month
    const now = new Date();
    const month = now.toISOString().slice(0,7);
    const monthTotal = expenses.filter(e=> e.date && e.date.slice(0,7)===month).reduce((s,e)=>s+e.amount,0);
    thisMonthEl.textContent = UI.formatCurrency(monthTotal);
    // most spent category
    const map = {};
    expenses.forEach(e=> map[e.category] = (map[e.category]||0)+e.amount);
    const entries = Object.entries(map).sort((a,b)=>b[1]-a[1]);
    mostCategoryEl.textContent = entries.length? `${entries[0][0]} (${UI.formatCurrency(entries[0][1])})` : '—';
    // recent
    recentList.innerHTML=''; const recent = [...expenses].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,6);
    recent.forEach(r=>{ const li = document.createElement('li'); li.textContent = `${UI.formatDate(r.date)} — ${r.note||r.category} — ${UI.formatCurrency(r.amount)}`; recentList.appendChild(li) });
  }

  function renderCharts(){
    // pie chart data by category
    const map = {};
    categories.forEach(c=> map[c.id]=0);
    expenses.forEach(e=>{ map[e.category] = (map[e.category]||0)+e.amount });
    const pieData = Object.keys(map).map(k=>({label:k, value: Math.round(map[k]*100)/100, color: (categories.find(c=>c.id===k)||{color:'#94A3B8'}).color}));
    Charts.renderPie(pieChart, pieData);

    // bar chart: last 6 months
    const months = [];
    const now = new Date();
    for(let i=5;i>=0;i--){ const d = new Date(now.getFullYear(), now.getMonth()-i, 1); const key = d.toISOString().slice(0,7); months.push({key,label: d.toLocaleString(undefined,{month:'short'}), value:0})}
    expenses.forEach(e=>{ const k = e.date.slice(0,7); const m = months.find(x=>x.key===k); if(m) m.value += e.amount });
    Charts.renderBar(barChart, months.map(m=>({label:m.label, value: Math.round(m.value*100)/100})));
  }

  function onConfirmDelete(){
    if(!pendingDeleteId) return;
    expenses = expenses.filter(x=>x.id!==pendingDeleteId);
    Storage.save(expenses);
    pendingDeleteId = null;
    document.getElementById('confirmOverlay').classList.add('hidden');
    UI.toast('Expense deleted');
    renderAll();
  }

  // simple debounce
  function debounce(fn, ms=200){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), ms) } }

  // initial default date
  document.addEventListener('DOMContentLoaded', ()=>{ if(!dateEl.value) dateEl.value = new Date().toISOString().slice(0,10) });

  init();
});
