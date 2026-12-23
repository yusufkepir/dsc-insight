# DSC-Insight 🔥❄️

An open-source, **zero-installation, 100% browser-based Differential Scanning Calorimetry (DSC)** thermogram analyzer, enthalpy integrator, crystallinity ($X_c$) calculator, and **first-time student interpretation assistant**.

Drop raw `.csv` / `.txt` exports from **TA Instruments (TRIOS)**, **NETZSCH (Proteus)**, **Mettler Toledo (STARe)**, or **PerkinElmer** directly into your browser — 100% client-side, zero uploads to any server.

---

## ✨ Key Features

- **Universal Smart DSC Parser:** Auto-detects delimiters (`,`, `;`, tab, spaces), European decimal commas (`12,34`), and instrument metadata headers.
- **Endo ↓ / Endo ↑ Convention Switch:** Instantly adapts peak detection and Y-axis direction labels to match your instrument (TA Instruments vs. NETZSCH/PerkinElmer).
- **Automatic Thermal Transition & Enthalpy Extraction (ISO 11357 / ASTM D3418):**
  - Glass Transition ($T_g$, step inflection)
  - Cold Crystallization ($T_{cc}$ and $\Delta H_{cc}$ in J/g)
  - Single or Multi-Phase Melting Peaks ($T_{m1}$, $T_{m2}$ for polymer blends such as PP/PA6)
  - Linear baseline-integrated Melting Enthalpy ($\Delta H_m$, J/g) with shaded area visualization
  - **Percent Crystallinity ($X_c$)** with built-in 100% crystalline $\Delta H_m^\circ$ library (PP, PA6, PLA, PE, PET, PEEK, PBT) and composite polymer weight-fraction ($w_p$) correction:
    $$X_c(\%) = \frac{\Delta H_m - |\Delta H_{cc}|}{w_p \cdot \Delta H_m^\circ} \times 100$$
- **First-Time Student Interpretation Assistant:** Explains Endo/Exo direction, dual melting peaks in blends, cold crystallization, 1st vs. 2nd heating history, and generates a **ready-to-copy lab report / paper paragraph** in **English or Turkish (`TR / EN`)**.
- **Publication Export:** Toggle **Paper White PNG** mode for journal-ready figures + **Summary CSV** export.

---

## 🚀 Quick Start

Open `index.html` directly in Chrome, Edge, or Firefox (works 100% offline), or host via **GitHub Pages** (`Settings → Pages → main / root`). Built-in demos include a **PP/PA6 Blend** (dual melting peaks) and **Quenched PLA** ($T_g + T_{cc} + T_m$).

---

## 📄 License & Citation

Released under the [MIT License](LICENSE). Please cite via [`CITATION.cff`](CITATION.cff) if used in teaching, theses, or publications.
