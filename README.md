PMU Interactive Website

An interactive web experience showcasing the Ultra-Low-Power Power Management Unit (PMU) for a Biomedical Sensor Interface, developed for the SI Clash IEEE Design Competition – Season 2.

The website presents the system architecture, circuit implementations, simulation results, and verification of the PMU design in an organized and accessible format.

<p align="center">
  <a href="https://mohammed-nasr-aldin.github.io/PMU-IEEE-Competition-/">
    <img src="https://img.shields.io/badge/Live%20Website-Visit%20Now-C8102E?style=for-the-badge" alt="Live Website">
  </a>
</p>---

Overview

This website documents our transistor-level PMU design, developed to power a battery-operated biomedical sensor interface.

It provides an interactive presentation of the main design blocks, their operating principles, implementation details, and simulation-based verification.

Featured Blocks

- Bias Generator (BG): Current generation, programmable trimming, and calibration.
- Bandgap Reference (BGR): 1 V reference generation and temperature compensation.
- Low-Dropout Regulator (LDO): Regulated 1.2 V supply generation.
- Power-On Reset (POR): Battery monitoring and power sequencing.
- Design for Test (DFT): Analog test buses with signal sensing and forcing capabilities.

---

Website Features

- Interactive presentation of the PMU system architecture.
- Dedicated sections for individual circuit blocks.
- Circuit schematics and transistor-level implementations.
- Simulation waveforms and performance plots.
- Design specifications and verification results.
- Responsive layout for different screen sizes.

---

Technology Stack

Technology| Purpose
React| User interface development
Vite| Development server and production build
JavaScript| Application logic
CSS| Styling and responsive layout
GitHub Pages| Website hosting

---

Project Structure

website/
├── public/
├── photos/
│   ├── Schematics
│   └── Simulation plots
├── src/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md

---

Run Locally

1. Clone the repository

git clone https://github.com/Mohammed-Nasr-Aldin/PMU-IEEE-Competition-.git

2. Navigate to the website directory

cd PMU-IEEE-Competition-/website

3. Install dependencies

npm install

4. Start the development server

npm run dev

Open the local URL provided by Vite in your browser.

---

Production Build

To generate an optimized production build:

npm run build

The generated files will be available in the "dist/" directory.

To preview the production build locally:

npm run preview

---

Deployment

The website is deployed using GitHub Pages.

To publish a new version:

npm run build
npm run deploy

Live website:

https://mohammed-nasr-aldin.github.io/PMU-IEEE-Competition-/

---

Main Repository

For the complete project documentation, design reports, specifications, and presentation:

"PMU IEEE Competition – GitHub Repository" (https://github.com/Mohammed-Nasr-Aldin/PMU-IEEE-Competition-)

---

Team

SI Clash IEEE Design Competition – Season 2

- Mohammed Nasr — Team Leader
- Ahmed Habbal
- Maryam Tamer

---

<p align="center">
  Developed as part of the SI Clash IEEE Design Competition – Season 2.
</p>
