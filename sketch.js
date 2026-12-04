// Esercitazione 4 — I fiumi più lunghi del mondo (rivers-data.csv)
// x = lunghezza, y = posizione in classifica della portata, diametro = bacino,
// colore = continente

let tabella;
let fiumi = [];
let nomiVisti = [];

let continenti = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
let nomiItaliani = ["Africa", "Asia", "Europa", "Nord America", "Sud America", "Oceania"];
let colori = [
  [176, 138, 110],
  [150, 205, 235],
  [110, 210, 190],
  [175, 205, 110],
  [232, 228, 214],
  [205, 160, 225],
];

let coloreSfondo = "#1E4A6E";
let coloreTesto = "#FFFFFF";
let coloreChiaro = "#B7CDE0";

let maxArea = 0;

let kmMax = 7000;
let diametroMax = 56;
let diametroMin = 8;

let sinistra, destra, alto, basso;

// fiume sotto il mouse (-1 = nessuno)
let selezionato = -1;

async function setup() {
  createCanvas(max(windowWidth, 600), max(windowHeight, 760));
  angleMode(DEGREES);

  tabella = await loadTable("assets/rivers-data.csv", ",", "header");

  for (let numRiga = 0; numRiga < tabella.getRowCount(); numRiga++) {
    let nome = tabella.getString(numRiga, "name");

    // salta le righe duplicate
    if (!nomiVisti.includes(nome)) {
      nomiVisti.push(nome);

      let continente = tabella.getString(numRiga, "continent");
      if (continente == "Australia") {
        continente = "Oceania";
      }

      let numContinente = 0;
      for (let c = 0; c < continenti.length; c++) {
        if (continenti[c] == continente) {
          numContinente = c;
        }
      }

      let fiume = {
        id: tabella.getString(numRiga, "id"),
        nome: nome,
        lunghezza: tabella.getNum(numRiga, "length"),
        area: tabella.getNum(numRiga, "area"),
        portata: tabella.getNum(numRiga, "discharge"),
        temp: tabella.getNum(numRiga, "avg_temp"),
        affluenti: tabella.getNum(numRiga, "tributaries"),
        paesi: tabella.getString(numRiga, "countries"),
        continente: continente,
        numContinente: numContinente,
        foce: tabella.getString(numRiga, "outflow"),
      };
      fiumi.push(fiume);

      if (fiume.area > maxArea) {
        maxArea = fiume.area;
      }
    }
  }

  // posizione in classifica della portata, usata per l'asse verticale
  fiumi.sort((a, b) => a.portata - b.portata);
  for (let i = 0; i < fiumi.length; i++) {
    fiumi[i].posPortata = i;
  }

  // ordine di disegno: dal bacino più grande al più piccolo
  fiumi.sort((a, b) => b.area - a.area);
}

function draw() {
  background(coloreSfondo);

  if (fiumi.length == 0) {
    return;
  }

  sinistra = 90;
  destra = width - 40;
  alto = 250;
  basso = height - 60;

  disegnaTitolo();
  disegnaLegenda();
  disegnaAssi();

  selezionato = -1;
  for (let i = 0; i < fiumi.length; i++) {
    let x = posizioneX(fiumi[i]);
    let y = posizioneY(fiumi[i]);
    let raggio = max(diametro(fiumi[i]) / 2, 6);
    if (mouseX > x - raggio && mouseX < x + raggio && mouseY > y - raggio && mouseY < y + raggio) {
      selezionato = i;
    }
  }

  for (let i = 0; i < fiumi.length; i++) {
    disegnaGlifo(posizioneX(fiumi[i]), posizioneY(fiumi[i]), fiumi[i], i == selezionato);
  }

  if (selezionato != -1) {
    disegnaTooltip(selezionato);
  }
}

// diametro proporzionale alla radice quadrata del bacino
function diametro(fiume) {
  return map(sqrt(fiume.area), 0, sqrt(maxArea), diametroMin, diametroMax);
}

function posizioneX(fiume) {
  return map(fiume.lunghezza, 0, kmMax, sinistra, destra);
}

function posizioneY(fiume) {
  return map(fiume.posPortata, 0, fiumi.length - 1, basso - 20, alto + 20);
}

function disegnaGlifo(x, y, fiume, evidenziato) {
  let c = colori[fiume.numContinente];
  let d = diametro(fiume);

  push();
  noStroke();
  fill(c[0], c[1], c[2], 220);
  ellipse(x, y, d);
  if (evidenziato) {
    noFill();
    stroke(coloreTesto);
    strokeWeight(2);
    ellipse(x, y, d + 8);
  }
  pop();
}

function disegnaAssi() {
  push();
  stroke(coloreChiaro);
  strokeWeight(1);
  line(sinistra, basso, destra, basso);
  line(sinistra, basso, sinistra, alto);

  noStroke();
  fill(coloreTesto);
  textSize(12);
  // testo allineato alla fine dell'asse
  text("lunghezza (km)", destra - textWidth("lunghezza (km)"), basso + 22);

  translate(sinistra - 12, alto + textWidth("posizione per portata"));
  rotate(270);
  text("posizione per portata", 0, 0);
  pop();
}

function disegnaTitolo() {
  push();
  noStroke();
  fill(coloreTesto);
  textSize(30);
  text("I fiumi più lunghi del mondo", 60, 62);
  pop();
}

function disegnaLegenda() {
  let x = 60;
  let y = 100;

  push();
  textSize(11);
  noStroke();
  fill(coloreTesto);
  text("LEGENDA", x, y);
  text("disco più grande = bacino più esteso (km²)", x, y + 24);
  text("passa il mouse su un disco per i dettagli", x, y + 44);

  for (let i = 0; i < continenti.length; i++) {
    let c = colori[i];
    let xc = x + 430;
    let yc = y + 4 + i * 18;
    fill(c[0], c[1], c[2]);
    ellipse(xc + 5, yc, 10);
    fill(coloreTesto);
    text(nomiItaliani[i], xc + 16, yc + 4);
  }
  pop();
}

function disegnaTooltip(i) {
  let fiume = fiumi[i];

  let righe = [
    fiume.nome,
    fiume.paesi,
    "continente: " + fiume.continente,
    "lunghezza: " + fiume.lunghezza + " km",
    "bacino: " + fiume.area + " km²",
    "portata: " + fiume.portata + " m³/s",
    "affluenti: " + fiume.affluenti,
    "temperatura media: " + fiume.temp + " °C",
    "sfocia in: " + fiume.foce,
  ];

  push();
  textSize(12);

  // larghezza del box in base alla riga più lunga
  let w = 0;
  for (let j = 0; j < righe.length; j++) {
    w = max(w, textWidth(righe[j]));
  }
  w = w + 28;
  let h = 186;

  // posizione del box all'interno del canvas
  let tx = mouseX + 16;
  let ty = mouseY - h - 10;
  if (tx + w > width) {
    tx = mouseX - w - 16;
  }
  if (tx < 0) {
    tx = 0;
  }
  if (ty < 0) {
    ty = mouseY + 16;
  }

  fill(255);
  noStroke();
  rect(tx, ty, w, h, 4);
  fill(coloreSfondo);
  for (let j = 0; j < righe.length; j++) {
    text(righe[j], tx + 14, ty + 24 + j * 18);
  }
  pop();
}

function mousePressed() {
  // se il mouse non è sopra un disco non succede niente
  if (selezionato == -1) {
    return;
  }
  // apre la pagina di dettaglio con l'id del fiume cliccato
  window.location.href = "detail.html?id=" + fiumi[selezionato].id;
}

function windowResized() {
  resizeCanvas(max(windowWidth, 600), max(windowHeight, 760));
}
