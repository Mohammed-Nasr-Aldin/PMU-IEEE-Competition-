<a id="top"></a>

<h1 align="center">Ultra-Low-Power PMU for a Biomedical Sensor Interface</h1>

<p align="center">
  <b>Team design project · SI Clash IEEE Design Competition, Season 2</b><br>
  A transistor-level Power Management Unit (PMU) for a battery-powered biomedical sensor interface (14-bit ADC and analog front end).
</p>

<p align="center">
  <img alt="Competition" src="https://img.shields.io/badge/Competition-SI%20Clash%20IEEE%20Season%202-2A55E5?style=flat-square">
  <img alt="Advisor" src="https://img.shields.io/badge/Advisor-Dr.%20Karim%20Rawy-2A55E5?style=flat-square">
  <img alt="Tools" src="https://img.shields.io/badge/Tools-Cadence%20Virtuoso-2A55E5?style=flat-square">
  <img alt="Status" src="https://img.shields.io/badge/Status-Completed-C8102E?style=flat-square">
</p>

<p align="center">
  <a href="https://mohammed-nasr-aldin.github.io/PMU-IEEE-Competition-/">
    <img alt="Interactive website" src="https://img.shields.io/badge/🌐%20Interactive%20Website-Open%20Live%20Demo-C8102E?style=for-the-badge">
  </a>
</p>

<p align="center">
  <img src="si-clash-logo-beige.png" alt="SI Clash logo" width="420">
</p>

---

## 📑 Table of contents

1. [📖 Overview](#overview)
2. [🌐 Interactive website](#website)
3. [🧩 System architecture](#architecture)
4. [🎯 Results](#results)
5. [🔬 Blocks](#blocks)
6. [👥 Team](#team)
7. [📄 Documents](#documents)
8. [🗂️ Repository structure](#structure)
9. [📬 Contact](#contact)

---

## <a id="overview"></a>📖 Overview

This project is our entry in **Season 2 of the SI Clash IEEE Design Competition**, advised by **Dr. Karim Rawy**. We designed an ultra-low-power PMU that powers a biomedical sensor interface from a battery. The work goes from the system requirements to transistor-level design, and ends with verification across process, voltage and temperature (PVT) corners in **Cadence Virtuoso**.

The PMU makes four things for the rest of the chip:

- a **100 nA bias current** (trimmed per process corner),
- a **1 V reference voltage**,
- a regulated **1.2 V supply** for the sensor,
- a **power-on reset** that keeps everything off until the battery is high enough.

Every block also has a design-for-test (DFT) path, so its signals can be sensed or forced from outside.

[⬆️ Back to top](#top)

---

## <a id="architecture"></a>🧩 System architecture

<p align="center">
  <img src="website/photos/system-arch-beige.png" alt="PMU system architecture" width="900">
</p>

[⬆️ Back to top](#top)

---

## <a id="results"></a>🎯 Results

All results are given as bounds, measured against the project specifications. Every requirement shown below is met.

<div align="center">

| Requirement | Specification | Result |
|---|---|---|
| Normal-operation current | Report only | **< 10 µA** |
| Maximum current | ≤ 19.44 µA | **< 19.44 µA** |
| Shut-down leakage | ≤ 1 nA | **< 0.5 pA** |
| PMU start-up time | ≤ 5 ms | **< 1 ms** |
| Supply voltage | 1.1 V to 1.3 V | **1.1 V to 1.3 V** |
| VREF accuracy | 1 V ± 0.5 % | **1 V ± 0.5 %** |
| PSRR (BGR and LDO) | ≥ 10 dB | **> 10 dB** |
| Phase margin | ≥ 60° | **≥ 60°** |
| DFT leakage | ≤ 100 pA | **< 100 pA** |
| IBIAS after trimming | 100 nA | **100 nA, < 3 % error** |

</div>

[⬆️ Back to top](#top)

---

## <a id="blocks"></a>🔬 Blocks

### Bias generator (BG)
Makes the 100 nA current for the sensor interface and the LDO.
- Six binary-weighted PMOS branches (16, 8, 4, 2, 1, 0.5). The last branch is two stacked PMOS to save area.
- A **6-bit trim code** puts IBIAS back to 100 nA in every process corner (TT, FF and SS use different codes).
- A **calibration circuit** finds the code at test time: a comparator, a ramp generator and a 6-bit ADC. The ramp stops when IBIAS passes 100 nA, and an LED shows the state.
- Current force and sense switches (IFRC and ISNS) for DFT.

### Bandgap reference (BGR)
Makes the 1 V reference.
- Current-mode core: PTAT and CTAT currents add so the temperature drift cancels.
- Two-stage Miller amplifier with a PMOS input pair, and a start-up circuit.
- A low-pass filter on VREF improves PSRR and removes overshoot.
- Final design: PSRR above 10 dB, phase margin of 60° and start-up below 1 ms.

### Low-dropout regulator (LDO)
Makes the 1.2 V supply from the battery.
- Two-stage PMOS-pass design. A 5T OTA compares VREF with the feedback.
- Stable across the load range (1 µA to 50 µA) and the output capacitor range.
- PSRR above 10 dB. Output stays inside 1.1 V to 1.3 V during load steps.

### Power-on reset (POR)
Keeps the PMU off until the battery is high enough.
- Has its own reference, so it doesn't wait for the bandgap.
- Hysteresis: the upper threshold is below 2.5 V, the lower threshold is above 2.3 V, and the gap is below 200 mV.

### Design for test (DFT)
- Sense and force paths for VREF, VDD and IBIAS through two analog test buses (ATB).
- A logic control unit enables each block.
- Leakage of the switches stays below 100 pA.

[⬆️ Back to top](#top)

---

## <a id="team"></a>👥 Team

<table align="center">
  <thead>
    <tr>
      <th align="center">Member</th>
      <th align="center">LinkedIn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><b>Mohammed Nasr</b> (Team Leader)</td>
      <td align="center"><a href="https://www.linkedin.com/in/mohammed-nasreldin">mohammed-nasreldin</a></td>
    </tr>
    <tr>
      <td align="center">Ahmed Habbal</td>
      <td align="center"><a href="https://www.linkedin.com/in/ahmed-habbal">ahmed-habbal</a></td>
    </tr>
    <tr>
      <td align="center">Maryam Tamer</td>
      <td align="center"><a href="https://www.linkedin.com/in/maryam-tamer-03827b331">maryam-tamer</a></td>
    </tr>
  </tbody>
</table>

[⬆️ Back to top](#top)

---

## <a id="documents"></a>📄 Documents

<div align="center">

| Document | Link |
|---|---|
| Project requirements and specifications | [`Analog_Problemstatement_SiClash_2026.pdf`](./Analog_Problemstatement_SiClash_2026.pdf) |
| Design report (design, simulation and evaluation) | [`Final-Design-Showcase&Evaluation.pdf`](./Final-Design-Showcase%26Evaluation.pdf) |
| Final results presentation | [`Final-Results-Presentation.pdf`](./Final-Results-Presentation.pdf) |
| Periodic team reports | [`reports`](./reports) |
| Interactive project website (React + Vite) | [`website`](./website) |

</div>

[⬆️ Back to top](#top)

---

## <a id="structure"></a>🗂️ Repository structure

```text
.
├── website/                                   Interactive project website
│   ├── src/                                   App.jsx, index.css, main.jsx
│   └── photos/                                Schematics and plots used by the site
├── reports/                                   Periodic team reports
├── Analog_Problemstatement_SiClash_2026.pdf   Problem statement
├── Final-Design-Showcase&Evaluation.pdf       Final design report
├── Final-Results-Presentation.pdf             Final slides
└── si-clash-logo.png
```

[⬆️ Back to top](#top)

---

## <a id="contact"></a>📬 Contact

Reach out for collaborations, discussions, or opportunities. 🤝

<table align="center">
  <tr>
    <td align="center" width="120">
      <a href="https://github.com/Mohammed-Nasr-Aldin">
        <img src="https://cdn.simpleicons.org/github/FFFFFF#gh-dark-mode-only" alt="GitHub" width="44" height="44">
        <br><sub><b>GitHub</b></sub>
      </a>
    </td>
    <td align="center" width="120">
      <a href="https://www.linkedin.com/in/mohammed-nasreldin">
        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" alt="LinkedIn" width="44" height="44">
        <br><sub><b>LinkedIn</b></sub>
      </a>
    </td>
    <td align="center" width="120">
      <a href="https://wa.me/201156108363">
        <img src="https://cdn.simpleicons.org/whatsapp/25D366" alt="WhatsApp" width="44" height="44">
        <br><sub><b>WhatsApp</b></sub>
      </a>
    </td>
    <td align="center" width="120">
      <a href="mailto:mohammednasrsmail@gmail.com">
        <img src="https://cdn.simpleicons.org/gmail/EA4335" alt="Email" width="44" height="44">
        <br><sub><b>Email</b></sub>
      </a>
    </td>
  </tr>
</table>

<p align="center"><sub>© Mohammed Nasr Eldin</sub></p>
