// Spray nozzle maths. No dependencies. Works in the browser and in Node (for tests).
(function (root) {
  "use strict";

  var ACRE_IN_HA = 0.40468564224;

  // Nozzle flow changes with the square root of pressure:
  //   flow2 = flow1 * sqrt(pressure2 / pressure1)
  // Any flow unit and any pressure unit work, as long as each is the same on both sides.
  function flowAtPressure(ratedFlow, ratedPressure, newPressure) {
    return ratedFlow * Math.sqrt(newPressure / ratedPressure);
  }

  // The same rule turned around: pressure needed to get a wanted flow.
  function pressureForFlow(ratedFlow, ratedPressure, wantedFlow) {
    return ratedPressure * Math.pow(wantedFlow / ratedFlow, 2);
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
    flowAtPressure: flowAtPressure,
    pressureForFlow: pressureForFlow,
    applicationRateLPerHa: applicationRateLPerHa,
    flowForRate: flowForRate,
    lPerHaToLPerAcre: lPerHaToLPerAcre,
    lPerAcreToLPerHa: lPerAcreToLPerHa,
    tankRun: tankRun,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NozzleCalc = api;
})(this);
