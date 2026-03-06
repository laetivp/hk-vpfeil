
// Lightweight state
let STATE = { tab: 'itinerary', selectedDate: null, admin:false };
const PIN = '2580'; // TODO: change the admin PIN here

async function loadData(){
  const res = await fetch('./assets/data.json');
  const data = await res.json();
  // ensure selectedDate
  if(!STATE.selectedDate && data.days && data.days.length){ STATE.selectedDate = data.days[0].date }
  window.DATA = data;
  render();
}

function saveJournal(date, text){
  localStorage.setItem('journal_'+date, text);
  const el = document.querySelector(`#saved_${CSS.escape(date)}`);
  if(el){ el.textContent = 'Saved'; setTimeout(()=> el.textContent='', 1500); }
}

function getJournal(date){
  return localStorage.getItem('journal_'+date) || '';
}

function appleMapsLink(query){
  return `https://maps.apple.com/?q=${encodeURIComponent(query + ', Hong Kong')}`;
}

function renderDaysList(){
  const list = DATA.days.map(d=>{
    const active = d.date===STATE.selectedDate? 'active':'';
    return `<div class="day-item ${active}" onclick="STATE.selectedDate='${d.date}'; renderMain()">
      <div><strong>${d.label}</strong><br/><small>${d.items.length} items</small></div>
    </div>`
  }).join('');
  document.getElementById('days').innerHTML = list;
}

function renderMain(){
  const day = DATA.days.find(d=> d.date===STATE.selectedDate) || DATA.days[0];
  const items = day.items.map(it=>{
    const time = it.time? `<span class='badge'>${it.time}</span>` : `<span class='badge'>Plan</span>`;
    const notes = it.notes? `<div class='item-notes'>${it.notes}</div>`:'';
    const mapBtn = it.mapQuery? `<a class='a-btn' href="${appleMapsLink(it.mapQuery)}" target="_blank">Open in Apple Maps</a>`:'';
    return `<div class='item'>${time}
      <div class='item-main'>
        <div class='item-title'>${it.title}</div>
        ${notes}
      </div>
      <div class='item-actions'>${mapBtn}</div>
    </div>`
  }).join('');

  const jtext = getJournal(day.date);

  const html = `
    <div class='section'>
      <h3>${day.label}</h3>
      ${items}
      <div class='journal'>
        <label for='j_${day.date}'><strong>Today’s journal</strong></label>
        <textarea id='j_${day.date}' oninput="saveJournal('${day.date}', this.value)">${jtext}</textarea>
        <div class='saved' id='saved_${day.date}'></div>
      </div>
    </div>`;

  document.getElementById('content').innerHTML = html;
}

function renderGuide(){
  const cards = DATA.guide.sections.map(sec=>{
    const items = sec.items.map(x=> `<li>${x}</li>`).join('');
    return `<div class='card'><h4>${sec.name}</h4><ul>${items}</ul></div>`
  }).join('');
  const html = `<div class='section'><h3>${DATA.guide.title}</h3>
    <div class='guide-grid'>${cards}</div>
  </div>`;
  document.getElementById('content').innerHTML = html;
}

function render(){
  document.getElementById('tripTitle').textContent = DATA.trip.title;
  document.getElementById('tripMeta').textContent = `${DATA.trip.people.join(', ')} • ${DATA.trip.homeBase}`;
  renderDaysList();
  if(STATE.tab==='itinerary'){ renderMain(); }
  else{ renderGuide(); }
}

function switchTab(tab){ STATE.tab = tab; document.querySelectorAll('.tab').forEach(t=> t.classList.remove('active')); document.getElementById('tab_'+tab).classList.add('active'); render(); }

function toggleAdmin(){
  if(STATE.admin){ STATE.admin=false; document.getElementById('adminPanel').style.display='none'; return; }
  const code = prompt('Enter admin PIN');
  if(code===PIN){
    STATE.admin=true; buildAdmin(); document.getElementById('adminPanel').style.display='block';
  } else if(code!==null){ alert('Wrong PIN'); }
}

function buildAdmin(){
  const panel = document.getElementById('adminPanel');
  const json = JSON.stringify(DATA, null, 2);
  panel.innerHTML = `
    <div class='section'>
      <h3>Admin – Edit Data</h3>
      <p style='color:var(--muted)'>You can edit the JSON below and click <em>Validate & Save</em>. Change the PIN inside <code>app.js</code>.</p>
      <textarea id='adminJson' style='width:100%;min-height:360px;background:#0b0f1b;color:var(--text);border:1px solid #23304a;border-radius:10px;padding:10px'>${json}</textarea>
      <div style='margin-top:8px;display:flex;gap:8px;flex-wrap:wrap'>
        <button class='btn primary' onclick='adminSave()'>Validate & Save</button>
        <button class='btn' onclick='adminExport()'>Export JSON</button>
        <label class='btn'><input type='file' id='fileIn' style='display:none' onchange='adminImport(event)'>Import JSON</label>
      </div>
    </div>`;
}

function adminSave(){
  try{
    const val = JSON.parse(document.getElementById('adminJson').value);
    // simple sanity checks
    if(!val.days || !Array.isArray(val.days)) throw new Error('Missing days[]');
    window.DATA = val;
    // persist to localStorage so it survives reloads
    localStorage.setItem('custom_DATA', JSON.stringify(val));
    alert('Saved locally. To make it permanent, also replace assets/data.json in the files.');
    render();
  }catch(e){
    alert('Invalid JSON: '+e.message);
  }
}

function adminExport(){
  const blob = new Blob([JSON.stringify(DATA,null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'hk_trip_data.json'; a.click();
  URL.revokeObjectURL(url);
}

function adminImport(ev){
  const file = ev.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    try{ const val = JSON.parse(reader.result); window.DATA = val; localStorage.setItem('custom_DATA', JSON.stringify(val)); render(); alert('Imported into local storage.'); }
    catch(e){ alert('Invalid JSON: '+e.message); }
  };
  reader.readAsText(file);
}

// On load – allow local override
(function(){
  const saved = localStorage.getItem('custom_DATA');
  if(saved){ try{ window.DATA = JSON.parse(saved); }catch(_){} }
  if(window.DATA){ STATE.selectedDate = window.DATA.days?.[0]?.date || null; render(); }
  loadData();
})();
