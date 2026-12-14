/**
 * GNIHM PRO — Landing Page View Controller (js/views/landing.js)
 * Preset A : "Tech Organique" (Boutique Clinique)
 * Architecture : Navbar Flottante -> Hero 100dvh -> 3 Artefacts Interactifs ->
 * Philosophie Manifeste -> Protocole Empilé Sticky -> Offres/Commencer -> Footer
 */

import { db } from '../db.js';
import { EPSEngine } from '../engine.js';

export function renderLanding(container) {
  const eleves = db.getEleves();
  const evaluations = db.getEvaluations();
  const totalEleves = eleves.length;
  const totalEvals = evaluations.length;

  let averageGrade = "14,2 / 20";
  if (totalEvals > 0) {
    const valid = evaluations.filter(ev => ev.note !== null && !isNaN(ev.note));
    if (valid.length > 0) {
      const avg = valid.reduce((acc, ev) => acc + ev.note, 0) / valid.length;
      averageGrade = `${avg.toFixed(1).replace('.', ',')} / 20`;
    }
  }

  container.innerHTML = `
    <div class="landing-view">
      <!-- Texture Visuelle : Overlay de bruit global SVG feTurbulence (0.05) -->
      <svg class="to-noise-overlay" aria-hidden="true">
        <filter id="gnihm-noise-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#gnihm-noise-filter)" />
      </svg>

      <!-- A. NAVBAR — "L'Île Flottante" -->
      <div class="to-navbar-wrap">
        <nav class="to-navbar" id="to-navbar" aria-label="Navigation GNIHM PRO">
          <a href="#hero" class="to-brand">
            <span class="to-brand-dot"></span>
            <span>GNIHM PRO</span>
          </a>

          <ul class="to-nav-links">
            <li><a href="#features">Fonctionnalités</a></li>
            <li><a href="#philosophy">Philosophie</a></li>
            <li><a href="#protocol">Protocole</a></li>
            <li><a href="#pricing">Commencer</a></li>
          </ul>

          <div class="to-nav-actions">
            <a href="#login" class="to-btn to-btn-accent to-nav-cta">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content">Accéder à l'espace <i class="fas fa-arrow-right"></i></span>
            </a>
          </div>
        </nav>
      </div>

      <!-- B. SECTION HERO — "Le Plan d'Ouverture" -->
      <section class="to-hero" id="hero">
        <img
          src="assets/images/prof-terrain.jpg"
          alt="Professeur d'EPS sur le terrain avec chronomètre et sifflet"
          class="to-hero-bg"
        />
        <div class="to-hero-overlay"></div>

        <div class="to-hero-content">
          <div class="to-hero-eyebrow to-hero-stagger">
            <span class="to-hero-eyebrow-line"></span>
            <span>Instrument Digital EPS · Barèmes Officiels</span>
          </div>

          <h1 class="to-hero-title">
            <span class="to-hero-title-sans to-hero-stagger">L'évaluation EPS est la</span>
            <span class="to-hero-title-serif to-hero-stagger"><em>Précision.</em></span>
          </h1>

          <p class="to-hero-desc to-hero-stagger">
            <strong>GNIHM PRO</strong> transforme votre téléphone en outil de notation officiel sur le terrain : barèmes automatiques, chronométrage mobile, importation par photo de liste et bilan de classe instantané.
          </p>

          <div class="to-hero-ctas to-hero-stagger">
            <a href="#notation" class="to-btn to-btn-accent">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content"><i class="fas fa-stopwatch"></i> Démarrer une notation</span>
            </a>
            <a href="#register" class="to-btn to-btn-ghost">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content"><i class="fas fa-user-plus"></i> Créer un compte enseignant</span>
            </a>
          </div>
        </div>
      </section>

      <!-- C. FONCTIONNALITÉS — "Artefacts Fonctionnels Interactifs" -->
      <section class="to-section" id="features">
        <span class="to-section-label">01 · Artefacts Fonctionnels</span>
        <h2 class="to-section-heading">Trois instruments conçus pour <em>le terrain.</em></h2>

        <div class="to-artifacts-grid">
          <!-- Carte 1 : Mélangeur Diagnostique -->
          <article class="to-artifact-card to-reveal-card">
            <div>
              <div class="to-artifact-header">
                <span class="to-artifact-tag">Barèmes Officiels</span>
                <span style="font-family:var(--to-font-mono); font-size:0.75rem; color:var(--to-text-muted);">6e → Terminale</span>
              </div>
              <h3 class="to-artifact-title">Mélangeur Diagnostique</h3>
              <p class="to-artifact-desc">
                Sélection automatique du barème ministériel et du poids de l'engin selon la classe, le genre et la discipline.
              </p>
            </div>

            <div class="to-shuffler-stack" id="to-shuffler-stack">
              <div class="to-shuffler-item" data-pos="0">
                <div>
                  <div class="to-shuffler-label">Lancer de poids · 3e Garçon</div>
                  <div class="to-shuffler-sub">Engin auto : 4 kg · 10,50 m</div>
                </div>
                <span class="to-shuffler-score">15,0 / 20</span>
              </div>
              <div class="to-shuffler-item" data-pos="1">
                <div>
                  <div class="to-shuffler-label">Course 1000m · 3e Garçon</div>
                  <div class="to-shuffler-sub">Chrono : 3'09'' · Barème officiel</div>
                </div>
                <span class="to-shuffler-score">17,0 / 20</span>
              </div>
              <div class="to-shuffler-item" data-pos="2">
                <div>
                  <div class="to-shuffler-label">Saut en longueur · 6e Fille</div>
                  <div class="to-shuffler-sub">Mesure : 3,45 m · Interpolation</div>
                </div>
                <span class="to-shuffler-score">16,5 / 20</span>
              </div>
            </div>
          </article>

          <!-- Carte 2 (Mise en avant Primaire) : Machine à Écrire Télémétrie -->
          <article class="to-artifact-card is-featured to-reveal-card">
            <div>
              <div class="to-artifact-header">
                <span class="to-artifact-tag">Chrono & Calcul</span>
                <span class="to-live-pill"><span class="to-pulse-dot"></span> Flux en Direct</span>
              </div>
              <h3 class="to-artifact-title">Télémétrie Terrain</h3>
              <p class="to-artifact-desc">
                Saisie fluide sur iPhone et Android (<code>1:25,48</code>, <code>45,32</code>, <code>11,70 m</code>) avec conversion immédiate en note exacte sur 20.
              </p>
            </div>

            <div class="to-telemetry-screen" id="to-telemetry-screen">
              <div>
                <span style="color:var(--to-accent);">></span>
                <span id="to-typewriter-text"></span><span class="to-cursor-blink"></span>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:0.74rem; color:rgba(242,240,233,0.65); border-top:1px solid rgba(255,255,255,0.1); padding-top:10px;">
                <span>ÉLÈVES : ${totalEleves}</span>
                <span>MOYENNE : ${averageGrade}</span>
              </div>
            </div>

            <a href="#notation" class="to-btn to-btn-accent" style="width:100%;">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content"><i class="fas fa-bolt"></i> Ouvrir la Notation Rapide</span>
            </a>
          </article>

          <!-- Carte 3 : Planificateur Protocole Curseur -->
          <article class="to-artifact-card to-reveal-card">
            <div>
              <div class="to-artifact-header">
                <span class="to-artifact-tag">Import Photo & Classes</span>
                <span style="font-family:var(--to-font-mono); font-size:0.75rem; color:var(--to-text-muted);">CSV · Excel · Photo</span>
              </div>
              <h3 class="to-artifact-title">Planificateur de Séance</h3>
              <p class="to-artifact-desc">
                Importez une liste papier par photo, vérifiez les élèves et planifiez vos évaluations hebdomadaires en un geste.
              </p>
            </div>

            <div class="to-scheduler-box" id="to-scheduler-box">
              <!-- Curseur SVG animé -->
              <svg class="to-svg-cursor" id="to-svg-cursor" viewBox="0 0 24 24" fill="none">
                <path d="M5 3L19 12L12 14L9 21L5 3Z" fill="#CC5833" stroke="#1A1A1A" stroke-width="1.6" stroke-linejoin="round" />
              </svg>

              <div class="to-week-grid">
                <div class="to-day-cell" data-day="0">L</div>
                <div class="to-day-cell" data-day="1">M</div>
                <div class="to-day-cell" data-day="2">M</div>
                <div class="to-day-cell" data-day="3">J</div>
                <div class="to-day-cell" data-day="4">V</div>
                <div class="to-day-cell" data-day="5">S</div>
                <div class="to-day-cell" data-day="6">D</div>
              </div>

              <div class="to-scheduler-footer">
                <span style="font-family:var(--to-font-mono); font-size:0.74rem; color:var(--to-text-muted);" id="to-scheduler-status">3e A · Lancer de poids</span>
                <span class="to-scheduler-save" id="to-scheduler-save">Sauvegarder</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- D. PHILOSOPHIE — "Le Manifeste" -->
      <section class="to-philosophy" id="philosophy">
        <img
          src="assets/images/notation-cahier.jpg"
          alt="Professeur d'EPS notant les performances sur cahier sur le terrain"
          class="to-philosophy-bg"
          id="to-philosophy-bg"
        />
        <div class="to-philosophy-inner">
          <span class="to-section-label">02 · Le Manifeste</span>
          <p class="to-manifesto-common to-split-reveal">
            La plupart des professeurs se contentent de : feuilles froissées au bord du stade, calculs mentaux sous le soleil et ressaisies interminables le soir.
          </p>
          <p class="to-manifesto-diff to-split-reveal">
            Nous nous concentrons sur : <em>la justesse <span style="text-decoration:underline; text-decoration-color:rgba(204,88,51,0.4);">immédiate</span> sur le terrain.</em>
          </p>
        </div>
      </section>

      <!-- E. PROTOCOLE — "Archive Empilée Sticky" -->
      <section class="to-protocol-section" id="protocol">
        <span class="to-section-label">03 · Protocole d'Évaluation</span>
        <h2 class="to-section-heading">Trois étapes de la liste papier <em>au bilan.</em></h2>

        <div class="to-protocol-stack" id="to-protocol-stack">
          <!-- Étape 01 -->
          <div class="to-protocol-card">
            <div>
              <span class="to-protocol-step">ÉTAPE 01 / IMPORTATION</span>
              <h3 class="to-protocol-title">Photographiez votre liste de classe.</h3>
              <p class="to-protocol-desc">
                Importez vos effectifs depuis un fichier Excel/CSV ou directement en photographiant votre feuille d'appel sur le terrain. Vérifiez, corrigez et validez en un clic.
              </p>
              <a href="#classes" class="to-btn to-btn-primary">
                <span class="to-btn-bg"></span>
                <span class="to-btn-content">Gérer mes classes <i class="fas fa-arrow-right"></i></span>
              </a>
            </div>

            <div class="to-protocol-visual">
              <img src="assets/images/evaluation-eleve.jpg" alt="Évaluation d'un élève sur le terrain d'EPS" class="to-protocol-photo" />
              <div class="to-protocol-svg-overlay">
                <svg width="180" height="180" viewBox="0 0 180 180" fill="none">
                  <g class="to-spin-slow">
                    <circle cx="90" cy="90" r="72" stroke="#F2F0E9" stroke-width="1.5" stroke-dasharray="10 8" opacity="0.85" />
                    <circle cx="90" cy="90" r="52" stroke="#CC5833" stroke-width="2" stroke-dasharray="18 10" />
                    <circle cx="90" cy="90" r="30" stroke="#F2F0E9" stroke-width="1.2" opacity="0.7" />
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <!-- Étape 02 -->
          <div class="to-protocol-card">
            <div>
              <span class="to-protocol-step">ÉTAPE 02 / CHRONO & MESURE</span>
              <h3 class="to-protocol-title">Notez sans erreur, même hors ligne.</h3>
              <p class="to-protocol-desc">
                Sélectionnez la classe et l'activité : GNIHM PRO ajuste automatiquement le poids d'engin officiel et convertit vos chronos (<code>1:25,48</code>) ou distances (<code>11,70 m</code>) en note sur 20.
              </p>
              <a href="#notation" class="to-btn to-btn-accent">
                <span class="to-btn-bg"></span>
                <span class="to-btn-content">Tester le calculateur <i class="fas fa-stopwatch"></i></span>
              </a>
            </div>

            <div class="to-protocol-visual">
              <img src="assets/images/chrono-sifflet.jpg" alt="Chronomètre et sifflet de professeur d'EPS" class="to-protocol-photo" />
              <div class="to-protocol-svg-overlay">
                <svg width="220" height="140" viewBox="0 0 220 140" fill="none">
                  <g fill="rgba(242,240,233,0.45)">
                    <circle cx="30" cy="30" r="3" /><circle cx="70" cy="30" r="3" /><circle cx="110" cy="30" r="3" /><circle cx="150" cy="30" r="3" /><circle cx="190" cy="30" r="3" />
                    <circle cx="30" cy="70" r="3" /><circle cx="70" cy="70" r="3" /><circle cx="110" cy="70" r="3" /><circle cx="150" cy="70" r="3" /><circle cx="190" cy="70" r="3" />
                    <circle cx="30" cy="110" r="3" /><circle cx="70" cy="110" r="3" /><circle cx="110" cy="110" r="3" /><circle cx="150" cy="110" r="3" /><circle cx="190" cy="110" r="3" />
                  </g>
                  <line class="to-laser-beam" x1="16" y1="70" x2="204" y2="70" stroke="#CC5833" stroke-width="3" stroke-linecap="round" />
                </svg>
              </div>
            </div>
          </div>

          <!-- Étape 03 -->
          <div class="to-protocol-card">
            <div>
              <span class="to-protocol-step">ÉTAPE 03 / ANALYSE & BILAN</span>
              <h3 class="to-protocol-title">Visualisez les résultats de chaque classe.</h3>
              <p class="to-protocol-desc">
                Suivez la moyenne de la classe, les taux de réussite, les records par discipline et exportez vos relevés en CSV en un clic.
              </p>
              <a href="#dashboard" class="to-btn to-btn-primary">
                <span class="to-btn-bg"></span>
                <span class="to-btn-content">Voir le tableau de bord <i class="fas fa-chart-pie"></i></span>
              </a>
            </div>

            <div class="to-protocol-visual">
              <img src="assets/images/prof-terrain.jpg" alt="Professeur d'EPS sur la piste" class="to-protocol-photo" />
              <div class="to-protocol-svg-overlay">
                <svg width="240" height="120" viewBox="0 0 240 120" fill="none">
                  <path
                    class="to-ecg-path"
                    d="M10 70 L55 70 L72 25 L92 102 L112 42 L130 70 L170 70 L185 35 L200 85 L215 70 L232 70"
                    stroke="#CC5833"
                    stroke-width="3.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- F. COMMENCER / FORMULES -->
      <section class="to-section" id="pricing">
        <span class="to-section-label">04 · Accès Enseignant</span>
        <h2 class="to-section-heading">Prêt pour votre prochain <em>cours d'EPS.</em></h2>

        <div class="to-pricing-grid">
          <div class="to-pricing-card to-reveal-card">
            <div>
              <div class="to-pricing-name">Essentiel</div>
              <div class="to-pricing-price">Terrain</div>
              <p style="color:var(--to-text-muted); font-size:0.92rem; margin:0 0 18px;">Pour tester la notation rapide immédiatement sans inscription.</p>
              <ul class="to-pricing-list">
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Calculateur autonome officiel</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> 6e à Terminale (Garçons & Filles)</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Chronométrage mobile adapté</li>
              </ul>
            </div>
            <a href="#notation" class="to-btn to-btn-primary" style="width:100%;">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content">Notation rapide</span>
            </a>
          </div>

          <div class="to-pricing-card is-middle to-reveal-card">
            <div>
              <div class="to-pricing-name">Performance</div>
              <div class="to-pricing-price">Professeur</div>
              <p style="color:rgba(242,240,233,0.78); font-size:0.92rem; margin:0 0 18px;">Votre espace personnel sécurisé pour toutes vos classes.</p>
              <ul class="to-pricing-list">
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Classes & élèves synchronisés</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Importation par photo & Excel/CSV</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Barèmes personnalisés privés</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Historique & export CSV</li>
              </ul>
            </div>
            <a href="#register" class="to-btn to-btn-accent" style="width:100%;">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content">Créer mon espace <i class="fas fa-arrow-right"></i></span>
            </a>
          </div>

          <div class="to-pricing-card to-reveal-card">
            <div>
              <div class="to-pricing-name">Établissement</div>
              <div class="to-pricing-price">Équipe EPS</div>
              <p style="color:var(--to-text-muted); font-size:0.92rem; margin:0 0 18px;">Chaque enseignant dispose de son propre compte isolé.</p>
              <ul class="to-pricing-list">
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Barèmes ministériels protégés</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Comptes enseignants vérifiés (OTP)</li>
                <li><i class="fas fa-check" style="color:var(--to-accent);"></i> Compatible iPhone, Android & PC</li>
              </ul>
            </div>
            <a href="#login" class="to-btn to-btn-primary" style="width:100%;">
              <span class="to-btn-bg"></span>
              <span class="to-btn-content">Se connecter</span>
            </a>
          </div>
        </div>
      </section>

      <!-- G. PIED DE PAGE -->
      <footer class="to-footer">
        <div class="to-footer-grid">
          <div>
            <div class="to-brand" style="font-size:1.25rem; margin-bottom:14px;">
              <span class="to-brand-dot"></span>
              <span>GNIHM PRO</span>
            </div>
            <p style="color:rgba(242,240,233,0.72); font-size:0.92rem; line-height:1.6; max-width:300px; margin:0;">
              L'instrument digital des professeurs d'Éducation Physique et Sportive pour noter juste, vite et sans erreur.
            </p>
          </div>

          <div class="to-footer-col">
            <h4>Navigation</h4>
            <a href="#hero">Accueil</a>
            <a href="#features">Fonctionnalités</a>
            <a href="#philosophy">Philosophie</a>
            <a href="#protocol">Protocole</a>
          </div>

          <div class="to-footer-col">
            <h4>Application</h4>
            <a href="#notation">Notation Rapide</a>
            <a href="#classes">Mes Classes</a>
            <a href="#baremes">Barèmes Officiels</a>
            <a href="#dashboard">Tableau de bord</a>
          </div>

          <div class="to-footer-col">
            <h4>Espace Enseignant</h4>
            <a href="#login">Connexion</a>
            <a href="#register">Créer un compte</a>
            <a href="#historique">Historique</a>
          </div>
        </div>

        <div class="to-footer-bottom">
          <span>© 2026 GNIHM PRO — EPS Notation & Barèmes</span>
          <div class="to-status-badge">
            <span class="to-pulse-dot"></span>
            <span>Système Opérationnel · ${totalEvals} évaluations</span>
          </div>
        </div>
      </footer>
    </div>
  `;

  // --- Micro-interactions & Cycle de vie GSAP 3 ---
  setupLandingInteractions(container);
}

function setupLandingInteractions(container) {
  // 1. Navbar morphing via IntersectionObserver sur le Hero
  const navbar = container.querySelector('#to-navbar');
  const hero = container.querySelector('#hero');
  if (navbar && hero && typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          navbar.classList.toggle('is-scrolled', !entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(hero);
  }

  // 2. Carte 1 : Mélangeur Diagnostique (array.unshift(array.pop()) toutes les 3s)
  const shufflerStack = container.querySelector('#to-shuffler-stack');
  if (shufflerStack) {
    const items = Array.from(shufflerStack.querySelectorAll('.to-shuffler-item'));
    let order = [0, 1, 2];
    setInterval(() => {
      order.unshift(order.pop());
      items.forEach((el, idx) => {
        el.setAttribute('data-pos', String(order[idx]));
      });
    }, 3000);
  }

  // 3. Carte 2 : Machine à Écrire Télémétrie (calculs réels EPSEngine en direct)
  const twEl = container.querySelector('#to-typewriter-text');
  if (twEl) {
    const sample1 = EPSEngine.calculateGrade('Lancer de poids', 'Troisième', 'Garçon', '10,50', '4kg');
    const sample2 = EPSEngine.calculateGrade('Course 1000m', 'Troisième', 'Garçon', '3:09,00');
    const messages = [
      `POIDS 3e (G · 4kg) : 10,50 m → ${sample1.note ?? 15}/20 [VALIDÉ]`,
      `COURSE 1000m (G) : 3'09''00 → ${sample2.note ?? 17}/20 [BARÈME OFFICIEL]`,
      `IMPORT PHOTO OCR : 42 élèves détectés · 0 doublon`
    ];
    let msgIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const tick = () => {
      const current = messages[msgIdx];
      if (!deleting) {
        charIdx++;
        twEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 38);
      } else {
        charIdx--;
        twEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          msgIdx = (msgIdx + 1) % messages.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 18);
      }
    };
    tick();
  }

  // 4. Carte 3 : Planificateur Protocole Curseur
  const schedulerBox = container.querySelector('#to-scheduler-box');
  const cursorEl = container.querySelector('#to-svg-cursor');
  const saveBtn = container.querySelector('#to-scheduler-save');
  const statusEl = container.querySelector('#to-scheduler-status');
  if (schedulerBox && cursorEl) {
    const cells = Array.from(schedulerBox.querySelectorAll('.to-day-cell'));
    const labels = ['Lundi · 6e A', 'Mardi · 5e B', 'Mercredi · 4e C', 'Jeudi · 3e A', 'Vendredi · 2nde', 'Samedi · 1ère', 'Dimanche · Repos'];
    let dayIdx = 0;

    const runCursorCycle = () => {
      const targetCell = cells[dayIdx % cells.length];
      if (!targetCell) return;

      const boxRect = schedulerBox.getBoundingClientRect();
      const cellRect = targetCell.getBoundingClientRect();
      const targetX = cellRect.left - boxRect.left + cellRect.width / 2 - 6;
      const targetY = cellRect.top - boxRect.top + cellRect.height / 2 - 4;

      cursorEl.style.opacity = '1';
      cursorEl.style.transform = `translate(${targetX}px, ${targetY}px)`;

      setTimeout(() => {
        targetCell.classList.add('is-pressed');
        cells.forEach(c => c.classList.remove('is-active'));
        targetCell.classList.add('is-active');
        if (statusEl) statusEl.textContent = labels[dayIdx % labels.length];
      }, 600);

      setTimeout(() => {
        targetCell.classList.remove('is-pressed');
        if (saveBtn) {
          const saveRect = saveBtn.getBoundingClientRect();
          const sx = saveRect.left - boxRect.left + saveRect.width / 2 - 6;
          const sy = saveRect.top - boxRect.top + saveRect.height / 2 - 4;
          cursorEl.style.transform = `translate(${sx}px, ${sy}px)`;
        }
      }, 1100);

      setTimeout(() => {
        if (saveBtn) saveBtn.classList.add('is-pressed');
      }, 1650);

      setTimeout(() => {
        if (saveBtn) saveBtn.classList.remove('is-pressed');
        cursorEl.style.opacity = '0';
        dayIdx = (dayIdx + 1) % 5;
      }, 2100);
    };

    setTimeout(runCursorCycle, 900);
    setInterval(runCursorCycle, 3800);
  }

  // 5. GSAP 3 + ScrollTrigger Animations (avec gsap.context() pour cycle de vie propre)
  if (typeof window !== 'undefined' && window.gsap) {
    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    if (window._gnihmLandingGsapCtx) {
      window._gnihmLandingGsapCtx.revert();
    }

    window._gnihmLandingGsapCtx = gsap.context(() => {
      // Hero fade-up en décalage (stagger 0.08, power3.out)
      gsap.from('.to-hero-stagger', {
        y: 40,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power3.out'
      });

      // Apparition des cartes Artefacts et Offres (stagger 0.15)
      if (window.ScrollTrigger) {
        gsap.from('.to-reveal-card', {
          y: 36,
          opacity: 0,
          duration: 0.85,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#features',
            start: 'top 78%'
          }
        });

        // Parallaxe sur l'image du Manifeste Philosophie
        gsap.to('#to-philosophy-bg', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: '#philosophy',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });

        // Révélation texte Manifeste
        gsap.from('.to-split-reveal', {
          y: 30,
          opacity: 0,
          duration: 0.9,
          stagger: 0.18,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#philosophy',
            start: 'top 75%'
          }
        });

        // Protocole Archive Empilée Sticky (pin + scale(0.9) + blur(20px) + opacity 0.5)
        const protocolCards = gsap.utils.toArray('.to-protocol-card');
        protocolCards.forEach((card, i) => {
          if (i < protocolCards.length - 1) {
            gsap.to(card, {
              scale: 0.9,
              opacity: 0.5,
              filter: 'blur(14px)',
              ease: 'power2.inOut',
              scrollTrigger: {
                trigger: protocolCards[i + 1],
                start: 'top 72%',
                end: 'top 18%',
                scrub: true
              }
            });
          }
        });
      }
    }, container);
  }
}
