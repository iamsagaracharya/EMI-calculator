# Feature Implementation Plan: Nepali Land Measurement Converter

## 1. Feature Overview & Architectural Strategy

This specification outlines the technical and UI/UX implementation plan to add an interactive, full-featured **Nepali Land Measurement Converter** module to the **EMI Nepal Calculator** application.

Homebuyers, real estate agents, and loan applicants in Nepal routinely evaluate property across three distinct measurement systems:
* **Terai System:** Bigha – Kattha – Dhur (`B-K-D`)
* **Hilly / Kathmandu System:** Ropani – Aana – Paisa – Daam (`R-A-P-D`)
* **Standard Survey Units:** Square Feet (`sq. ft.`) and Square Meters (`m²`)

### Core Architectural Principle: Single Source of Truth via Square Feet
Rather than writing 72 separate pairwise conversion formulas, every input (whether a single unit or a compound Nepali notation like `0-4-2-0` R-A-P-D) is normalized into **Square Feet (`sqFt`)** first, and then simultaneously projected into every target unit and compound hierarchy.

---

## 2. Standard Nepali Survey Constants

All calculations follow the official standards enforced by Nepal's Department of Land Management and Archive (*Malpot* and *Napi* offices) and commercial banking valuation standards:

| Region / System | Unit Name | Subdivision Hierarchy | Exact Square Feet | Exact Square Meters |
| :--- | :--- | :--- | :--- | :--- |
| **Terai Region** | **1 Bigha (बिघा)** | 20 Kattha = 400 Dhur | `72,900.00` sq. ft. | `6,772.63` m² |
| **Terai Region** | **1 Kattha (कठ्ठा)** | 20 Dhur | `3,645.00` sq. ft. | `338.63` m² |
| **Terai Region** | **1 Dhur (धुर)** | 16 Kanwa (base unit) | `182.25` sq. ft. | `16.93` m² |
| **Hilly / Kathmandu** | **1 Ropani (रोपनी)** | 16 Aana = 64 Paisa = 256 Daam | `5,476.00` sq. ft. | `508.74` m² |
| **Hilly / Kathmandu** | **1 Aana (आना)** | 4 Paisa = 16 Daam | `342.25` sq. ft. | `31.80` m² |
| **Hilly / Kathmandu** | **1 Paisa (पैसा)** | 4 Daam | `85.5625` sq. ft. | `7.95` m² |
| **Hilly / Kathmandu** | **1 Daam (दाम)** | Smallest hilly unit | `21.390625` sq. ft. | `1.99` m² |
| **Standard Metric** | **1 Square Meter (m²)** | Official *Lalpurja* unit | `10.7639104` sq. ft. | `1.00` m² |
| **Standard Imperial** | **1 Square Foot (sq. ft.)** | Base calculation unit | `1.00` sq. ft. | `0.092903` m² |

---

## 3. Full Every-to-Every Conversion Matrix

This matrix defines the direct multiplier when converting **1 unit** of any source measurement into **every other measurement** across all systems:

| From (1 Unit) | Bigha | Kattha | Dhur | Ropani | Aana | Paisa | Daam | Sq. Ft. | Sq. Meter |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1 Bigha** | 1 | 20 | 400 | 13.3126 | 213.0015 | 852.0058 | 3,408.0234 | 72,900 | 6,772.63 |
| **1 Kattha** | 0.05 | 1 | 20 | 0.6656 | 10.6501 | 42.6003 | 170.4012 | 3,645 | 338.63 |
| **1 Dhur** | 0.0025 | 0.05 | 1 | 0.0333 | 0.5325 | 2.1300 | 8.5201 | 182.25 | 16.93 |
| **1 Ropani** | 0.0751 | 1.5023 | 30.0466 | 1 | 16 | 64 | 256 | 5,476 | 508.74 |
| **1 Aana** | 0.0047 | 0.0939 | 1.8779 | 0.0625 | 1 | 4 | 16 | 342.25 | 31.80 |
| **1 Paisa** | 0.0012 | 0.0235 | 0.4695 | 0.0156 | 0.25 | 1 | 4 | 85.5625 | 7.95 |
| **1 Daam** | 0.000293 | 0.005868 | 0.117366 | 0.003906 | 0.0625 | 0.25 | 1 | 21.390625 | 1.99 |
| **1 Sq. Ft.** | 0.0000137 | 0.000274 | 0.005487 | 0.0001826 | 0.002922 | 0.011687 | 0.04675 | 1 | 0.092903 |
| **1 Sq. Meter** | 0.0001477 | 0.002953 | 0.059062 | 0.0019656 | 0.031450 | 0.12580 | 0.50320 | 10.76391 | 1 |

---

## 4. UI / UX Design & Integration with EMI Calculator

### 4.1 Top-Level Navigation
* **Tab Navigation Bar:** Add a segmented toggle in the EMI Nepal Calculator header: `[ EMI Calculator ]` | `[ Land Converter ]`.
* **EMI Valuation Bridge (Value-Add):** Include an optional *"Calculate Land Cost & Send to EMI"* bar where users enter a price per unit (e.g., `NPR 35,00,000` per Aana or Kattha), compute the total land valuation, and populate the **EMI Principal** input with one click.

### 4.2 Dual Input Modes
1. **Mode A — Single Unit Input (Every-to-Every):** A numeric input field paired with a dropdown containing all 9 units (`Bigha`, `Kattha`, `Dhur`, `Ropani`, `Aana`, `Paisa`, `Daam`, `Square Feet`, `Square Meter`).
2. **Mode B — Compound Nepali Notation:** Dedicated multi-box inputs matching how *Lalpurja* documents record land area:
   * **Hilly Notation:** `[ Ropani ] - [ Aana ] - [ Paisa ] - [ Daam ]`
   * **Terai Notation:** `[ Bigha ] - [ Kattha ] - [ Dhur ]`

### 4.3 Live Simultaneous Output Dashboard
* **Compound Breakdown Cards:** Two prominent summary cards displaying the normalized Hilly breakdown (e.g., `0 Ropani, 4 Aana, 2 Paisa, 0.00 Daam` / `0-4-2-0`) and Terai breakdown (e.g., `0 Bigha, 0 Kattha, 8.45 Dhur` / `0-0-8.45`) alongside **Square Feet** and **Square Meters**.
* **3×3 All-Units Grid:** Displays exact decimal equivalents for all 9 units simultaneously (`totalBigha`, `totalKattha`, `totalDhur`, `totalRopani`, `totalAana`, `totalPaisa`, `totalDaam`, `sqFt`, `sqMeter`) with a highlight badge on the active source unit.
* **One-Click Share / Copy:** A *"Copy All Conversions"* button formatting the output cleanly for WhatsApp, Viber, or email sharing.

---

## 5. Production-Ready JavaScript Module (`src/utils/landConverter.js`)

This module includes floating-point rollover normalization so exact boundary values (e.g., `5,476 sq. ft.`) display cleanly as `1 Ropani 0 Aana 0 Paisa 0 Daam` rather than `0 Ropani 15 Aana 3 Paisa 4.00 Daam`.

```javascript
// src/utils/landConverter.js

export const LAND_CONSTANTS = {
  SQ_FT_PER_BIGHA: 72900,
  SQ_FT_PER_KATTHA: 3645,
  SQ_FT_PER_DHUR: 182.25,
  SQ_FT_PER_ROPANI: 5476,
  SQ_FT_PER_AANA: 342.25,
  SQ_FT_PER_PAISA: 85.5625,
  SQ_FT_PER_DAAM: 21.390625,
  SQ_FT_PER_SQ_METER: 10.7639104,
};

export const UNIT_LABELS = {
  bigha: 'Bigha (बिघा)',
  kattha: 'Kattha (कठ्ठा)',
  dhur: 'Dhur (धुर)',
  ropani: 'Ropani (रोपनी)',
  aana: 'Aana (आना)',
  paisa: 'Paisa (पैसा)',
  daam: 'Daam (दाम)',
  sqft: 'Square Feet (sq. ft.)',
  sqm: 'Square Meter (m²)',
};

/**
 * Convert any single unit value into total Square Feet
 */
export function toSquareFeet(value, unit) {
  const num = Math.max(0, parseFloat(value) || 0);
  const factors = {
    sqft: 1,
    sqm: LAND_CONSTANTS.SQ_FT_PER_SQ_METER,
    bigha: LAND_CONSTANTS.SQ_FT_PER_BIGHA,
    kattha: LAND_CONSTANTS.SQ_FT_PER_KATTHA,
    dhur: LAND_CONSTANTS.SQ_FT_PER_DHUR,
    ropani: LAND_CONSTANTS.SQ_FT_PER_ROPANI,
    aana: LAND_CONSTANTS.SQ_FT_PER_AANA,
    paisa: LAND_CONSTANTS.SQ_FT_PER_PAISA,
    daam: LAND_CONSTANTS.SQ_FT_PER_DAAM,
  };
  return num * (factors[unit] || 0);
}

/**
 * Convert compound Ropani-Aana-Paisa-Daam into Square Feet
 */
export function rapdToSquareFeet({ ropani = 0, aana = 0, paisa = 0, daam = 0 }) {
  return (
    (parseFloat(ropani) || 0) * LAND_CONSTANTS.SQ_FT_PER_ROPANI +
    (parseFloat(aana) || 0) * LAND_CONSTANTS.SQ_FT_PER_AANA +
    (parseFloat(paisa) || 0) * LAND_CONSTANTS.SQ_FT_PER_PAISA +
    (parseFloat(daam) || 0) * LAND_CONSTANTS.SQ_FT_PER_DAAM
  );
}

/**
 * Convert compound Bigha-Kattha-Dhur into Square Feet
 */
export function bkdToSquareFeet({ bigha = 0, kattha = 0, dhur = 0 }) {
  return (
    (parseFloat(bigha) || 0) * LAND_CONSTANTS.SQ_FT_PER_BIGHA +
    (parseFloat(kattha) || 0) * LAND_CONSTANTS.SQ_FT_PER_KATTHA +
    (parseFloat(dhur) || 0) * LAND_CONSTANTS.SQ_FT_PER_DHUR
  );
}

/**
 * Rollover safeguard for Hilly units (4 Daam = 1 Paisa, 4 Paisa = 1 Aana, 16 Aana = 1 Ropani)
 */
function normalizeHilly({ ropani, aana, paisa, daam }) {
  let d = Number(daam.toFixed(2));
  let p = paisa;
  let a = aana;
  let r = ropani;

  if (d >= 4) {
    p += Math.floor(d / 4);
    d = Number((d % 4).toFixed(2));
  }
  if (p >= 4) {
    a += Math.floor(p / 4);
    p %= 4;
  }
  if (a >= 16) {
    r += Math.floor(a / 16);
    a %= 16;
  }
  return { ropani: r, aana: a, paisa: p, daam: d };
}

/**
 * Rollover safeguard for Terai units (20 Dhur = 1 Kattha, 20 Kattha = 1 Bigha)
 */
function normalizeTerai({ bigha, kattha, dhur }) {
  let d = Number(dhur.toFixed(2));
  let k = kattha;
  let b = bigha;

  if (d >= 20) {
    k += Math.floor(d / 20);
    d = Number((d % 20).toFixed(2));
  }
  if (k >= 20) {
    b += Math.floor(k / 20);
    k %= 20;
  }
  return { bigha: b, kattha: k, dhur: d };
}

/**
 * Master Converter: Takes Square Feet and returns EVERY unit and compound format
 */
export function convertFromSquareFeet(totalSqFt) {
  const sqFt = Math.max(0, parseFloat(totalSqFt) || 0);

  const allUnits = {
    bigha: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_BIGHA).toFixed(6)),
    kattha: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_KATTHA).toFixed(6)),
    dhur: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_DHUR).toFixed(4)),
    ropani: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_ROPANI).toFixed(6)),
    aana: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_AANA).toFixed(4)),
    paisa: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_PAISA).toFixed(4)),
    daam: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_DAAM).toFixed(4)),
    sqft: Number(sqFt.toFixed(2)),
    sqm: Number((sqFt / LAND_CONSTANTS.SQ_FT_PER_SQ_METER).toFixed(2)),
  };

  // Compound Hilly breakdown
  const remH = sqFt % LAND_CONSTANTS.SQ_FT_PER_ROPANI;
  const hilly = normalizeHilly({
    ropani: Math.floor(sqFt / LAND_CONSTANTS.SQ_FT_PER_ROPANI),
    aana: Math.floor(remH / LAND_CONSTANTS.SQ_FT_PER_AANA),
    paisa: Math.floor((remH % LAND_CONSTANTS.SQ_FT_PER_AANA) / LAND_CONSTANTS.SQ_FT_PER_PAISA),
    daam: (remH % LAND_CONSTANTS.SQ_FT_PER_PAISA) / LAND_CONSTANTS.SQ_FT_PER_DAAM,
  });

  // Compound Terai breakdown
  const remT = sqFt % LAND_CONSTANTS.SQ_FT_PER_BIGHA;
  const terai = normalizeTerai({
    bigha: Math.floor(sqFt / LAND_CONSTANTS.SQ_FT_PER_BIGHA),
    kattha: Math.floor(remT / LAND_CONSTANTS.SQ_FT_PER_KATTHA),
    dhur: (remT % LAND_CONSTANTS.SQ_FT_PER_KATTHA) / LAND_CONSTANTS.SQ_FT_PER_DHUR,
  });

  return {
    allUnits,
    hilly: {
      ...hilly,
      formatted: `${hilly.ropani}-${hilly.aana}-${hilly.paisa}-${hilly.daam}`,
    },
    terai: {
      ...terai,
      formatted: `${terai.bigha}-${terai.kattha}-${terai.dhur}`,
    },
  };
}

/**
 * Convenience wrapper for single-unit every-to-every conversion
 */
export function convertEverywhere(value, fromUnit = 'sqft') {
  return convertFromSquareFeet(toSquareFeet(value, fromUnit));
}
```

---

## 6. Implementation Roadmap & QA Checklist

| Phase | Deliverable | Key Tasks & Verification Criteria |
| :--- | :--- | :--- |
| **Phase 1** | Core Math Utility | Create `src/utils/landConverter.js` with exact constants, single-unit converters, compound parsers, and rollover normalization. |
| **Phase 2** | Converter UI View | Build `LandConverter` component supporting Single-Unit mode, `R-A-P-D` compound inputs, and `B-K-D` compound inputs. |
| **Phase 3** | All-Units Result Grid | Render live synchronized cards for `R-A-P-D`, `B-K-D`, Square Feet, Square Meters, and the 3×3 decimal matrix. |
| **Phase 4** | EMI Calculator Link | Add optional land rate input to compute total property price and pre-fill the EMI loan principal. |
| **Phase 5** | Edge-Case QA | Verify boundary values: `1 Ropani = 5,476 sq. ft.`, `1 Bigha = 72,900 sq. ft.`, `16 Aana = 1-0-0-0`, `20 Kattha = 1-0-0`. |