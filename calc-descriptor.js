'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-strom-gemeinde",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "CH-National",
    "taxYear": 2027,
    "effectiveFrom": "2027-01-01",
    "effectiveTo": "2027-12-31",
    "reviewDue": "2028-01-01",
    "authority": "Eidgenössische Elektrizitätskommission (ElCom) · Bundesamt für Energie (BFE) · Swissgrid",
    "officialUrl": "https://www.strompreis.elcom.admin.ch/",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Zurich",
    "sources": [
      "ElCom Medienmitteilung vom 08.09.2026 «Leicht sinkende Strompreise 2027» & Tarifdeklaration (strompreis.elcom.admin.ch): Schweizer Median Haushalt H4 (4'500 kWh/Jahr) Gesamttarif 2027: 26.5 Rp./kWh exkl. MwSt (~CHF 1'194/Jahr); Einzelmediane 2027: Energie 11.35 Rp./kWh, Netznutzung 10.94 Rp./kWh (inkl. Swissgrid 2027: 0.17 Rp./kWh Stromreserve, 0.19 Rp./kWh SDL & 0.19 Rp./kWh solidarisierte Kosten = 0.55 Rp./kWh), separater Messtarif 78.48 CHF/Jahr (~1.74 Rp./kWh), Abgaben an Gemeinwesen 1.00 Rp./kWh (Historischer Stand 2026 getrennt in ch-elcom-2026 erhalten: Energie 12.11, Netz 10.75 inkl. 0.41 Reserve, Messtarif 74.40 CHF/Jahr)",
      "Bundesgesetz über die Energie (Art. 35 EnG, Pronovo): Bundes-Netzzuschlag 2.30 Rp./kWh (gesetzliches Maximum, unverändert 2026–2027) — wird zusätzlich zu Energie, Netznutzung, Gemeindeabgaben und Messtarif erhoben",
      "Mehrwertsteuergesetz (MWSTG, ESTV, unverändert 2024–2027): Normalsatz 8.1 % MwSt auf das Zwischentotal exkl. MwSt (exakte Rappenrechnung auf Bank-/QR-Rechnungen)",
      "Energiegesetz (Art. 15 Abs. 1bis EnG) & Energieverordnung (EnV Art. 12 Abs. 1bis [2026] / Art. 12a [ab 01.01.2027], bfe.admin.ch & ElCom FAQ): Ab 01.01.2027 gilt bei Smart Metern der viertelstündliche Day-Ahead-Spotmarktpreis (Übergangsfrist ohne Smart Meter: quartalsweiser Referenz-Marktpreis); gesetzliche Minimalvergütung als Quartals-Differenzprämie auf Basis BFE-Referenz-Marktpreis (Q4 2026 Publikation gemäss BFE am 15.01.2027 ausstehend): < 30 kW = 6.00 Rp./kWh; 30–<150 kW Volleinspeiser = 6.20 Rp./kWh; 30–<150 kW mit Eigenverbrauch = 180 / P Rp./kWh; ≥ 150 kW = keine Minimalvergütung"
    ],
    "exclusions": [
      "Simuliert die 4-Komponenten-Struktur der Schweizer Grundversorgung (ElCom 2027: Netznutzung enthält bereits 0.17 Rp./kWh Stromreserve, 0.19 Rp./kWh SDL & 0.19 Rp./kWh solidarisierte Kosten; historisches Regelwerk 2026 separat hinterlegt) zuzüglich separatem Messtarif, 2.30 Rp./kWh Bundes-Netzzuschlag, 8.1 % MwSt und einer vereinfachten Jahresschätzung der PV-Minimalvergütung (EnG Art. 15 Abs. 1bis / EnV Art. 12a). Viertelstündliche Spotmarktprofile ab 2027, quartalsweise Differenzabrechnung, Anlagen 30–<150 kW mit Eigenverbrauch (180 / P Rp./kWh), HT/NT-Zeitfenster, Leistungstarife und HKN-Vergütungen werden nicht separat modelliert; private PV-Gutschriften werden ohne MwSt ausgewiesen; BFE Q4-2026-Referenzpreis erscheint am 15.01.2027"
    ],
    "assumptions": [
      "Alle Geldbeträge werden exakt in Schweizer Rappen (CHF 0.01, BigInt, HALF_UP) berechnet — entsprechend Schweizer QR-/Bankrechnungen (keine 5-Rappen-Barrung); der BFE-Referenz-Marktpreis unterstützt 3 Dezimalstellen (0.001 Rp./kWh); 8.1 % MwSt wird auf das Zwischentotal exkl. MwSt berechnet (× 81 / 1000)"
    ]
  },
  "ruleSets": [
    {
      "id": "ch-elcom-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    },
    {
      "id": "ch-elcom-2027",
      "from": "2027-01-01",
      "toExclusive": "2028-01-01",
      "paramsRef": "ch2027"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualKwh",
      "type": "integer",
      "min": "0",
      "max": "100000",
      "default": "4500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "energyRp",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "8000",
      "default": "11.35",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gridRp",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "5000",
      "default": "10.94",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "abgabenRp",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "2000",
      "default": "1.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "meterFeeAnnualChf",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "78.48",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pvExportKwh",
      "type": "integer",
      "min": "0",
      "max": "100000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pvRefPriceRp",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "40000",
      "default": "5.500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pvTier",
      "type": "enum",
      "options": [
        "lt30",
        "full30to150",
        "ge150"
      ],
      "default": "lt30",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "h2-2500-apt",
      "kind": "synthetic",
      "values": {
        "annualKwh": "2500",
        "energyRp": "11.35",
        "gridRp": "10.94",
        "abgabenRp": "1.00",
        "meterFeeAnnualChf": "78.48",
        "pvExportKwh": "0",
        "pvRefPriceRp": "5.500",
        "pvTier": "lt30"
      }
    },
    {
      "id": "h4-4500-median",
      "kind": "synthetic",
      "values": {
        "annualKwh": "4500",
        "energyRp": "11.35",
        "gridRp": "10.94",
        "abgabenRp": "1.00",
        "meterFeeAnnualChf": "78.48",
        "pvExportKwh": "0",
        "pvRefPriceRp": "5.500",
        "pvTier": "lt30"
      }
    },
    {
      "id": "h8-7500-pv",
      "kind": "synthetic",
      "values": {
        "annualKwh": "7500",
        "energyRp": "11.35",
        "gridRp": "10.94",
        "abgabenRp": "1.00",
        "meterFeeAnnualChf": "78.48",
        "pvExportKwh": "2500",
        "pvRefPriceRp": "5.500",
        "pvTier": "lt30"
      }
    },
    {
      "id": "h7-13000-pv",
      "kind": "synthetic",
      "values": {
        "annualKwh": "13000",
        "energyRp": "11.35",
        "gridRp": "10.94",
        "abgabenRp": "1.00",
        "meterFeeAnnualChf": "78.48",
        "pvExportKwh": "4500",
        "pvRefPriceRp": "5.500",
        "pvTier": "lt30"
      }
    }
  ],
  "params": {
    "ch2026": {
      "maxAnnualKwh": "100000",
      "maxEnergyCRp": "8000",
      "maxGridCRp": "5000",
      "maxAbgabenCRp": "2000",
      "maxMeterFeeRappen": "200000",
      "maxPvExportKwh": "100000",
      "maxPvRefPriceMRp": "40000",
      "netzzuschlagCRp": "230",
      "stromreserveInfoCRp": "41",
      "vatRatePermille": "81",
      "pvTierTable": {
        "lt30": {
          "floorMRp": "6000"
        },
        "full30to150": {
          "floorMRp": "6200"
        },
        "ge150": {
          "floorMRp": "0"
        }
      }
    },
    "ch2027": {
      "maxAnnualKwh": "100000",
      "maxEnergyCRp": "8000",
      "maxGridCRp": "5000",
      "maxAbgabenCRp": "2000",
      "maxMeterFeeRappen": "200000",
      "maxPvExportKwh": "100000",
      "maxPvRefPriceMRp": "40000",
      "netzzuschlagCRp": "230",
      "stromreserveInfoCRp": "17",
      "sdlInfoCRp": "19",
      "solidarizedInfoCRp": "19",
      "vatRatePermille": "81",
      "pvTierTable": {
        "lt30": {
          "floorMRp": "6000"
        },
        "full30to150": {
          "floorMRp": "6200"
        },
        "ge150": {
          "floorMRp": "0"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedKwh",
      "op": "round.clamp",
      "args": [
        "$in.annualKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualKwh",
      "errorField": "annualKwh"
    },
    {
      "id": "checkedEnergyCRp",
      "op": "round.clamp",
      "args": [
        "$in.energyRp"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxEnergyCRp",
      "errorField": "energyRp"
    },
    {
      "id": "checkedGridCRp",
      "op": "round.clamp",
      "args": [
        "$in.gridRp"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGridCRp",
      "errorField": "gridRp"
    },
    {
      "id": "checkedAbgabenCRp",
      "op": "round.clamp",
      "args": [
        "$in.abgabenRp"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAbgabenCRp",
      "errorField": "abgabenRp"
    },
    {
      "id": "checkedMeterFeeRappen",
      "op": "round.clamp",
      "args": [
        "$in.meterFeeAnnualChf"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMeterFeeRappen",
      "errorField": "meterFeeAnnualChf"
    },
    {
      "id": "checkedPvExportKwh",
      "op": "round.clamp",
      "args": [
        "$in.pvExportKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPvExportKwh",
      "errorField": "pvExportKwh"
    },
    {
      "id": "checkedPvRefPriceMRp",
      "op": "round.clamp",
      "args": [
        "$in.pvRefPriceRp"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPvRefPriceMRp",
      "errorField": "pvRefPriceRp"
    },
    {
      "id": "pvFloorRawMRp",
      "op": "lookup.exact",
      "args": [
        "$p.pvTierTable",
        "$in.pvTier"
      ],
      "field": "floorMRp"
    },
    {
      "id": "pvFloorMRp",
      "op": "math.add",
      "args": [
        "$n.pvFloorRawMRp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "energyPlusGridCRp",
      "op": "math.add",
      "args": [
        "$n.checkedEnergyCRp",
        "$n.checkedGridCRp"
      ]
    },
    {
      "id": "abgabenPlusFederalCRp",
      "op": "math.add",
      "args": [
        "$n.checkedAbgabenCRp",
        "$p.netzzuschlagCRp"
      ]
    },
    {
      "id": "variableNetUnitCRp",
      "op": "math.add",
      "args": [
        "$n.energyPlusGridCRp",
        "$n.abgabenPlusFederalCRp"
      ]
    },
    {
      "id": "energyAnnualNetRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedEnergyCRp",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gridAnnualNetRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedGridCRp",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "abgabenAnnualNetRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedAbgabenCRp",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "federalAnnualNetRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$p.netzzuschlagCRp",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "subEnergyGridRappen",
      "op": "math.add",
      "args": [
        "$n.energyAnnualNetRappen",
        "$n.gridAnnualNetRappen"
      ]
    },
    {
      "id": "subAbgabenFedRappen",
      "op": "math.add",
      "args": [
        "$n.abgabenAnnualNetRappen",
        "$n.federalAnnualNetRappen"
      ]
    },
    {
      "id": "variableAnnualNetRappen",
      "op": "math.add",
      "args": [
        "$n.subEnergyGridRappen",
        "$n.subAbgabenFedRappen"
      ]
    },
    {
      "id": "totalAnnualNetRappen",
      "op": "math.add",
      "args": [
        "$n.variableAnnualNetRappen",
        "$n.checkedMeterFeeRappen"
      ]
    },
    {
      "id": "vatAnnualRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalAnnualNetRappen",
        "$p.vatRatePermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossTotalAnnualRappen",
      "op": "math.add",
      "args": [
        "$n.totalAnnualNetRappen",
        "$n.vatAnnualRappen"
      ]
    },
    {
      "id": "grossMonthlyRappen",
      "op": "math.divRound",
      "args": [
        "$n.grossTotalAnnualRappen",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasConsumption",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeKwh",
      "op": "logic.if",
      "args": [
        "$n.hasConsumption",
        "$n.checkedKwh",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEffNetUnitCRp",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalAnnualNetRappen",
        {
          "int": "100"
        },
        "$n.safeKwh"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveNetUnitCRp",
      "op": "logic.if",
      "args": [
        "$n.hasConsumption",
        "$n.rawEffNetUnitCRp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawEffGrossUnitCRp",
      "op": "math.mulDivRound",
      "args": [
        "$n.grossTotalAnnualRappen",
        {
          "int": "100"
        },
        "$n.safeKwh"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveGrossUnitCRp",
      "op": "logic.if",
      "args": [
        "$n.hasConsumption",
        "$n.rawEffGrossUnitCRp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isFloorHigher",
      "op": "logic.gt",
      "args": [
        "$n.pvFloorMRp",
        "$n.checkedPvRefPriceMRp"
      ]
    },
    {
      "id": "effectivePvRateMRp",
      "op": "logic.if",
      "args": [
        "$n.isFloorHigher",
        "$n.pvFloorMRp",
        "$n.checkedPvRefPriceMRp"
      ]
    },
    {
      "id": "hasPvExport",
      "op": "logic.gt",
      "args": [
        "$n.checkedPvExportKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pvFloorActive",
      "op": "logic.and",
      "args": [
        "$n.hasPvExport",
        "$n.isFloorHigher"
      ]
    },
    {
      "id": "rawFloorDiffMRp",
      "op": "math.sub",
      "args": [
        "$n.pvFloorMRp",
        "$n.checkedPvRefPriceMRp"
      ]
    },
    {
      "id": "pvFloorDiffMRp",
      "op": "logic.if",
      "args": [
        "$n.isFloorHigher",
        "$n.rawFloorDiffMRp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pvCreditAnnualRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPvExportKwh",
        "$n.effectivePvRateMRp",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pvFloorBonusAnnualRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPvExportKwh",
        "$n.pvFloorDiffMRp",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netAnnualBillRappen",
      "op": "math.sub",
      "args": [
        "$n.grossTotalAnnualRappen",
        "$n.pvCreditAnnualRappen"
      ]
    },
    {
      "id": "netMonthlyBillRappen",
      "op": "math.divRound",
      "args": [
        "$n.netAnnualBillRappen",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isNetSurplus",
      "op": "logic.lt",
      "args": [
        "$n.netAnnualBillRappen",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isExactZeroBill",
      "op": "logic.eq",
      "args": [
        "$n.netAnnualBillRappen",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "zeroOrPayableCode",
      "op": "logic.if",
      "args": [
        "$n.isExactZeroBill",
        {
          "int": "0"
        },
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "billStatusCode",
      "op": "logic.if",
      "args": [
        "$n.isNetSurplus",
        {
          "int": "-1"
        },
        "$n.zeroOrPayableCode"
      ]
    }
  ],
  "outputs": [
    {
      "id": "variableNetUnitCRp",
      "ref": "$n.variableNetUnitCRp",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "energyAnnualNetRappen",
      "ref": "$n.energyAnnualNetRappen",
      "type": "money"
    },
    {
      "id": "gridAnnualNetRappen",
      "ref": "$n.gridAnnualNetRappen",
      "type": "money"
    },
    {
      "id": "abgabenAnnualNetRappen",
      "ref": "$n.abgabenAnnualNetRappen",
      "type": "money"
    },
    {
      "id": "federalAnnualNetRappen",
      "ref": "$n.federalAnnualNetRappen",
      "type": "money"
    },
    {
      "id": "meterAnnualNetRappen",
      "ref": "$n.checkedMeterFeeRappen",
      "type": "money"
    },
    {
      "id": "totalAnnualNetRappen",
      "ref": "$n.totalAnnualNetRappen",
      "type": "money"
    },
    {
      "id": "vatAnnualRappen",
      "ref": "$n.vatAnnualRappen",
      "type": "money"
    },
    {
      "id": "grossTotalAnnualRappen",
      "ref": "$n.grossTotalAnnualRappen",
      "type": "money"
    },
    {
      "id": "grossMonthlyRappen",
      "ref": "$n.grossMonthlyRappen",
      "type": "money"
    },
    {
      "id": "hasConsumption",
      "ref": "$n.hasConsumption",
      "type": "boolean"
    },
    {
      "id": "effectiveNetUnitCRp",
      "ref": "$n.effectiveNetUnitCRp",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "effectiveGrossUnitCRp",
      "ref": "$n.effectiveGrossUnitCRp",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "pvFloorMRp",
      "ref": "$n.pvFloorMRp",
      "type": "decimal",
      "scale": 3
    },
    {
      "id": "effectivePvRateMRp",
      "ref": "$n.effectivePvRateMRp",
      "type": "decimal",
      "scale": 3
    },
    {
      "id": "pvFloorActive",
      "ref": "$n.pvFloorActive",
      "type": "boolean"
    },
    {
      "id": "pvCreditAnnualRappen",
      "ref": "$n.pvCreditAnnualRappen",
      "type": "money"
    },
    {
      "id": "pvFloorBonusAnnualRappen",
      "ref": "$n.pvFloorBonusAnnualRappen",
      "type": "money"
    },
    {
      "id": "netAnnualBillRappen",
      "ref": "$n.netAnnualBillRappen",
      "type": "money"
    },
    {
      "id": "netMonthlyBillRappen",
      "ref": "$n.netMonthlyBillRappen",
      "type": "money"
    },
    {
      "id": "billStatusCode",
      "ref": "$n.billStatusCode",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netAnnualBillRappen",
          "effectiveGrossUnitCRp",
          "grossTotalAnnualRappen",
          "pvCreditAnnualRappen"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "CH-STROM-01-DEFAULT-H4-4500KWH-MEDIAN",
      "CH-STROM-02-H2-2500KWH-APT",
      "CH-STROM-03-H8-7500KWH-PV-FLOOR-ACTIVE",
      "CH-STROM-04-H7-13000KWH-PV-4500",
      "CH-STROM-05-ZERO-KWH-METER-ONLY",
      "CH-STROM-06-PV-Q1-2026-10266-ABOVE-FLOOR",
      "CH-STROM-07-PV-Q2-2026-3896-FLOOR-ACTIVE",
      "CH-STROM-08-PV-FULL-30TO150-FLOOR-620",
      "CH-STROM-09-PV-GE150-NO-FLOOR",
      "CH-STROM-10-NET-SOLAR-SURPLUS",
      "CH-STROM-11-EXACT-ZERO-NET-BILL",
      "CH-STROM-12-ALL-ZERO-INPUTS",
      "CH-STROM-13-HIGH-MUNICIPAL-TARIFF",
      "CH-STROM-14-LOW-HYDRO-CANTON",
      "CH-STROM-15-MAX-BOUNDARY-100000KWH",
      "CH-STROM-16-TRUE-HALF-UP-MIDPOINTS",
      "CH-STROM-17-2027-DEFAULT-H4-4500KWH-MEDIAN",
      "CH-STROM-18-2027-H2-2500KWH-APT",
      "CH-STROM-19-2027-H8-7500KWH-PV-FLOOR",
      "CH-STROM-20-2027-H7-13000KWH-PV-4500",
      "CH-STROM-21-2027-ZERO-KWH-METER-ONLY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
