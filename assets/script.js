/* Calcolo Parcella Cerchiature - motore parametrico.
   I valori in CONFIG sono provvisori e vanno validati prima dell'uso professionale. */
const CONFIG = {
  baseStandard: 600,
  baseRidotta: 500,
  sogliaLarghezza: 70,
  sogliaAltezza: 210,
  spessoreRiferimento: 15,
  coeffSpessore: 6,       // €/cm oltre lo spessore di riferimento (derivato dalla formula originale)
  coeffSuperficie: 45,    // €/m² (derivato dalla formula originale)
  scontoDallaTerza: 0.10,
  quotaSopralluogo: 0.08,
  quotaProgetto: 0.67
};
const rowsContainer = document.getElementById('rowsContainer');
const template = document.getElementById('rowTemplate');
let lastCalculation = null;
let rowId = 0;
const euro = value => new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(value);
const number = value => Number.parseFloat(value);

function addRow(values={}) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector('.opening-card');
  card.querySelector('.thickness').value = values.thickness ?? '';
  card.querySelector('.width').value = values.width ?? '';
  card.querySelector('.height').value = values.height ?? '';
  // Selezione esclusiva gestita esplicitamente via JavaScript.
  // Checkbox indipendenti: quando se ne attiva una, l'altra viene spenta
  // esclusivamente all'interno della stessa scheda.
  const steel = card.querySelector('.material[value="acciaio"]');
  const concrete = card.querySelector('.material[value="ca"]');
  steel.checked = values.material !== 'ca';
  concrete.checked = values.material === 'ca';
  [steel, concrete].forEach(selected => {
    selected.addEventListener('change', () => {
      if (selected.checked) {
        (selected === steel ? concrete : steel).checked = false;
      } else if (!steel.checked && !concrete.checked) {
        // Mantiene sempre un materiale selezionato.
        selected.checked = true;
      }
      invalidateResults();
    });
  });
  card.querySelector('.remove-btn').addEventListener('click',()=>{card.remove();renumberRows();invalidateResults();});
  rowsContainer.appendChild(fragment);
  renumberRows();
}
function renumberRows(){
  [...rowsContainer.children].forEach((card,index)=>card.querySelector('.opening-index').textContent=String(index+1).padStart(2,'0'));
  document.getElementById('countStat').textContent=rowsContainer.children.length;
}
function invalidateResults(){lastCalculation=null;document.getElementById('results').classList.add('hidden');document.getElementById('totalStat').textContent='—';}
function readRows(){
  const cards=[...rowsContainer.children];
  const data=[];
  for(let i=0;i<cards.length;i++){
    const card=cards[i];
    const thickness=number(card.querySelector('.thickness').value);
    const width=number(card.querySelector('.width').value);
    const height=number(card.querySelector('.height').value);
    const allBlank=[thickness,width,height].every(v=>!Number.isFinite(v));
    if(allBlank) continue;
    if(![thickness,width,height].every(v=>Number.isFinite(v)&&v>0)) throw new Error(`Completa correttamente tutte le dimensioni della cerchiatura ${i+1}.`);
    data.push({thickness,width,height,material:card.querySelector('.material:checked').value});
  }
  if(!data.length) throw new Error('Inserisci almeno una cerchiatura completa.');
  return data;
}
function priceOpening(item,index){
  const area=(item.width/100)*(item.height/100);
  let price;
  if(item.width>=CONFIG.sogliaLarghezza && item.height>=CONFIG.sogliaAltezza){
    price=CONFIG.baseStandard + CONFIG.coeffSpessore*(item.thickness-CONFIG.spessoreRiferimento) + CONFIG.coeffSuperficie*area;
    price=Math.max(CONFIG.baseStandard,price);
  } else price=CONFIG.baseRidotta;
  // Lo sconto si applica dalla terza apertura inserita, come nel codice originario.
  if(index>=2) price*=1-CONFIG.scontoDallaTerza;
  return { ...item, area, price };
}
function calculate(){
  const items=readRows().map(priceOpening);
  const total=items.reduce((sum,item)=>sum+item.price,0);
  const site=total*CONFIG.quotaSopralluogo;
  const design=total*CONFIG.quotaProgetto;
  const dl=total-site-design;
  const expectation=number(document.getElementById('expectation').value);
  const deviation=Number.isFinite(expectation)&&expectation>0?(expectation-total)/total*100:null;
  return {items,total,site,design,dl,expectation:Number.isFinite(expectation)&&expectation>0?expectation:null,deviation};
}
function render(result){
  document.getElementById('totalStat').textContent=euro(result.total);
  document.getElementById('resultTotal').textContent=euro(result.total);
  document.getElementById('siteFee').textContent=euro(result.site);
  document.getElementById('designFee').textContent=euro(result.design);
  document.getElementById('dlFee').textContent=euro(result.dl);
  document.getElementById('detailBody').innerHTML=result.items.map((item,i)=>`<tr><td>${i+1}</td><td>${item.material==='ca'?'C.A.':'Acciaio'}</td><td>${item.thickness} × ${item.width} × ${item.height}</td><td>${item.area.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})} m²</td><td>${euro(item.price)}</td></tr>`).join('');
  const comparison=document.getElementById('comparison');
  if(result.deviation!==null){
    comparison.classList.remove('hidden','positive','negative');
    const rounded=result.deviation.toFixed(1);
    document.getElementById('deviation').textContent=`${result.deviation>0?'+':''}${rounded}%`;
    let message='L’aspettativa è in linea con la stima, con uno scostamento contenuto.';
    if(result.deviation < -10){comparison.classList.add('negative');message='L’aspettativa inserita è sensibilmente inferiore alla stima parametrica.';}
    else if(result.deviation > 10){comparison.classList.add('positive');message='L’aspettativa inserita è sensibilmente superiore alla stima parametrica.';}
    document.getElementById('comparisonMessage').textContent=message;
  } else comparison.classList.add('hidden');
  document.getElementById('results').classList.remove('hidden');
  lastCalculation=result;
}
function exportWord(){
  if(!lastCalculation)return;
  const r=lastCalculation;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rows=r.items.map((x,i)=>`<tr><td>${i+1}</td><td>${x.material==='ca'?'C.A.':'Acciaio'}</td><td>${x.thickness}</td><td>${x.width}</td><td>${x.height}</td><td>${x.area.toFixed(2)}</td><td>${x.price.toFixed(2)}</td></tr>`).join('');
  const html=`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#222}h1{font-size:18pt}table{border-collapse:collapse;width:100%;font-size:9pt}th,td{border:1px solid #888;padding:7px;text-align:left}th{background:#e8edf2}.total{font-size:15pt;font-weight:bold}p{font-size:10pt;line-height:1.4}</style></head><body><h1>Riepilogo parcella cerchiature</h1><p>Studio Tecnico Fanchini — Stima economica orientativa</p>${r.expectation!==null?`<p>Aspettativa professionista: ${esc(euro(r.expectation))}</p>`:''}<table><tr><th>#</th><th>Materiale</th><th>Spessore (cm)</th><th>Larghezza (cm)</th><th>Altezza (cm)</th><th>Superficie (m²)</th><th>Stima (€)</th></tr>${rows}</table><p class="total">Totale stimato: ${esc(euro(r.total))}</p><p>Sopralluogo (8%): ${esc(euro(r.site))}<br>Progetto, disegni e denuncia sismica (67%): ${esc(euro(r.design))}<br>Direzione lavori (25%): ${esc(euro(r.dl))}</p>${r.deviation!==null?`<p>Scostamento rispetto all’aspettativa: ${r.deviation.toFixed(1)}%</p>`:''}<p><b>Nota:</b> Stima preliminare parametrica riferita a cerchiature standard. La valutazione non sostituisce l'analisi delle caratteristiche dell'edificio, delle condizioni esistenti, delle verifiche strutturali e dell'effettiva complessità dell'incarico. Oltre due cerchiature potrebbe rendersi necessario valutare un intervento di miglioramento sismico. Sono escluse prove in sito e prove sui materiali da costruzione. Importi al netto di cassa professionale e IVA.</p></body></html>`;
  const blob=new Blob(['\ufeff',html],{type:'application/msword'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Riepilogo_Parcella_Cerchiature.doc';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
document.getElementById('addRowBtn').addEventListener('click',()=>{addRow();invalidateResults();});
document.getElementById('clearBtn').addEventListener('click',()=>{rowsContainer.innerHTML='';addRow();document.getElementById('expectation').value='';invalidateResults();});
document.getElementById('calculateBtn').addEventListener('click',()=>{try{render(calculate());}catch(error){alert(error.message);}});
document.getElementById('wordBtn').addEventListener('click',exportWord);
rowsContainer.addEventListener('input',invalidateResults);
rowsContainer.addEventListener('change',invalidateResults);
document.getElementById('expectation').addEventListener('input',invalidateResults);
addRow();
