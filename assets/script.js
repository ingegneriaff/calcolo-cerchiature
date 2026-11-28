/* Calcolo Parcella Cerchiature - algoritmo parametrico v2.0.
   Coefficienti economici orientativi, modificabili nella configurazione sottostante.
   Non costituiscono parametri normativi o tariffe professionali ufficiali. */
const CONFIG = {
  baseStandard: 700,
  thicknessBands: [
    { max: 30, coefficient: 1.00 },
    { max: 45, coefficient: 1.10 },
    { max: 60, coefficient: 1.20 },
    { max: Infinity, coefficient: 1.35 }
  ],
  widthBands: [
    { max: 100, coefficient: 1.00 },
    { max: 130, coefficient: 1.15 },
    { max: 160, coefficient: 1.30 },
    { max: 200, coefficient: 1.50 },
    { max: 250, coefficient: 1.75 },
    { max: Infinity, coefficient: 2.00 }
  ],
  heightBands: [
    { max: 220, coefficient: 1.00 },
    { max: 250, coefficient: 1.10 },
    { max: Infinity, coefficient: 1.20 }
  ],
  materialCoefficients: { acciaio: 1.00, ca: 1.20 },
  complexityCoefficients: { ordinaria: 1.00, media: 1.15, elevata: 1.30 },
  discountFromIndex: 2, // terza cerchiatura (indice 2)
  multipleOpeningDiscount: 0.10,
  siteRate: 0.08,
  siteCap: 150,
  dlRate: 0.20,
  roundingUnit: 10
};

const rowsContainer = document.getElementById('rowsContainer');
const template = document.getElementById('rowTemplate');
let lastCalculation = null;
let rowSequence = 0;
const euro = value => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);
const number = value => Number.parseFloat(value);
const roundTo = (value, unit) => Math.round(value / unit) * unit;

function coefficientFor(value, bands) {
  return bands.find(band => value <= band.max).coefficient;
}

function addRow(values = {}) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector('.opening-card');
  rowSequence += 1;
  const complexityGroupName = `complexity-${rowSequence}`;
  card.querySelectorAll('.complexity-choice').forEach(input => { input.name = complexityGroupName; });
  card.querySelector('.thickness').value = values.thickness ?? '';
  card.querySelector('.width').value = values.width ?? '';
  card.querySelector('.height').value = values.height ?? '';
  const initialComplexity = values.complexity ?? 'ordinaria';
  const complexityInputs = [...card.querySelectorAll('.complexity-choice')];
  complexityInputs.forEach(input => { input.checked = input.value === initialComplexity; });
  const updateComplexityFactor = () => {
    const selected = card.querySelector('.complexity-choice:checked');
    const factor = CONFIG.complexityCoefficients[selected ? selected.value : 'ordinaria'];
    card.querySelector('.complexity-factor').textContent = `× ${factor.toFixed(2).replace('.', ',')}`;
    invalidateResults();
  };
  complexityInputs.forEach(input => input.addEventListener('change', updateComplexityFactor));
  updateComplexityFactor();

  // Selezione esclusiva del materiale, indipendente per ogni cerchiatura.
  const steel = card.querySelector('.material[value="acciaio"]');
  const concrete = card.querySelector('.material[value="ca"]');
  steel.checked = values.material !== 'ca';
  concrete.checked = values.material === 'ca';
  [steel, concrete].forEach(selected => {
    selected.addEventListener('change', () => {
      if (selected.checked) {
        (selected === steel ? concrete : steel).checked = false;
      } else if (!steel.checked && !concrete.checked) {
        selected.checked = true;
      }
      invalidateResults();
    });
  });

  card.querySelector('.remove-btn').addEventListener('click', () => {
    card.remove();
    renumberRows();
    invalidateResults();
  });
  rowsContainer.appendChild(fragment);
  renumberRows();
}

function renumberRows() {
  [...rowsContainer.children].forEach((card, index) => {
    card.querySelector('.opening-index').textContent = String(index + 1).padStart(2, '0');
  });
  document.getElementById('countStat').textContent = rowsContainer.children.length;
}

function invalidateResults() {
  lastCalculation = null;
  document.getElementById('results').classList.add('hidden');
  document.getElementById('totalStat').textContent = '—';
}

function readRows() {
  const cards = [...rowsContainer.children];
  const data = [];
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const thickness = number(card.querySelector('.thickness').value);
    const width = number(card.querySelector('.width').value);
    const height = number(card.querySelector('.height').value);
    const allBlank = [thickness, width, height].every(value => !Number.isFinite(value));
    if (allBlank) continue;
    if (![thickness, width, height].every(value => Number.isFinite(value) && value > 0)) {
      throw new Error(`Completa correttamente tutte le dimensioni della cerchiatura ${i + 1}.`);
    }
    const selectedMaterial = card.querySelector('.material:checked');
    data.push({
      thickness,
      width,
      height,
      material: selectedMaterial ? selectedMaterial.value : 'acciaio',
      complexity: (card.querySelector('.complexity-choice:checked') || {}).value || 'ordinaria'
    });
  }
  if (!data.length) throw new Error('Inserisci almeno una cerchiatura completa.');
  return data;
}

function priceOpening(item, index) {
  const kThickness = coefficientFor(item.thickness, CONFIG.thicknessBands);
  const kWidth = coefficientFor(item.width, CONFIG.widthBands);
  const kDimension = (kThickness + kWidth) / 2;
  const kHeight = coefficientFor(item.height, CONFIG.heightBands);
  const kMaterial = CONFIG.materialCoefficients[item.material];
  const kComplexity = CONFIG.complexityCoefficients[item.complexity];
  const undiscounted = CONFIG.baseStandard * kDimension * kHeight * kMaterial * kComplexity;
  const discount = index >= CONFIG.discountFromIndex ? CONFIG.multipleOpeningDiscount : 0;
  const discounted = undiscounted * (1 - discount);
  const price = roundTo(discounted, CONFIG.roundingUnit);
  return {
    ...item,
    kThickness,
    kWidth,
    kDimension,
    kHeight,
    kMaterial,
    kComplexity,
    undiscounted,
    discount,
    price
  };
}

function calculate() {
  const expectationInput = document.getElementById('expectation');
  const rawExpectation = expectationInput.value.trim();
  const expectation = rawExpectation === '' ? NaN : number(rawExpectation);
  if (!expectationInput.checkValidity() || !Number.isFinite(expectation) || expectation <= 0) {
    throw new Error('L’aspettativa minima del professionista è obbligatoria. Inserisci un importo maggiore di zero.');
  }
  const items = readRows().map(priceOpening);
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const site = Math.min(total * CONFIG.siteRate, CONFIG.siteCap);
  const dl = total * CONFIG.dlRate;
  const design = total - site - dl;
  const deviation = (expectation - total) / total * 100;
  return { items, total, site, design, dl, expectation, deviation };
}

function render(result) {
  document.getElementById('totalStat').textContent = euro(result.total);
  document.getElementById('resultTotal').textContent = euro(result.total);
  document.getElementById('siteFee').textContent = euro(result.site);
  document.getElementById('designFee').textContent = euro(result.design);
  document.getElementById('dlFee').textContent = euro(result.dl);
  document.getElementById('detailBody').innerHTML = result.items.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${item.material === 'ca' ? 'C.A.' : 'Acciaio'}</td>
      <td>${item.thickness} × ${item.width} × ${item.height}</td>
      <td>${({ ordinaria: 'Ordinaria', media: 'Media', elevata: 'Elevata' })[item.complexity]}</td>
      <td>× ${item.kComplexity.toFixed(2).replace('.', ',')}</td>
      <td>${euro(item.price)}</td>
    </tr>`).join('');

  const comparison = document.getElementById('comparison');
  if (result.deviation !== null) {
    comparison.classList.remove('hidden', 'positive', 'negative');
    document.getElementById('deviation').textContent = `${result.deviation > 0 ? '+' : ''}${result.deviation.toFixed(1)}%`;
    let message = 'L’aspettativa è in linea con la stima, con uno scostamento contenuto.';
    if (result.deviation < -10) {
      comparison.classList.add('negative');
      message = 'L’aspettativa inserita è sensibilmente inferiore alla stima parametrica.';
    } else if (result.deviation > 10) {
      comparison.classList.add('positive');
      message = 'L’aspettativa inserita è sensibilmente superiore alla stima parametrica.';
    }
    document.getElementById('comparisonMessage').textContent = message;
  } else {
    comparison.classList.add('hidden');
  }
  document.getElementById('results').classList.remove('hidden');
  lastCalculation = result;
}

function exportWord() {
  if (!lastCalculation) return;
  const result = lastCalculation;
  const esc = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const complexityNames = { ordinaria: 'Ordinaria', media: 'Media', elevata: 'Elevata' };
  const rows = result.items.map((item, index) => `
    <tr>
      <td>${index + 1}</td><td>${item.material === 'ca' ? 'C.A.' : 'Acciaio'}</td>
      <td>${item.thickness}</td><td>${item.width}</td><td>${item.height}</td>
      <td>${complexityNames[item.complexity]}</td><td>${item.kComplexity.toFixed(2)}</td><td>${item.kThickness.toFixed(2)}</td>
      <td>${item.kWidth.toFixed(2)}</td><td>${item.kHeight.toFixed(2)}</td>
      <td>${item.discount ? '10%' : '—'}</td><td>${euro(item.price)}</td>
    </tr>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:Arial,sans-serif;color:#222}h1{font-size:18pt}
    table{border-collapse:collapse;width:100%;font-size:8pt}th,td{border:1px solid #888;padding:6px;text-align:left}
    th{background:#e8edf2}.total{font-size:15pt;font-weight:bold}p{font-size:10pt;line-height:1.4}
    </style></head><body>
    <h1>Riepilogo parcella cerchiature</h1><p>Studio Tecnico Fanchini — Stima economica orientativa</p>
    ${result.expectation !== null ? `<p>Aspettativa professionista: ${esc(euro(result.expectation))}</p>` : ''}
    <table><tr><th>#</th><th>Materiale</th><th>Spessore</th><th>Larghezza</th><th>Altezza</th><th>Complessità</th><th>Kc</th><th>Ks</th><th>Kl</th><th>Kh</th><th>Sconto</th><th>Stima</th></tr>${rows}</table>
    <p class="total">Totale stimato: ${esc(euro(result.total))}</p>
    <p>Sopralluogo (8%, massimo 150 €): ${esc(euro(result.site))}<br>
    Direzione lavori (20%): ${esc(euro(result.dl))}<br>
    Progettazione, disegni e deposito sismico (quota residua): ${esc(euro(result.design))}</p>
    ${result.deviation !== null ? `<p>Scostamento rispetto all’aspettativa: ${result.deviation.toFixed(1)}%</p>` : ''}
    <p><b>Criterio di calcolo:</b> compenso base 700 €, moltiplicato per la media dei coefficienti di spessore e larghezza, per i coefficienti di altezza, materiale e complessità. Dalla terza cerchiatura è applicato uno sconto del 10%. Il compenso di ciascuna cerchiatura è arrotondato ai 10 € più vicini.</p>
    <p><b>Nota:</b> Stima preliminare parametrica. I coefficienti sono criteri economici orientativi e non costituiscono parametri normativi o tariffe professionali ufficiali. La valutazione non sostituisce l'analisi delle caratteristiche dell'edificio, delle condizioni esistenti, delle verifiche strutturali e dell'effettiva complessità dell'incarico. Sono escluse prove in sito e prove sui materiali da costruzione. Importi al netto di cassa professionale e IVA.</p>
    </body></html>`;
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Riepilogo_Parcella_Cerchiature.doc';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

document.getElementById('addRowBtn').addEventListener('click', () => { addRow(); invalidateResults(); });
document.getElementById('clearBtn').addEventListener('click', () => {
  rowsContainer.innerHTML = '';
  addRow();
  document.getElementById('expectation').value = '';
  document.getElementById('expectation').removeAttribute('aria-invalid');
  document.getElementById('expectationError').hidden = true;
  invalidateResults();
});
document.getElementById('calculateBtn').addEventListener('click', () => {
  const expectationInput = document.getElementById('expectation');
  const expectationError = document.getElementById('expectationError');
  const rawExpectation = expectationInput.value.trim();
  const expectation = rawExpectation === '' ? NaN : number(rawExpectation);
  if (!expectationInput.checkValidity() || !Number.isFinite(expectation) || expectation <= 0) {
    expectationInput.setAttribute('aria-invalid', 'true');
    expectationError.hidden = false;
    expectationInput.focus();
    return;
  }
  expectationInput.removeAttribute('aria-invalid');
  expectationError.hidden = true;
  try { render(calculate()); } catch (error) { alert(error.message); }
});
document.getElementById('wordBtn').addEventListener('click', exportWord);
rowsContainer.addEventListener('input', invalidateResults);
rowsContainer.addEventListener('change', invalidateResults);
document.getElementById('expectation').addEventListener('input', () => {
  const input = document.getElementById('expectation');
  const rawValue = input.value.trim();
  const value = rawValue === '' ? NaN : number(rawValue);
  if (Number.isFinite(value) && value > 0) {
    input.removeAttribute('aria-invalid');
    document.getElementById('expectationError').hidden = true;
  }
  invalidateResults();
});
addRow();
