// Esercitazione 4 — I fiumi più lunghi del mondo, pagina di dettaglio (rivers-data.csv)
// diametro = bacino, colore = continente, linea = lunghezza e portata,
// rami = affluenti, anello = temperatura minima, media e massima

let tabella;
let selezionato = "1";
let maxArea = 0;
let maxPortata = 0;

let continenti = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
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
let coloreChiaro = "#8FAFCB";
let coloreFiume = "#0A84FF";

let diametroMax = 320;
let diametroMin = 40;
let kmMax = 7000;

// scala fissa della temperatura, uguale per tutti i fiumi
let tempMin = -20;
let tempMax = 30;
let angoloInizio = 150;
let angoloFine = 390;

async function setup() {
  createCanvas(max(windowWidth, 860), max(windowHeight, 700));
  angleMode(DEGREES);

  tabella = await loadTable("assets/rivers-data.csv", ",", "header");

  // id del fiume preso dall'indirizzo della pagina
  let parametri = getURLParams();
  if (parametri.id != undefined) {
    selezionato = parametri.id;
  }

  // valori massimi del dataset, per avere la stessa scala per tutti i fiumi
  for (let numRiga = 0; numRiga < tabella.getRowCount(); numRiga++) {
    if (tabella.getNum(numRiga, "area") > maxArea) {
      maxArea = tabella.getNum(numRiga, "area");
    }
    if (tabella.getNum(numRiga, "discharge") > maxPortata) {
      maxPortata = tabella.getNum(numRiga, "discharge");
    }
  }
}

function draw() {
  background(coloreSfondo);

  if (maxArea == 0) {
    return;
  }

  let riga = tabella.findRow(selezionato, "id");

  disegnaTorna();

  // nome e paesi
  noStroke();
  fill(coloreTesto);
  textSize(30);
  text(riga.getString("name"), 60, 110);
  textSize(13);
  fill(coloreChiaro);
  text(riga.getString("countries"), 60, 136);

  let cx = 60 + 210;
  let cy = 190 + 210;
  disegnaGlifo(cx, cy, riga);

  // dati: a sinistra la categoria, a destra il valore
  let categorie = [
    "continente",
    "lunghezza",
    "bacino",
    "portata",
    "affluenti",
    "temperatura minima",
    "temperatura media",
    "temperatura massima",
    "sfocia in",
  ];
  let valori = [
    riga.getString("continent"),
    riga.getNum("length") + " km",
    riga.getNum("area") + " km²",
    riga.getNum("discharge") + " m³/s",
    riga.getNum("tributaries"),
    riga.getNum("min_temp") + " °C",
    riga.getNum("avg_temp") + " °C",
    riga.getNum("max_temp") + " °C",
    riga.getString("outflow"),
  ];
  let xDati = 520;
  noStroke();
  for (let i = 0; i < categorie.length; i++) {
    fill(coloreChiaro);
    textSize(12);
    text(categorie[i], xDati, 200 + i * 26);
    fill(coloreTesto);
    textSize(15);
    text(valori[i], xDati + 140, 200 + i * 26);
  }

  disegnaLegenda(xDati, 200 + categorie.length * 26 + 30);
}

function disegnaGlifo(cx, cy, riga) {
  // colore del continente
  let continente = riga.getString("continent");
  if (continente == "Australia") {
    continente = "Oceania";
  }
  let c = colori[0];
  for (let i = 0; i < continenti.length; i++) {
    if (continenti[i] == continente) {
      c = colori[i];
    }
  }

  // disco: diametro proporzionale alla radice quadrata del bacino
  let d = map(sqrt(riga.getNum("area")), 0, sqrt(maxArea), diametroMin, diametroMax);
  noStroke();
  fill(c[0], c[1], c[2], 220);
  ellipse(cx, cy, d);

  disegnaTemperatura(cx, cy, riga);

  // fiume: lunghezza = lunghezza del fiume, larghezza alla foce = portata
  let lunghezza = map(riga.getNum("length"), 0, kmMax, 0, diametroMax);
  let foce = map(sqrt(riga.getNum("discharge")), 0, sqrt(maxPortata), 3, 22);
  let rami = numeroRami(riga.getNum("tributaries"));

  // contorno nero e fiume azzurro
  disegnaFiume(cx - lunghezza / 2, cy, lunghezza, foce, rami, 0, 2);
  disegnaFiume(cx - lunghezza / 2, cy, lunghezza, foce, rami, coloreFiume, 0);
}

// il fiume parte dalla sorgente (sinistra), ondeggia e si allarga fino alla foce (destra)
function disegnaFiume(xInizio, y, lunghezza, foce, rami, colore, extra) {
  stroke(colore);

  // affluenti: entrano nel fiume in punti diversi, alternati sopra e sotto
  strokeWeight(2 + extra / 2);
  for (let k = 1; k <= rami; k++) {
    let s = (k / (rami + 1)) * lunghezza;
    let verso = 1;
    if (k % 2 == 0) {
      verso = -1;
    }
    line(xInizio + s, y + sin(s * 2.5) * 8, xInizio + s - 20, y + sin(s * 2.5) * 8 + verso * 30);
  }

  // fiume: tanti piccoli tratti, ognuno un po' più spesso del precedente
  for (let s = 2; s <= lunghezza; s += 2) {
    strokeWeight(map(s, 0, lunghezza, 1.5, foce) + extra);
    line(xInizio + s - 2, y + sin((s - 2) * 2.5) * 8, xInizio + s, y + sin(s * 2.5) * 8);
  }
}

// numero di rami in base agli affluenti: le fasce alte hanno più rami
function numeroRami(affluenti) {
  if (affluenti < 10) {
    return 1;
  } else if (affluenti < 20) {
    return 2;
  } else if (affluenti < 50) {
    return 3;
  } else if (affluenti < 100) {
    return 4;
  } else if (affluenti < 200) {
    return 6;
  } else if (affluenti < 500) {
    return 8;
  } else if (affluenti < 1000) {
    return 12;
  } else {
    return 16;
  }
}

// anello della temperatura: una tacca per ogni grado della scala
function disegnaTemperatura(cx, cy, riga) {
  let raggio = diametroMax / 2 + 34;
  let tMin = riga.getNum("min_temp");
  let tMax = riga.getNum("max_temp");
  let tMedia = riga.getNum("avg_temp");

  push();
  translate(cx, cy);
  for (let t = tempMin; t <= tempMax; t++) {
    let angolo = map(t, tempMin, tempMax, angoloInizio, angoloFine);
    push();
    rotate(angolo);
    if (t >= tMin && t <= tMax) {
      stroke(coloreTesto);
      strokeWeight(3);
      line(raggio - 9, 0, raggio + 9, 0);
    } else {
      stroke(coloreChiaro);
      strokeWeight(1);
      line(raggio - 4, 0, raggio + 4, 0);
    }
    pop();
  }

  // media
  let angoloMedia = map(tMedia, tempMin, tempMax, angoloInizio, angoloFine);
  noStroke();
  fill(coloreTesto);
  ellipse((raggio + 20) * cos(angoloMedia), (raggio + 20) * sin(angoloMedia), 9);

  // valori della scala
  textSize(11);
  textAlign(CENTER, CENTER);
  fill(coloreChiaro);
  let valori = [-20, -10, 0, 10, 20, 30];
  for (let i = 0; i < valori.length; i++) {
    let angolo = map(valori[i], tempMin, tempMax, angoloInizio, angoloFine);
    text(valori[i] + " °C", (raggio + 38) * cos(angolo), (raggio + 38) * sin(angolo));
  }
  pop();
}

function disegnaTorna() {
  noStroke();
  fill(coloreChiaro);
  textSize(13);
  text("← torna alla panoramica", 60, 50);
}

function disegnaLegenda(x, y) {
  noStroke();
  fill(coloreFiume);
  textSize(15);
  text("Legenda", x, y);
  fill(coloreTesto);
  textSize(11);
  text("numero di rami che entrano nel fiume = affluenti", x, y + 22);
  text("(1: meno di 10, 2: 10–19, 3: 20–49, 4: 50–99,", x, y + 40);
  text(" 6: 100–199, 8: 200–499, 12: 500–999, 16: 1000 o più)", x, y + 58);
  text("tacche bianche = da temperatura minima a massima (°C)", x, y + 76);
  text("punto = temperatura media (°C)", x, y + 94);
}

function mousePressed() {
  // clic sulla scritta "torna alla panoramica"
  if (mouseX > 60 && mouseX < 60 + 160 && mouseY > 35 && mouseY < 55) {
    window.location.href = "index.html";
  }
}

function windowResized() {
  resizeCanvas(max(windowWidth, 860), max(windowHeight, 700));
}
