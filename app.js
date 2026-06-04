/* ============================================================
   LA GUACA — Simulador Electoral Colombia 2026
   app.js v5.0 — Reescritura completa y limpia
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

    /* ── CONSTANTES ───────────────────────────────────────── */
    var BASE_E = 10361499;
    var BASE_C = 9688361;

    var DEFAULTS = {
        paloma:  { e: 76, c:  4, votes: 1639685 },
        fajardo: { e: 31, c: 34, votes: 1009073 },
        claudia: { e: 15, c: 55, votes:  225517 },
        botero:  { e: 40, c: 30, votes:  206140 },
        otros:   { e: 35, c: 25, votes:  148094 },
        blanco:  { e: 10, c: 10, votes:  406809 }
    };

    /* ── HELPERS ──────────────────────────────────────────── */
    function el(id) { return document.getElementById(id); }
    function fmt(n) { return Math.round(n).toLocaleString('es-CO'); }
    function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

    function getVal(id) {
        var v = parseInt(el(id).value);
        return isNaN(v) ? 0 : clamp(v, 0, 100);
    }

    /* ── LEER UN GRUPO ────────────────────────────────────── */
    function readGroup(key) {
        var e = getVal('inp-e-' + key);
        var c = getVal('inp-c-' + key);
        if (e + c > 100) c = 100 - e;
        var abs = 100 - e - c;
        return { e: e, c: c, abs: abs, votes: DEFAULTS[key].votes };
    }

    /* ── ACTUALIZAR UN GRUPO ──────────────────────────────── */
    function updateGroupUI(key) {
        var g = readGroup(key);

        el('abs-' + key).textContent = g.abs + '%';
        el('bar-e-' + key).style.width   = g.e   + '%';
        el('bar-c-' + key).style.width   = g.c   + '%';
        el('bar-abs-' + key).style.width = g.abs + '%';

        var ve = Math.round(g.votes * g.e   / 100);
        var vc = Math.round(g.votes * g.c   / 100);
        var va = Math.round(g.votes * g.abs / 100);

        el('vp-e-'   + key).textContent = '+' + fmt(ve);
        el('vp-c-'   + key).textContent = '+' + fmt(vc);
        el('vp-abs-' + key).textContent = fmt(va) + ' se abstienen';
    }

    /* ── RECALCULAR SIMULACIÓN COMPLETA ───────────────────── */
    function updateSimulation() {
        var addE = 0, addC = 0, addAbs = 0;

        Object.keys(DEFAULTS).forEach(function (key) {
            updateGroupUI(key);
            var g = readGroup(key);
            addE   += g.votes * g.e   / 100;
            addC   += g.votes * g.c   / 100;
            addAbs += g.votes * g.abs / 100;
        });

        var finalE = BASE_E + addE;
        var finalC = BASE_C + addC;
        var total  = finalE + finalC;
        var pctE   = (finalE / total) * 100;
        var pctC   = (finalC / total) * 100;

        el('total-espriella').textContent    = fmt(finalE);
        el('total-cepeda').textContent       = fmt(finalC);
        el('pct-espriella').textContent      = pctE.toFixed(2) + '%';
        el('pct-cepeda').textContent         = pctC.toFixed(2) + '%';
        el('progress-espriella').style.width = pctE + '%';
        el('progress-cepeda').style.width    = pctC + '%';
        el('srb-blue').style.width           = pctE + '%';
        el('srb-red').style.width            = pctC + '%';
        el('sim-total-e').textContent        = fmt(finalE);
        el('sim-total-c').textContent        = fmt(finalC);
        el('sim-pct-e').textContent          = pctE.toFixed(2) + '%';
        el('sim-pct-c').textContent          = pctC.toFixed(2) + '%';
        el('total-abs').textContent          = fmt(addAbs);

        var diff   = finalE - finalC;
        var leader = diff > 0 ? 'De la Espriella' : 'Cepeda';
        el('diff-value').textContent = (diff > 0 ? '+' : '') + fmt(diff) + ' votos a favor de ' + leader;
        el('diff-value').style.color = diff > 0 ? '#60a5fa' : '#fb7185';

        var cardE  = el('card-espriella');
        var cardC  = el('card-cepeda');
        var badgeE = el('winner-badge-espriella');
        var badgeC = el('winner-badge-cepeda');

        if (pctE > pctC) {
            cardE.classList.add('winner-right');    cardC.classList.remove('winner-left');
            badgeE.classList.remove('hidden');      badgeC.classList.add('hidden');
        } else if (pctC > pctE) {
            cardC.classList.add('winner-left');     cardE.classList.remove('winner-right');
            badgeC.classList.remove('hidden');      badgeE.classList.add('hidden');
        } else {
            cardE.classList.remove('winner-right'); cardC.classList.remove('winner-left');
            badgeE.classList.add('hidden');         badgeC.classList.add('hidden');
        }
    }

    /* ── LISTENERS DEL PANEL DE ALIANZAS ──────────────────── */
    Object.keys(DEFAULTS).forEach(function (key) {
        var inputE = el('inp-e-' + key);
        var inputC = el('inp-c-' + key);

        function onInput() {
            var e = getVal('inp-e-' + key);
            var c = getVal('inp-c-' + key);
            // Si la suma supera 100, limitar el otro campo
            if (e + c > 100) {
                // si el que se acaba de editar es Espriella, ajustar Cepeda
                if (document.activeElement === inputE) {
                    c = 100 - e;
                    inputC.value = c;
                } else {
                    e = 100 - c;
                    inputE.value = e;
                }
            }
            updateSimulation();
        }

        inputE.addEventListener('input', onInput);
        inputC.addEventListener('input', onInput);
    });

    /* ── BOTÓN RESET ──────────────────────────────────────── */
    el('reset-btn').addEventListener('click', function () {
        Object.keys(DEFAULTS).forEach(function (key) {
            el('inp-e-' + key).value = DEFAULTS[key].e;
            el('inp-c-' + key).value = DEFAULTS[key].c;
        });
        updateSimulation();
    });

    /* ── REGISTRO DE SIMPATIZANTES ────────────────────────── */
    var defaultSupporters = {
        e: ['Carlos Mario', 'María Camila', 'Alejandro G.', 'Piedad T.', 'Fernando L.'],
        c: ['Gustavo A.', 'Francia E.', 'Liliana M.', 'Jorge Iván', 'Sandra B.']
    };

    var supporters;
    try {
        supporters = JSON.parse(localStorage.getItem('laguaca_supporters')) || defaultSupporters;
    } catch (err) {
        supporters = defaultSupporters;
    }

    function saveSupporters() {
        try { localStorage.setItem('laguaca_supporters', JSON.stringify(supporters)); } catch (e) {}
    }

    function renderSupporters() {
        var listE  = el('list-e');
        var listC  = el('list-c');
        var countE = el('count-e');
        var countC = el('count-c');
        if (!listE || !listC) return;

        listE.innerHTML = '';
        listC.innerHTML = '';

        supporters.e.forEach(function (name) {
            var span = document.createElement('span');
            span.className = 'name-badge';
            span.textContent = name;
            listE.appendChild(span);
        });

        supporters.c.forEach(function (name) {
            var span = document.createElement('span');
            span.className = 'name-badge';
            span.textContent = name;
            listC.appendChild(span);
        });

        if (countE) countE.textContent = supporters.e.length;
        if (countC) countC.textContent = supporters.c.length;
    }

    var addBtn = el('add-supporter-btn');
    if (addBtn) {
        addBtn.addEventListener('click', function () {
            var nameInput = el('supporter-name');
            var name = nameInput.value.trim();
            var choice = el('supporter-choice').value;
            if (!name) { alert('Por favor escribe tu nombre.'); return; }
            if (choice === 'e') {
                if (supporters.e.indexOf(name) === -1) supporters.e.push(name);
            } else {
                if (supporters.c.indexOf(name) === -1) supporters.c.push(name);
            }
            try { localStorage.setItem('laguaca_last_registered_name', name); } catch(err) {}
            saveSupporters();
            renderSupporters();
            nameInput.value = '';
        });

        // También registrar con Enter
        el('supporter-name').addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') addBtn.click();
        });
    }

    renderSupporters();

    /* ── GENERACIÓN DE PDF DINÁMICO ────────────────────────── */
    function generarPDF() {
        // Obtener jsPDF del namespace correcto
        var JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        if (!JsPDF) {
            alert('La librería PDF no se pudo cargar. Verifica tu conexión a internet.');
            return;
        }

        var doc = new JsPDF('p', 'mm', 'a4');

        // Leer valores del simulador
        var txtE   = el('total-espriella').textContent.replace(/\./g, '').replace(/,/g, '');
        var txtC   = el('total-cepeda').textContent.replace(/\./g, '').replace(/,/g, '');
        var finalE = parseFloat(txtE) || 0;
        var finalC = parseFloat(txtC) || 0;
        var pctE   = parseFloat(el('pct-espriella').textContent) || 0;
        var pctC   = parseFloat(el('pct-cepeda').textContent)    || 0;
        var totAbs = parseFloat(el('total-abs').textContent.replace(/\./g,'').replace(/,/g,'')) || 0;
        var diff   = finalE - finalC;

        // Generar un ID de simulación único y determinista basado en los valores
        var hashSeed = 0;
        Object.keys(DEFAULTS).forEach(function(k) {
            var gr = readGroup(k);
            hashSeed += (gr.e * 3) + (gr.c * 7) + (gr.abs * 11);
        });
        var hashVal = Math.abs(hashSeed * 13 + Math.round(finalE / 100)) % 65536;
        var simId = 'LG-2026-' + hashVal.toString(16).toUpperCase().padStart(4, '0');

        // Fecha y hora local formateada
        var fe = new Date().toLocaleString('es-CO');

        // Branding condicional
        var brandColor, brandText, brandName, brandBg;
        if (finalC > finalE) {
            brandColor = [190, 18, 60];  brandText = 'PACTO HISTÓRICO';
            brandName  = 'Iván Cepeda Castro'; brandBg = [255, 241, 242];
        } else if (Math.abs(diff) < 50000) {
            brandColor = [180, 130, 0];  brandText = 'EMPATE TÉCNICO';
            brandName  = 'Empate Técnico Proyectado'; brandBg = [254, 252, 220];
        } else {
            brandColor = [0, 48, 135];   brandText = 'DEFENSORES DE LA PATRIA';
            brandName  = 'Abelardo de la Espriella'; brandBg = [240, 246, 255];
        }

        // --- PÁGINA 1: PORTADA Y RESUMEN ---
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(brandColor[0], brandColor[1], brandColor[2]);
        doc.text('INFORME ELECTORAL PERSONALIZADO', 15, 20);

        doc.setFont('times', 'bold');
        doc.setFontSize(26);
        doc.setTextColor(15, 23, 42);
        doc.text('LA GUACA', 15, 30);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 110, 130);
        doc.text('Simulación de Segunda Vuelta Presidencial Colombia 2026', 15, 36);

        doc.setDrawColor(200, 210, 220);
        doc.setLineWidth(0.4);
        doc.line(15, 40, 195, 40);

        // Caja de Metadatos
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.rect(15, 45, 180, 24, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(70, 80, 100);
        doc.text('DATOS DE LA SIMULACIÓN:', 20, 51);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('Código de Reporte: ' + simId, 20, 57);
        doc.text('Fecha / Hora: ' + fe, 20, 63);

        var nameInputVal = el('supporter-name').value.trim();
        var lastRegistered = '';
        try { lastRegistered = localStorage.getItem('laguaca_last_registered_name') || ''; } catch(err) {}
        var userName = lastRegistered || nameInputVal || 'Usuario La Guaca';
        doc.text('Simulado por: ' + userName, 110, 57);
        doc.text('Modelo de Transferencias: AtlasIntel Colombia', 110, 63);

        // Tarjeta del Ganador
        doc.setFillColor(brandBg[0], brandBg[1], brandBg[2]);
        doc.setDrawColor(brandColor[0], brandColor[1], brandColor[2]);
        doc.setLineWidth(0.6);
        doc.rect(15, 76, 180, 36, 'FD');

        doc.setFillColor(brandColor[0], brandColor[1], brandColor[2]);
        doc.rect(15, 76, 180, 8, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text('GANADOR ESTIMADO BAJO ESTA SIMULACIÓN', 20, 81.5);

        doc.setFont('times', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(15, 23, 42);
        doc.text(brandName, 22, 92);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(brandColor[0], brandColor[1], brandColor[2]);
        doc.text(brandText, 22, 98);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(50, 60, 80);
        var diffText = 'Diferencia proyectada: ' + fmt(Math.abs(diff)) + ' votos a favor de ' + (diff > 0 ? 'De la Espriella' : 'Cepeda');
        if (Math.abs(diff) < 50000) {
            diffText = 'Diferencia proyectada: ' + fmt(Math.abs(diff)) + ' votos (Margen estrecho de Empate Técnico)';
        }
        doc.text(diffText, 22, 105);

        // Tabla 1: Resumen de Totales
        doc.setFont('times', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        doc.text('1. Proyección General del Escrutinio', 15, 122);

        var cols = [65, 30, 30, 35, 20];
        var headers = ['Candidato', 'Votos 1ª Vuelta', 'Votos Transf.', 'Total Proyectado', 'Porcentaje'];
        var rows = [
            ['Abelardo de la Espriella', '10.361.499', '+' + fmt(finalE - 10361499), fmt(finalE), pctE.toFixed(2) + '%'],
            ['Iván Cepeda Castro', '9.688.361', '+' + fmt(finalC - 9688361), fmt(finalC), pctC.toFixed(2) + '%'],
            ['Abstención Proyectada', '-', '+' + fmt(totAbs), fmt(totAbs), '-']
        ];

        var tableX = 15, tableY = 127;
        doc.setFillColor(brandColor[0], brandColor[1], brandColor[2]);
        doc.rect(tableX, tableY, 180, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        var cx = tableX + 2;
        headers.forEach(function(h, i) { doc.text(h, cx, tableY + 4.8); cx += cols[i]; });

        rows.forEach(function(row, ri) {
            tableY += 7;
            doc.setFillColor(ri % 2 === 0 ? 248 : 255, ri % 2 === 0 ? 250 : 255, ri % 2 === 0 ? 252 : 255);
            doc.rect(tableX, tableY, 180, 7, 'F');
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.2);
            doc.rect(tableX, tableY, 180, 7, 'S');
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(30, 40, 60);
            cx = tableX + 2;
            row.forEach(function(cell, i) { doc.text(String(cell), cx, tableY + 4.8); cx += cols[i]; });
        });

        // Barra de Distribución Visual
        tableY += 12;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(80, 90, 110);
        doc.text('Distribución de Votos Válidos Proyectada:', 15, tableY);

        tableY += 3.5;
        doc.setFillColor(226, 232, 240);
        doc.rect(15, tableY, 180, 8, 'F');

        var wE = 180 * (pctE / 100);
        var wC = 180 * (pctC / 100);
        doc.setFillColor(0, 48, 137);
        doc.rect(15, tableY, wE, 8, 'F');
        doc.setFillColor(190, 18, 60);
        doc.rect(15 + wE, tableY, wC, 8, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        if (pctE > 15) doc.text('Espriella: ' + pctE.toFixed(1) + '%', 18, tableY + 5.5);
        if (pctC > 15) doc.text('Cepeda: ' + pctC.toFixed(1) + '%', 190, tableY + 5.5, {align: 'right'});

        // Resumen Ejecutivo
        tableY += 14;
        doc.setFont('times', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text('Resumen Ejecutivo del Escenario:', 15, tableY);

        tableY += 4.5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(70, 80, 95);

        var winnerNameStr = (pctE > pctC) ? 'Abelardo de la Espriella' : 'Iván Cepeda';
        var loserNameStr = (pctE > pctC) ? 'Iván Cepeda' : 'Abelardo de la Espriella';
        var wPct = (pctE > pctC) ? pctE : pctC;
        var lPct = (pctE > pctC) ? pctC : pctE;

        var summaryTxt = 'En este escenario electoral configurado por el usuario, el candidato ' + winnerNameStr +
            ' obtendría la presidencia en segunda vuelta con el ' + wPct.toFixed(2) + '% de los votos válidos (' +
            fmt((pctE > pctC) ? finalE : finalC) + ' votos), superando a ' + loserNameStr + ' quien acumula el ' +
            lPct.toFixed(2) + '% (' + fmt((pctE > pctC) ? finalC : finalE) + ' votos). ' +
            'La simulación proyecta un volumen de abstención y voto nulo adicional en segunda vuelta de ' +
            fmt(totAbs) + ' votos provenientes de las alianzas no concretadas, reflejando el comportamiento volátil ' +
            'de los bolsones de voto independiente y en blanco.';

        var splitSummary = doc.splitTextToSize(summaryTxt, 180);
        doc.text(splitSummary, 15, tableY);


        // --- PÁGINA 2: MATRIZ Y ANÁLISIS DE IMPACTO ---
        doc.addPage();

        var ATLAS_INTEL = {
            paloma:  { e: 76.4, c:  4.4, abs: 19.2 },
            fajardo: { e: 31.0, c: 34.0, abs: 35.0 },
            claudia: { e: 15.0, c: 55.0, abs: 30.0 },
            botero:  { e: 40.0, c: 30.0, abs: 30.0 },
            otros:   { e: 35.0, c: 25.0, abs: 40.0 },
            blanco:  { e: 10.0, c: 10.0, abs: 80.0 }
        };

        var groupsData = [
            { key: 'paloma',  name: 'Paloma Valencia (Centro Democrático)' },
            { key: 'fajardo', name: 'Sergio Fajardo (Dignidad & Compromiso)' },
            { key: 'claudia', name: 'Claudia López (Alianza Verde)' },
            { key: 'botero',  name: 'Santiago Botero (Independiente)' },
            { key: 'otros',   name: 'Otros candidatos minoritarios' },
            { key: 'blanco',  name: 'Voto en Blanco / Nulos' }
        ];

        doc.setFont('times', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        doc.text('2. Matriz de Alianzas y Transferencia de Votos (Comparativo)', 15, 20);

        var cols2 = [55, 25, 34, 34, 32];
        var hdrs2 = ['Candidato 1ª V.', 'Votos Disputa', '-> Espriella (Usuario vs Base)', '-> Cepeda (Usuario vs Base)', '-> Abstención (Usuario vs Base)'];
        var detailRows = [];
        var totV = 0, totTE = 0, totTC = 0, totTA = 0;

        groupsData.forEach(function(g) {
            var gr = readGroup(g.key);
            var ve = Math.round(gr.votes * gr.e   / 100);
            var vc = Math.round(gr.votes * gr.c   / 100);
            var va = Math.round(gr.votes * gr.abs / 100);
            totV += gr.votes; totTE += ve; totTC += vc; totTA += va;
            var base = ATLAS_INTEL[g.key];
            detailRows.push([
                g.name,
                fmt(gr.votes),
                gr.e + '% (' + base.e + '%)',
                gr.c + '% (' + base.c + '%)',
                gr.abs + '% (' + base.abs + '%)'
            ]);
        });
        detailRows.push(['TOTAL EN DISPUTA', fmt(totV), fmt(totTE) + ' v.', fmt(totTC) + ' v.', fmt(totTA) + ' v.']);

        var tY2 = 25;
        doc.setFillColor(15, 23, 42);
        doc.rect(15, tY2, 180, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.8);
        doc.setTextColor(255, 255, 255);
        var cx = 17;
        hdrs2.forEach(function(h, i) { doc.text(h, cx, tY2 + 5.2); cx += cols2[i]; });

        detailRows.forEach(function(row, ri) {
            tY2 += 7.5;
            var isLast = ri === detailRows.length - 1;
            doc.setFillColor(isLast ? 241 : ri % 2 === 0 ? 248 : 255,
                             isLast ? 245 : ri % 2 === 0 ? 250 : 255,
                             isLast ? 249 : ri % 2 === 0 ? 252 : 255);
            doc.rect(15, tY2, 180, 7.5, 'F');
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.25);
            doc.rect(15, tY2, 180, 7.5, 'S');
            doc.setFont('helvetica', isLast ? 'bold' : 'normal');
            doc.setFontSize(6.8);
            doc.setTextColor(30, 40, 60);
            cx = 17;
            row.forEach(function(cell, i) { doc.text(String(cell), cx, tY2 + 4.8); cx += cols2[i]; });
        });

        // Análisis de Impacto y Sensibilidad
        tY2 += 15;
        doc.setFont('times', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        doc.text('Análisis de Impacto y Sensibilidad Electoral', 15, tY2);

        tY2 += 5;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.rect(15, tY2, 180, 82, 'FD');

        var pctDisputaE = (totTE / totV) * 100;
        var pctDisputaC = (totTC / totV) * 100;
        var pctDisputaA = (totTA / totV) * 100;

        var winSide = (pctE > pctC) ? 'e' : 'c';
        var maxWinVal = -1;
        var maxWinCandName = '';
        groupsData.forEach(function(g) {
            var gr = readGroup(g.key);
            var votesToWinner = gr.votes * (winSide === 'e' ? gr.e : gr.c) / 100;
            if (votesToWinner > maxWinVal) {
                maxWinVal = votesToWinner;
                maxWinCandName = g.name.split(' (')[0];
            }
        });

        var grFajardo = readGroup('fajardo');
        var fajardoVotes = grFajardo.votes;
        var fajardoUserE = Math.round(fajardoVotes * grFajardo.e / 100);
        var fajardoUserC = Math.round(fajardoVotes * grFajardo.c / 100);
        var fajardoE50 = Math.round(fajardoVotes * 0.5);
        var fajardoC50 = Math.round(fajardoVotes * 0.5);
        var altE = finalE - fajardoUserE + fajardoE50;
        var altC = finalC - fajardoUserC + fajardoC50;
        var altWinner = (altE > altC) ? 'Abelardo de la Espriella' : 'Iván Cepeda';
        var altDiff = Math.abs(altE - altC);
        var altPctE = (altE / (altE + altC)) * 100;
        var altPctC = (altC / (altE + altC)) * 100;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text('Distribución de la Bolsa de Votos en Disputa:', 20, tY2 + 8);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(70, 80, 95);
        doc.text('• De la Espriella captura: ' + fmt(totTE) + ' votos (' + pctDisputaE.toFixed(1) + '% de la bolsa de disputa)', 22, tY2 + 14);
        doc.text('• Iván Cepeda captura: ' + fmt(totTC) + ' votos (' + pctDisputaC.toFixed(1) + '% de la bolsa de disputa)', 22, tY2 + 19);
        doc.text('• La abstención absorbe: ' + fmt(totTA) + ' votos (' + pctDisputaA.toFixed(1) + '% de la bolsa de disputa)', 22, tY2 + 24);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text('Transferencia más Influyente para el Ganador:', 20, tY2 + 33);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(70, 80, 95);
        var winnerNameShort = (winSide === 'e') ? 'De la Espriella' : 'Iván Cepeda';
        doc.text('• El caudal de ' + maxWinCandName + ' representó el principal motor en la proyección de ' + winnerNameShort + ',', 22, tY2 + 39);
        doc.text('  aportando un total de ' + fmt(Math.round(maxWinVal)) + ' votos directos a su proyección final.', 22, tY2 + 43);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text('Análisis de Sensibilidad: Escenario Fajardo Neutral (50% / 50%):', 20, tY2 + 52);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(70, 80, 95);
        var sensText1 = 'Si los 1.009.073 votos de Sergio Fajardo (voto moderado/centro) se hubieran dividido de forma';
        var sensText2 = 'equitativa (50% para Espriella y 50% para Cepeda, con 0% de abstención), el resultado proyectado sería:';
        var sensText3 = '→ ' + altWinner + ' ganaría la presidencia con una diferencia de ' + fmt(altDiff) + ' votos.';
        var sensText4 = '  Proyección: De la Espriella: ' + altPctE.toFixed(2) + '% (' + fmt(altE) + ' v.) | Cepeda: ' + altPctC.toFixed(2) + '% (' + fmt(altC) + ' v.)';
        doc.text(sensText1, 22, tY2 + 58);
        doc.text(sensText2, 22, tY2 + 63);
        doc.setTextColor(brandColor[0], brandColor[1], brandColor[2]);
        doc.setFont('helvetica', 'bold');
        doc.text(sensText3, 22, tY2 + 69);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(70, 80, 95);
        doc.text(sensText4, 22, tY2 + 74);


        // --- PÁGINA 3: GEOGRAFÍA Y COMUNIDAD ---
        doc.addPage();

        doc.setFont('times', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        doc.text('3. Proyección Geográfica y Respaldos Ciudadanos', 15, 20);

        var geoData = [
            ['Bogotá D.C.',          '3.100.000', '38% (1.178.000)', '52% (1.612.000)', 'Iván Cepeda (+14%)', [190, 18, 60]],
            ['Región Andina',        '9.200.000', '48% (4.416.000)', '42% (3.864.000)', 'De la Espriella (+6%)', [0, 48, 137]],
            ['Región Caribe',        '4.800.000', '58% (2.784.000)', '32% (1.536.000)', 'De la Espriella (+26%)', [0, 48, 137]],
            ['Región Pacífica',      '2.100.000', '35% (735.000)',   '55% (1.155.000)', 'Iván Cepeda (+20%)', [190, 18, 60]],
            ['Amazonía & Orinoquia', '800.000',   '45% (360.000)',   '38% (304.000)',   'De la Espriella (+7%)', [0, 48, 137]],
            ['Colombianos Exterior', '96.000',    '30% (28.800)',    '55% (52.800)',    'Iván Cepeda (+25%)', [190, 18, 60]]
        ];

        var gCols = [45, 25, 40, 40, 30];
        var gHdrs = ['Región', 'Votos Est.', 'Espriella (Est.)', 'Cepeda (Est.)', 'Prevalencia'];

        var tY3 = 25;
        doc.setFillColor(15, 23, 42);
        doc.rect(15, tY3, 180, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        cx = 17;
        gHdrs.forEach(function(h, i) { doc.text(h, cx, tY3 + 5.2); cx += gCols[i]; });

        geoData.forEach(function(row, ri) {
            tY3 += 7.5;
            doc.setFillColor(ri % 2 === 0 ? 248 : 255, ri % 2 === 0 ? 250 : 255, ri % 2 === 0 ? 252 : 255);
            doc.rect(15, tY3, 180, 7.5, 'F');
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.2);
            doc.rect(15, tY3, 180, 7.5, 'S');
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(30, 40, 60);
            cx = 17;
            for(var colIdx=0; colIdx<4; colIdx++){
                doc.text(String(row[colIdx]), cx, tY3 + 4.8);
                cx += gCols[colIdx];
            }
            var highlightColor = row[5];
            doc.setTextColor(highlightColor[0], highlightColor[1], highlightColor[2]);
            doc.setFont('helvetica', 'bold');
            doc.text(String(row[4]), cx, tY3 + 4.8);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(30, 40, 60);
        });

        // Comunidad La Guaca
        tY3 += 15;
        doc.setFont('times', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        doc.text('Comunidad La Guaca: Simpatizantes Registrados', 15, tY3);

        tY3 += 5;
        var boxW = 87;
        var boxH = 40;
        // Caja Izquierda
        doc.setFillColor(240, 246, 255);
        doc.setDrawColor(59, 130, 246);
        doc.setLineWidth(0.3);
        doc.rect(15, tY3, boxW, boxH, 'FD');
        doc.setFillColor(37, 99, 235);
        doc.rect(15, tY3, boxW, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text('RESPALDOS A ESPRIELLA (' + supporters.e.length + ')', 18, tY3 + 4.8);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);
        var namesE = supporters.e.join(', ') || 'Sin simpatizantes registrados.';
        var wrapE = doc.splitTextToSize(namesE, boxW - 6);
        doc.text(wrapE, 18, tY3 + 12);

        // Caja Derecha
        doc.setFillColor(255, 241, 242);
        doc.setDrawColor(244, 63, 94);
        doc.rect(108, tY3, boxW, boxH, 'FD');
        doc.setFillColor(225, 29, 72);
        doc.rect(108, tY3, boxW, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text('RESPALDOS A IVÁN CEPEDA (' + supporters.c.length + ')', 111, tY3 + 4.8);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);
        var namesC = supporters.c.join(', ') || 'Sin simpatizantes registrados.';
        var wrapC = doc.splitTextToSize(namesC, boxW - 6);
        doc.text(wrapC, 111, tY3 + 12);

        // Nota Metodológica
        tY3 += boxH + 8;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.3);
        doc.rect(15, tY3, 180, 24, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        doc.text('NOTA METODOLÓGICA Y DESCARGO DE RESPONSABILIDAD', 20, tY3 + 6);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 110, 130);
        var noteText = 'Este reporte es generado en el cliente mediante un modelo algorítmico electoral interactivo basado en las preferencias de alianzas definidas por el usuario. Los votos de primera vuelta corresponden a las cifras oficiales de la Registraduría Nacional del Estado Civil. Las proyecciones de prevalencia regional son estimaciones calculadas con propósitos analíticos y de simulación.';
        var wrapNote = doc.splitTextToSize(noteText, 170);
        doc.text(wrapNote, 20, tY3 + 11);

        // --- ENCABEZADOS Y PIES DE PÁGINA (APLICACIÓN EN TODAS LAS HOJAS) ---
        var totalPgs = doc.internal.getNumberOfPages();
        for (var p = 1; p <= totalPgs; p++) {
            doc.setPage(p);
            
            // Franja tricolor de Colombia
            doc.setFillColor(255, 205, 0);  doc.rect(0, 0, 210, 3, 'F');
            doc.setFillColor(0, 48, 137);   doc.rect(0, 3, 210, 1.5, 'F');
            doc.setFillColor(200, 16, 46);  doc.rect(0, 4.5, 210, 1.5, 'F');

            // Línea divisoria y pie de página
            doc.setDrawColor(200, 210, 220);
            doc.setLineWidth(0.2);
            doc.line(15, 282, 195, 282);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(120, 130, 150);
            doc.text('La Guaca - Simulador Electoral Colombia 2026 - simulacion.pdf', 15, 287);
            doc.text('Página ' + p + ' de ' + totalPgs, 195, 287, { align: 'right' });
        }

        var hoy = new Date().toISOString().slice(0, 10);
        doc.save('simulacion_laguaca_' + hoy + '.pdf');
    }

    /* ── CONECTAR BOTONES PDF ─────────────────────────────── */
    ['download-simulation-pdf', 'download-simulation-pdf-wide', 'link-pdf', 'link-footer-pdf'].forEach(function (id) {
        var btn = el(id);
        if (btn) {
            btn.addEventListener('click', function (ev) {
                ev.preventDefault();
                generarPDF();
            });
        }
    });

    /* ── INICIALIZACIÓN ───────────────────────────────────── */
    updateSimulation();
});
