// storage.js - handles localStorage read/write and schema
const Storage = (()=>{
  const KEY = 'expenso_data_v1';
  const CATS = 'expenso_cats_v1';

  const defaultCategories = [
    {id:'Food', color:'#F97316', icon:'🍔'},
    {id:'Travel', color:'#06B6D4', icon:'✈️'},
    {id:'Bills', color:'#7C3AED', icon:'💡'},
    {id:'Shopping', color:'#EC4899', icon:'🛍️'},
    {id:'Entertainment', color:'#F59E0B', icon:'🎬'},
    {id:'Healthcare', color:'#10B981', icon:'💊'},
    {id:'Other', color:'#94A3B8', icon:'📦'}
  ];

  function load(){
    const raw = localStorage.getItem(KEY);
    try{
      return raw ? JSON.parse(raw) : [];
    }catch(e){
      console.error('Failed parse', e);
      return [];
    }
  }
  function save(expenses){
    localStorage.setItem(KEY, JSON.stringify(expenses));
  }

  function loadCategories(){
    const raw = localStorage.getItem(CATS);
    if(!raw) {localStorage.setItem(CATS, JSON.stringify(defaultCategories)); return defaultCategories}
    try{ return JSON.parse(raw) }catch(e){localStorage.setItem(CATS, JSON.stringify(defaultCategories)); return defaultCategories}
  }
  function saveCategories(cats){ localStorage.setItem(CATS, JSON.stringify(cats)) }

  return {load, save, loadCategories, saveCategories}
})();

// expose to window
window.Storage = Storage;
