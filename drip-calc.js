// Drip irrigation planner maths. No dependencies. Works in the browser and in Node (for tests).
// All lengths inside are in metres. The page converts feet to metres before calling plan().
(function (root) {
  "use strict";

  var FT = 0.3048;
  // TopGadgets.pk 50 ft kit: 10 pipe holders for 50 ft of 16 mm pipe, so one holder every 5 ft.
  var HOLDER_EVERY_M = 5 * FT;
  // TopGadgets.pk sells 16 mm LDPE pipe in 400 m (1300 ft) rolls.
  var ROLL_M = 400;

  function toM(value, unit) {
    return unit === "ft" ? value * FT : value;
  }
  function fromM(metres, unit) {
    return unit === "ft" ? metres / FT : metres;
  }

  function isCount(n) {
    return typeof n === "number" && isFinite(n) && n >= 1 && Math.floor(n) === n;
  }
  function isLength(n, allowZero) {
    return typeof n === "number" && isFinite(n) && (allowZero ? n >= 0 : n > 0);
  }

  // input (lengths in metres):
  //   mode: "line" (one row of plants) or "grid" (rows and columns)
  //   plants                      line mode: number of plants
  //   rows, cols                  grid mode: number of rows, plants in each row
  //   plantSpacingM               distance between plants in a row
  //   rowSpacingM                 grid mode: distance between rows
  //   tapDistM                    distance from the tap or timer to the first plant (line)
  //                               or to the start of the first row (grid)
  //   gapM                        grid + "main" layout: distance from the main line to the first plant of each row
  //   layout                      grid mode: "main" (one 16 mm line per row off a main line) or "snake" (one long line)
  //   emitter                     "direct": dripper pushed straight into a hole punched in the 16 mm pipe (no small pipe)
  //                               "bubbler": small connector in the 16 mm pipe, then 6 mm pipe to the bubbler (default)
  //   perPlant                    drippers (bubblers) per plant
  //   smallEachM                  bubbler only: 6 mm pipe from the 16 mm line to each bubbler
  //   extraPct                    spare pipe, in percent
  //   flowLph                     litres per hour of one dripper
  //   minutes                     length of one watering, in minutes
  // Returns { error } or the plan.
  function plan(i) {
    var grid = i.mode === "grid";
    if (grid) {
      if (!isCount(i.rows) || !isCount(i.cols)) return { error: "Rows and plants per row must be whole numbers, 1 or more." };
      if (!isLength(i.rowSpacingM)) return { error: "Enter the distance between rows." };
      if (i.layout !== "main" && i.layout !== "snake") return { error: "Choose a layout." };
    } else if (!isCount(i.plants)) {
      return { error: "Number of plants must be a whole number, 1 or more." };
    }
    if (!isLength(i.plantSpacingM)) return { error: "Enter the distance between plants." };
    if (!isLength(i.tapDistM, true)) return { error: "Enter the distance from the tap (0 or more)." };
    if (grid && !isLength(i.gapM || 0, true)) return { error: "The gap to the first plant must be 0 or more." };
    if (!isCount(i.perPlant)) return { error: "Drippers per plant must be a whole number, 1 or more." };
    var bubbler = i.emitter !== "direct";
    if (bubbler && !isLength(i.smallEachM, true)) return { error: "Small pipe length per dripper must be 0 or more." };
    if (!(isLength(i.extraPct, true) && i.extraPct <= 100)) return { error: "Spare pipe must be between 0 and 100 percent." };
    if (!isLength(i.flowLph)) return { error: "Enter the dripper flow in litres per hour." };
    if (!isLength(i.minutes)) return { error: "Enter the watering time in minutes." };

    var rows = grid ? i.rows : 1;
    var cols = grid ? i.cols : i.plants;
    var plants = rows * cols;
    var s = i.plantSpacingM;
    var rs = grid ? i.rowSpacingM : 0;
    var gap = grid ? i.gapM || 0 : 0;

    var pipeM, plugs, tees, elbows;
    if (!grid) {
      pipeM = i.tapDistM + (plants - 1) * s;
      plugs = 1; tees = 0; elbows = 0;
    } else if (i.layout === "main") {
      // Main line from the tap along the start of the rows, then one 16 mm line down each row.
      pipeM = i.tapDistM + (rows - 1) * rs + rows * (gap + (cols - 1) * s);
      plugs = rows;
      tees = rows - 1;
      elbows = rows >= 2 ? 1 : 0;
    } else {
      // One long line that turns at the end of each row.
      pipeM = i.tapDistM + rows * (cols - 1) * s + (rows - 1) * rs;
      plugs = 1; tees = 0; elbows = 2 * (rows - 1);
    }

    var drippers = plants * i.perPlant;
    var spare = 1 + i.extraPct / 100;
    var smallM = bubbler ? drippers * i.smallEachM : 0;
    var flowLph = drippers * i.flowLph;

    return {
      plants: plants,
      drippers: drippers,
      pipeM: pipeM,
      pipeWithSpareM: pipeM * spare,
      smallM: smallM,
      startConnectors: bubbler ? drippers : 0,
      bubbler: bubbler,
      smallWithSpareM: smallM * spare,
      plugs: plugs,
      tees: tees,
      elbows: elbows,
      holders: Math.ceil(pipeM / HOLDER_EVERY_M),
      quickConnectors: 1,
      punchTools: drippers > 0 ? 1 : 0,
      rolls: Math.ceil((pipeM * spare) / ROLL_M),
      flowLph: flowLph,
      flowLpm: flowLph / 60,
      litresPerWatering: (flowLph * i.minutes) / 60,
      litresPerPlant: (i.perPlant * i.flowLph * i.minutes) / 60,
    };
  }

  var api = { FT: FT, HOLDER_EVERY_M: HOLDER_EVERY_M, ROLL_M: ROLL_M, toM: toM, fromM: fromM, plan: plan };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DripCalc = api;
})(this);
