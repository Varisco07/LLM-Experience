function creaModello(tela) {
  const pennello = tela.getContext('2d');
  if (!pennello) return null;
  const TAU = Math.PI * 2;
  let seme = 314;
  function casuale() {
    seme = (seme * 16807) % 2147483647;
    return seme / 2147483647;
  }
  function creaTrama(lato) {
    const telaTrama = document.createElement('canvas');
    telaTrama.width = 800;
    telaTrama.height = lato ? 100 : 800;
    const pennelloTrama = telaTrama.getContext('2d'),
      altezzaTrama = telaTrama.height;
    const ombra = pennelloTrama.createLinearGradient(0, 0, 800, lato ? 0 : 800);
    const colori =
      lato === 1
        ? ['#93a7b3', '#233242', '#07131f', '#19242e', '#070b12']
        : lato === 2
          ? ['#05090f', '#1a1618', '#392622', '#8a5942', '#ffe0b9']
          : ['#ffdaaf', '#84929b', '#4a5967', '#23313c', '#151a23'];
    colori.forEach((v, i) => ombra.addColorStop(i / 4, v));
    pennelloTrama.fillStyle = ombra;
    pennelloTrama.fillRect(0, 0, 800, altezzaTrama);
    for (let n = 0; n < 1500; n++) {
      pennelloTrama.fillStyle = casuale() < 0.5 ? '#00000012' : '#fff8e807';
      pennelloTrama.fillRect(casuale() * 800, casuale() * altezzaTrama, casuale() * 130, 0.8);
    }
    for (let n = 0; n < 35000; n++) {
      pennelloTrama.fillStyle = casuale() < 0.5 ? '#0002' : '#fff1';
      pennelloTrama.fillRect(casuale() * 800, casuale() * altezzaTrama, casuale() * 2, 1.5);
    }
    if (lato) {
      for (let j = 0; j < 800; j += 6) {
        pennelloTrama.fillStyle = '#03060966';
        pennelloTrama.fillRect(j, 1, 1, 98);
        if (casuale() < 0.18) {
          pennelloTrama.fillStyle = casuale() < 0.2 ? '#ffbf6a' : '#b8c2c391';
          pennelloTrama.fillRect(j, 80, 2, casuale() * 11);
        }
      }
      const bordo = pennelloTrama.createLinearGradient(0, 0, 0, 100);
      for (const [posizioneColore, colore] of [
        [0, '#fff6dba6'],
        [0.045, '#5f738377'],
        [0.1, '#0d131c00'],
        [0.64, '#090e1666'],
        [0.87, '#ffb36622'],
        [0.93, '#000a'],
        [1, '#000c']
      ])
        bordo.addColorStop(posizioneColore, colore);
      pennelloTrama.fillStyle = bordo;
      pennelloTrama.fillRect(0, 0, 800, 100);
      for (let j = 40; j < 755; j += 24) {
        if (casuale() > 0.36) continue;
        pennelloTrama.fillStyle = '#ffbf88';
        pennelloTrama.fillRect(j, 64, 5, 3);
      }
      pennelloTrama.fillStyle = '#ffddb7aa';
      pennelloTrama.fillRect(0, 0, 800, 1);
      return telaTrama;
    }
    for (let i = 0; i < 4; i++) {
      pennelloTrama.translate(800, 0);
      pennelloTrama.rotate(TAU / 4);
      for (let j = 0; j < 90; j++) {
        const x = 40 + j * 8,
          dx = (400 - x) * 0.37,
          y = 20 + casuale() * 65;
        pennelloTrama.beginPath();
        pennelloTrama.moveTo(x, 10);
        pennelloTrama.lineTo(x, y);
        pennelloTrama.lineTo(x + dx, y + Math.abs(dx));
        pennelloTrama.lineTo(x + dx, 242);
        pennelloTrama.strokeStyle = casuale() < 0.13 ? '#ffc383ab' : '#12172188';
        pennelloTrama.lineWidth = casuale() * 3 + 0.5;
        pennelloTrama.stroke();
      }
      pennelloTrama.fillStyle = '#ffcb95';
      pennelloTrama.fillRect(0, 1, 800, 2);
    }
    for (let parametro = 320; parametro > 80; parametro -= 12) {
      pennelloTrama.strokeStyle = parametro === 308 ? '#ffdb98' : '#e0e6f140';
      pennelloTrama.strokeRect(400 - parametro / 2, 400 - parametro / 2, parametro, parametro);
    }
    return telaTrama;
  }
  const superfici = [0, 1, 2].map(creaTrama);
  const scintille = Array.from(
    {
      length: 220
    },
    () => [casuale() * TAU, casuale() * 105 + 316, casuale() * 490 - 245, casuale() * 1.8 + 0.4]
  );
  function disegnaParticelle(t, davanti, opacita) {
    pennello.fillStyle = '#ffe0b0';
    for (const [a, r, y, dimensione] of scintille) {
      const angolo = a + 0.16 * t;
      if (davanti !== Math.sin(angolo) > 0) continue;
      const x = r * Math.cos(angolo);
      const h = y + Math.sin(angolo * 2) * 64 + Math.sin(t + a) * 8;
      if (davanti && Math.abs(x) < 265 && Math.abs(h) < 185) continue;
      pennello.globalAlpha = opacita * (0.55 + 0.38 * Math.cos(2 * t + r));
      pennello.fillRect(x, h, dimensione, dimensione);
    }
    pennello.globalAlpha = 1;
  }
  const areeCliccabili = [];
  const profondita = Array(7).fill(0);
  function disegnaFaccia(a, b, c, materiale) {
    pennello.save();
    pennello.transform(
      (b[0] - a[0]) / 800,
      (b[1] - a[1]) / 800,
      (c[0] - a[0]) / materiale.height,
      (c[1] - a[1]) / materiale.height,
      ...a
    );
    pennello.drawImage(materiale, 0, 0);
    pennello.restore();
  }
  function disegnaLinea(punti, colore, larghezza, bagliore = 0) {
    pennello.beginPath();
    for (const p of punti) pennello.lineTo(...p);
    if (bagliore > 0) {
      pennello.strokeStyle = '#ff7e2322';
      for (const alone of [1, 0.5, 0.25]) {
        pennello.lineWidth = larghezza + bagliore * alone;
        pennello.stroke();
      }
    }
    pennello.strokeStyle = colore;
    pennello.lineWidth = larghezza;
    pennello.stroke();
  }
  function disegnaModello({
    dimensione,
    rapporto,
    rotazione,
    elevazione,
    inclinazione,
    separazione,
    attivo,
    etichette,
    tempo,
    guida,
    fermo
  }) {
    const pixel = Math.round(dimensione * rapporto);
    if (pixel !== tela.width || tela.height !== pixel) {
      tela.width = tela.height = pixel;
    }
    pennello.setTransform(1, 0, 0, 1, 0, 0);
    pennello.clearRect(0, 0, pixel, pixel);
    const unita = pixel / 1000;
    pennello.setTransform(unita, 0, 0, unita, pixel / 2, pixel / 2);
    pennello.rotate(inclinazione);
    areeCliccabili.length = 0;
    const { sin, cos } = Math;
    const lato = 440 - separazione * 98;
    if (separazione < 0.8) disegnaParticelle(tempo, false, 1 - separazione);
    const rialzo = separazione * 11;
    for (let i = 6; i >= 0; i--) {
      const angolo =
        (((rotazione + (i - 3) * separazione * 0.045) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      const z = (i - 3) * (60 + separazione * 61);
      const selezionato = attivo === i;
      const profonditaLivello = selezionato ? 1 : 0;
      profondita[i] += (profonditaLivello - profondita[i]) * (fermo ? 1 : 0.19);
      const spostamento = -separazione * 44 * profondita[i];
      function proietta(x, y, d) {
        return [
          (x * cos(angolo) - y * sin(angolo)) * lato + spostamento,
          (x * sin(angolo) + y * cos(angolo)) * lato * sin(elevazione) + (z + d) * cos(elevazione)
        ];
      }
      function vertici(d) {
        return [
          [-0.5, -0.5],
          [0.5, -0.5],
          [0.5, 0.5],
          [-0.5, 0.5]
        ].map(([x, y]) => proietta(x, y, d));
      }
      const [a, b, c, d] = vertici(-26),
        [, f, h, k] = vertici(26);
      const contorno = new Path2D();
      for (const p of [a, b, f, h, k, d]) contorno.lineTo(...p);
      contorno.closePath();
      areeCliccabili.push({
        i,
        outline: contorno
      });
      pennello.fillStyle = '#090d12';
      pennello.fill(contorno);
      disegnaFaccia(a, b, d, superfici[0]);
      disegnaFaccia(d, c, k, superfici[1]);
      disegnaFaccia(c, b, h, superfici[2]);
      disegnaLinea([d, c, b], '#c9e6f26e', 1.25);
      disegnaLinea([c, h], '#ffdab985', 1.3);
      disegnaLinea([b, f], '#ffdda0', 2);
      if (i !== 6 || selezionato) {
        const illuminato = (!etichette && i === 3) || selezionato;
        const potenza = illuminato ? 1 : 0.59 + 0.21 * Math.sin(i + tempo);
        pennello.globalAlpha = potenza;
        const spigolo = [k, h, f].map(([x, y]) => [x, y + 1.5]);
        disegnaLinea(spigolo, '#ff6303', illuminato ? 10 : 4, illuminato ? 62 : 18);
        if (illuminato) {
          const bagliore = pennello.createRadialGradient(...h, 1, ...h, 106);
          bagliore.addColorStop(0, '#fffbe6');
          bagliore.addColorStop(0.09, '#ffb245ba');
          bagliore.addColorStop(1, '#ff641500');
          pennello.fillStyle = bagliore;
          pennello.fillRect(h[0] - 106, h[1] - 106, 212, 212);
        }
        disegnaLinea(spigolo, '#ffb554', illuminato ? 6 : 2, 13);
        disegnaLinea(spigolo, '#fffed9', illuminato ? 3 : 1);
        pennello.globalAlpha = 1;
      }
      if (selezionato && etichette) disegnaLinea([d, c, b], '#ffd096', 3, 8);
      if (etichette) {
        pennello.globalAlpha = etichette;
        const colore = selezionato ? '#ffb454' : '#f4f3ef';
        const y = (i - 3) * 119;
        const inizio = b[0] + rialzo;
        disegnaLinea(
          [
            [inizio, y],
            [Math.min(guida - 14, 495), y]
          ],
          selezionato ? colore : '#f4f3ef66',
          1.45
        );
        pennello.fillStyle = colore;
        pennello.beginPath();
        pennello.arc(inizio, y, selezionato ? 6 : 3, 0, TAU);
        pennello.fill();
        pennello.globalAlpha = 1;
      }
    }
    if (separazione < 0.8) disegnaParticelle(tempo, true, 1 - separazione);
  }
  function trovaLivello(evento) {
    const rettangolo = tela.getBoundingClientRect();
    const x = ((evento.clientX - rettangolo.left) * tela.width) / rettangolo.width,
      y = ((evento.clientY - rettangolo.top) * tela.height) / rettangolo.height;
    return areeCliccabili
      .slice()
      .reverse()
      .find((h) => pennello.isPointInPath(h.outline, x, y))?.i;
  }
  return {
    disegnaModello,
    trovaLivello
  };
}
