// Spray nozzle maths. No dependencies. Works in the browser and in Node (for tests).
(function (root) {
  "use strict";

  var ACRE_IN_HA = 0.40468564224;

  // Nozzle types. Pressure ranges (in bar) come from the product pages on topgadgets.pk.
  //   exponent: how fast flow rises with pressure. Flow = rated flow x (pressure / rated pressure) ^ exponent.
  //     0.5 is the standard square-root rule. Full cone is 0.46, measured from the
  //     TopGadgets.pk full cone data sheet (39 nozzle sizes).
  //   mode: "liquid" = flow follows pressure. "air-assisted" and "air" do not follow this rule.
  //   min / max: usual working pressure in bar (null = not published, so no warning is shown).
  var NOZZLE_TYPES = [
    { id: "other", label: "Other / not sure", mode: "liquid", exponent: 0.5, min: null, max: null,
      info: "Uses the standard square-root rule. Check your nozzle maker's chart if you can." },
    { id: "lowmist", label: "Low pressure mist nozzle", mode: "liquid", exponent: 0.5, min: 2, max: 25,
      info: "Small mist nozzle for outdoor cooling and misting. Orifice 0.1 to 0.8 mm, usual pressure 2 to 25 bar. Enter the flow for your orifice size from the maker's chart." },
    { id: "fog", label: "High pressure fog nozzle", mode: "liquid", exponent: 0.5, min: 20, max: 100,
      info: "Very small orifice (0.1 to 0.5 mm) for fog, cooling and humidifying. Usual pressure 20 to 100 bar. Enter the flow for your orifice size from the maker's chart." },
    { id: "fullcone", label: "Full cone nozzle", mode: "liquid", exponent: 0.46, min: 0.5, max: 6,
      info: "Round, solid spray. Exponent 0.46 is measured from the TopGadgets.pk full cone data sheet, which covers 0.5 to 6 bar." },
    { id: "flatjet", label: "Flat jet (flat fan) nozzle", mode: "liquid", exponent: 0.5, min: null, max: 80,
      info: "Flat fan-shaped spray. Long-term pressure up to 80 bar (1,100 psi), maximum 300 bar." },
    { id: "flood", label: "Flood jet nozzle", mode: "liquid", exponent: 0.5, min: 0.2, max: 4,
      info: "Wide flat spray for low-pressure rinsing and cooling. Usual pressure 0.2 to 4 bar." },
    { id: "spiral", label: "Spiral nozzle", mode: "liquid", exponent: 0.5, min: null, max: null,
      info: "Spiral-shaped spray. No pressure range is published yet, so no pressure warning is shown." },
    { id: "cleaning", label: "Cleaning nozzle (pressure washer tip)", mode: "liquid", exponent: 0.5, min: null, max: 276,
      info: "Flat fan tip for pressure washers. Rated up to 4,000 psi (about 276 bar)." },
    { id: "multijet", label: "Multi jet nozzle", mode: "liquid", exponent: 0.5, min: 20, max: 120,
      info: "Several small mist nozzles on one body. Usual pressure 20 to 120 bar." },
    { id: "oilburner", label: "Oil burner nozzle", mode: "liquid", exponent: 0.5, min: 5, max: 70,
      info: "Fine spray for oil burners. Usual pressure 5 to 70 bar." },
    { id: "fine", label: "Fine atomizing nozzle", mode: "liquid", exponent: 0.5, min: null, max: null,
      info: "Fine mist at low pressure. No pressure range is published yet, so no pressure warning is shown." },
    { id: "twofluid", label: "Two fluid nozzle", mode: "air-assisted", exponent: null, min: null, max: null,
      info: "Uses compressed air and liquid together. Flow depends on both the air pressure and the liquid pressure, so the square-root rule does not apply." },
    { id: "dryfog", label: "Dry fog nozzle (air and water)", mode: "air-assisted", exponent: null, min: null, max: null,
      info: "Uses compressed air to make a very fine dry fog. Flow depends on the air and the water together, so the square-root rule does not apply." },
    { id: "wind", label: "Wind jet nozzle (air)", mode: "air", exponent: null, min: null, max: null,
      info: "This nozzle blows air, not liquid. Liquid flow rules do not apply." }
  ];

  // Full cone nozzle flow at 3 bar, in L/min, by thread and orifice (mm).
  // Source: the TopGadgets.pk full cone nozzle data sheet. Left out on purpose because the sheet
  // has errors in them: 1/2 inch 6.7 mm and 3/4 inch 6.7 mm. Add them back once the sheet is fixed.
  var FULL_CONE_AT_3_BAR = {
    "1/8": [[0.8, 0.74], [1.2, 1.1], [1.5, 2.2], [1.6, 2.6], [2.0, 2.9], [2.3, 4.8], [2.4, 4.8], [2.8, 6.1], [3.6, 11.2], [4.0, 14.9]],
    "1/4": [[0.8, 0.74], [1.2, 1.5], [1.5, 2.2], [2.0, 2.9], [2.4, 4.8], [2.6, 7.1], [3.0, 7.4], [3.2, 9.3], [3.6, 11.2]],
    "3/8": [[1.5, 1.1], [2.0, 3.7], [2.4, 4.8], [2.6, 7.1], [3.2, 9.3], [3.6, 11.2], [4.0, 14.9]],
    "1/2": [[1.5, 2.2], [2.0, 2.9], [2.4, 4.8], [3.2, 7.4], [3.6, 11.2], [4.0, 14.9], [4.6, 18.6], [5.2, 24], [6.2, 30]],
    "3/4": [[2.0, 2.2], [3.0, 7.4]]
  };

  function fullConeThreads() {
    return Object.keys(FULL_CONE_AT_3_BAR);
  }
  function fullConeOrifices(thread) {
    return (FULL_CONE_AT_3_BAR[thread] || []).map(function (r) { return r[0]; });
  }
  // Flow in L/min at 3 bar for a thread and orifice, or null if the pair is not on the data sheet.
  function fullConeFlow(thread, orificeMm) {
    var list = FULL_CONE_AT_3_BAR[thread] || [];
    for (var i = 0; i < list.length; i++) if (list[i][0] === orificeMm) return list[i][1];
    return null;
  }

  function getType(id) {
    for (var i = 0; i < NOZZLE_TYPES.length; i++) if (NOZZLE_TYPES[i].id === id) return NOZZLE_TYPES[i];
    return NOZZLE_TYPES[0];
  }

  // Flow rises with pressure like this:  flow2 = flow1 * (pressure2 / pressure1) ^ exponent
  // Exponent 0.5 is the usual square-root rule. Any flow unit and any pressure unit work,
  // as long as each is the same on both sides.
  function flowAtPressure(ratedFlow, ratedPressure, newPressure, exponent) {
    var n = exponent == null ? 0.5 : exponent;
    return ratedFlow * Math.pow(newPressure / ratedPressure, n);
  }

  // The same rule turned around: pressure needed to get a wanted flow.
  function pressureForFlow(ratedFlow, ratedPressure, wantedFlow, exponent) {
    var n = exponent == null ? 0.5 : exponent;
    return ratedPressure * Math.pow(wantedFlow / ratedFlow, 1 / n);
  }

  var BAR_PER_UNIT = { bar: 1, psi: 1 / 14.5037738, kPa: 0.01 };
  function toBar(value, unit) {
    return value * BAR_PER_UNIT[unit];
  }

  // Returns a warning if a pressure (in bar) is outside the usual range for the type, otherwise "".
  function rangeWarning(type, pressureBar) {
    if (type.min != null && pressureBar < type.min) return "below the usual " + type.min + " bar minimum";
    if (type.max != null && pressureBar > type.max) return "above the usual " + type.max + " bar maximum";
    return "";
  }

  // Litres per hectare = 600 x litres per minute / (km/h x spacing in metres)
  function applicationRateLPerHa(flowLPerMin, speedKmh, spacingM) {
    return (600 * flowLPerMin) / (speedKmh * spacingM);
  }

  // Flow each nozzle must give to reach a wanted rate (litres per hectare).
  function flowForRate(rateLPerHa, speedKmh, spacingM) {
    return (rateLPerHa * speedKmh * spacingM) / 600;
  }

  function lPerHaToLPerAcre(lPerHa) {
    return lPerHa * ACRE_IN_HA;
  }

  function lPerAcreToLPerHa(lPerAcre) {
    return lPerAcre / ACRE_IN_HA;
  }

  // How long a tank lasts, and how much land it covers.
  function tankRun(tankLitres, nozzleCount, flowPerNozzleLPerMin, rateLPerHa) {
    var totalFlow = nozzleCount * flowPerNozzleLPerMin;
    return {
      totalFlowLPerMin: totalFlow,
      minutes: tankLitres / totalFlow,
      hectares: tankLitres / rateLPerHa,
      acres: tankLitres / rateLPerHa / ACRE_IN_HA,
    };
  }

  var api = {
    ACRE_IN_HA: ACRE_IN_HA,
    NOZZLE_TYPES: NOZZLE_TYPES,
    getType: getType,
    fullConeThreads: fullConeThreads,
    fullConeOrifices: fullConeOrifices,
    fullConeFlow: fullConeFlow,
    flowAtPressure: flowAtPressure,
    pressureForFlow: pressureForFlow,
    toBar: toBar,
    rangeWarning: rangeWarning,
    applicationRateLPerHa: applicationRateLPerHa,
    flowForRate: flowForRate,
    lPerHaToLPerAcre: lPerHaToLPerAcre,
    lPerAcreToLPerHa: lPerAcreToLPerHa,
    tankRun: tankRun,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NozzleCalc = api;
})(this);
