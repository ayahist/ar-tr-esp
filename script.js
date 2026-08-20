// ------------------------------------
// HERO
// ------------------------------------

const hero = document.querySelector(".hero");

const arabic = document.querySelector("#word-arabic");
const turkish = document.querySelector("#word-turkish");
const spanish = document.querySelector("#word-spanish");

const language = document.querySelector("#hero-language");
const caption = document.querySelector("#hero-caption");
const scrollCue = document.querySelector(".scroll-cue");


function activateWord(activeWord, label) {

  [arabic, turkish, spanish].forEach(word => {
    word.classList.remove("active");
  });

  activeWord.classList.add("active");

  language.textContent =
    label;

}


function updateHero() {

  const rect =
    hero.getBoundingClientRect();

  const scrollable =
    hero.offsetHeight -
    window.innerHeight;

  let progress =
    -rect.top / scrollable;

  progress =
    Math.max(
      0,
      Math.min(1, progress)
    );


  if (progress < 0.33) {

    activateWord(
      arabic,
      "Arabic"
    );

    caption.classList.remove(
      "visible"
    );

    scrollCue.style.opacity =
      1;

  }

  else if (progress < 0.66) {

    activateWord(
      turkish,
      "Turkish"
    );

    caption.classList.remove(
      "visible"
    );

    scrollCue.style.opacity =
      0.45;

  }

  else {

    activateWord(
      spanish,
      "Spanish"
    );

    caption.classList.add(
      "visible"
    );

    scrollCue.style.opacity =
      0;

  }

}


window.addEventListener(
  "scroll",
  updateHero,
  {
    passive: true
  }
);


updateHero();



// ====================================
// COFFEE JOURNEY
// ====================================


// ------------------------------------
// DATA
// ------------------------------------

const coffeeStops = [

  {
    name: "Arabic",
    word: "قهوة",
    lon: 44.5,
    lat: 24.5
  },

  {
    name: "Turkish",
    word: "kahve",
    lon: 29.0,
    lat: 41.0
  },

  {
    name: "Italian",
    word: "caffè",
    lon: 12.5,
    lat: 41.9
  },

  {
    name: "Spanish",
    word: "café",
    lon: -3.7,
    lat: 40.4
  }

];


// ------------------------------------
// SVG
// ------------------------------------

const mapSvg =
  d3.select("#coffee-map");

const mapNode =
  mapSvg.node();

const mapWidth =
  mapNode.clientWidth;

const mapHeight =
  mapNode.clientHeight;


mapSvg
  .attr(
    "viewBox",
    `0 0 ${mapWidth} ${mapHeight}`
  )
  .attr(
    "preserveAspectRatio",
    "xMidYMid meet"
  );


// ------------------------------------
// PROJECTION
// ------------------------------------

const projection =
  d3
    .geoNaturalEarth1()
    .center([
      18,
      31
    ])
    .scale(
      mapWidth * 0.58
    )
    .translate([
      mapWidth * 0.58,
      mapHeight / 2
    ]);


const geoPath =
  d3.geoPath(
    projection
  );


const mapLayer =
  mapSvg.append("g");

const routeLayer =
  mapSvg.append("g");


let projectedStops = [];
let routeSegments = [];


// ------------------------------------
// LOAD MAP
// ------------------------------------

d3.json(
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
)
.then(world => {

  const countries =
    topojson.feature(
      world,
      world.objects.countries
    );


  mapLayer
    .selectAll("path")
    .data(
      countries.features
    )
    .join("path")
    .attr(
      "class",
      "map-land"
    )
    .attr(
      "d",
      geoPath
    );


  projectedStops =
    coffeeStops.map(
      stop => {

        const [x, y] =
          projection([
            stop.lon,
            stop.lat
          ]);

        return {
          ...stop,
          x,
          y
        };

      }
    );


  const lineGenerator =
    d3
      .line()
      .curve(
        d3.curveCatmullRom.alpha(
          0.5
        )
      )
      .x(
        d => d.x
      )
      .y(
        d => d.y
      );


  for (
    let i = 0;
    i <
    projectedStops.length - 1;
    i++
  ) {

    const segmentData = [
      projectedStops[i],
      projectedStops[i + 1]
    ];


    const segment =
      routeLayer
        .append("path")
        .datum(
          segmentData
        )
        .attr(
          "class",
          "route-line"
        )
        .attr(
          "d",
          lineGenerator
        );


    const length =
      segment
        .node()
        .getTotalLength();


    segment
      .attr(
        "stroke-dasharray",
        `${length} ${length}`
      )
      .attr(
        "stroke-dashoffset",
        length
      );


    routeSegments.push({
      path: segment,
      length
    });

  }


  // Dots

  routeLayer
    .selectAll(
      ".route-point"
    )
    .data(
      projectedStops
    )
    .join("circle")
    .attr(
      "class",
      "route-point"
    )
    .attr(
      "cx",
      d => d.x
    )
    .attr(
      "cy",
      d => d.y
    )
    .attr(
      "r",
      5
    )
    .style(
      "opacity",
      0
    );


  // Labels

  routeLayer
    .selectAll(
      ".route-label"
    )
    .data(
      projectedStops
    )
    .join("text")
    .attr(
      "class",
      "route-label"
    )
    .attr(
      "x",
      d => d.x + 9
    )
    .attr(
      "y",
      d => d.y - 8
    )
    .text(
      d => d.name
    )
    .style(
      "opacity",
      0
    );

})
.catch(error => {

  console.error(
    "Coffee map error:",
    error
  );

});


// ------------------------------------
// SCROLL
// ------------------------------------

const journeySteps =
  document.querySelectorAll(
    ".journey-step"
  );

const journeyWord =
  document.querySelector(
    "#journey-word"
  );

const journeyPlace =
  document.querySelector(
    "#journey-place"
  );


function updateCoffeeJourney(
  stepIndex
) {

  if (
    !routeSegments.length
  ) {
    return;
  }


  routeSegments.forEach(
    (segment, i) => {

      segment.path
        .interrupt()
        .transition()
        .duration(
          700
        )
        .attr(
          "stroke-dashoffset",
          i < stepIndex
            ? 0
            : segment.length
        );

    }
  );


  routeLayer
    .selectAll(
      ".route-point"
    )
    .interrupt()
    .transition()
    .duration(
      400
    )
    .style(
      "opacity",
      (_, i) =>
        i <= stepIndex
          ? 1
          : 0
    );


  routeLayer
    .selectAll(
      ".route-label"
    )
    .interrupt()
    .transition()
    .duration(
      400
    )
    .style(
      "opacity",
      (_, i) =>
        i <= stepIndex
          ? 1
          : 0
    );


  journeyWord.textContent =
    coffeeStops[
      stepIndex
    ].word;

  journeyPlace.textContent =
    coffeeStops[
      stepIndex
    ].name;


  if (
    stepIndex === 0
  ) {

    journeyWord.style.fontFamily =
      '"Noto Naskh Arabic", serif';

  }

  else {

    journeyWord.style.fontFamily =
      '"Instrument Serif", serif';

  }

}


const journeyObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(
        entry => {

          if (
            entry.isIntersecting &&
            entry.intersectionRatio >
              0.55
          ) {

            const stepIndex =
              Number(
                entry
                  .target
                  .dataset
                  .step
              );


            updateCoffeeJourney(
              stepIndex
            );

          }

        }
      );

    },

    {
      threshold: [
        0.55
      ]
    }
  );


journeySteps.forEach(
  step => {

    journeyObserver.observe(
      step
    );

  }
);



// ====================================
// ORANGE — ARABIC AS A BRIDGE
// ====================================


// ------------------------------------
// DATA
// ------------------------------------

const orangeStops = [

  {
    name: "Sanskrit",
    word: "nāraṅga",
    lon: 77.2,
    lat: 28.6
  },

  {
    name: "Persian",
    word: "nārang",
    lon: 51.4,
    lat: 35.7
  },

  {
    name: "Arabic",
    word: "نارنج",
    lon: 44.5,
    lat: 31.5
  },

  {
    name: "Hispanic Arabic",
    word: "naranǧa",
    lon: -4.8,
    lat: 37.9
  },

  {
    name: "Spanish",
    word: "naranja",
    lon: -3.7,
    lat: 40.4
  }

];


// ------------------------------------
// SVG
// ------------------------------------

const orangeSvg =
  d3.select(
    "#orange-map"
  );

const orangeNode =
  orangeSvg.node();

const orangeWidth =
  orangeNode.clientWidth;

const orangeHeight =
  orangeNode.clientHeight;


orangeSvg
  .attr(
    "viewBox",
    `0 0 ${orangeWidth} ${orangeHeight}`
  )
  .attr(
    "preserveAspectRatio",
    "xMidYMid meet"
  );


// ------------------------------------
// PROJECTION
// ------------------------------------

const orangeProjection =
  d3
    .geoNaturalEarth1()
    .center([
      35,
      31
    ])
    .scale(
      orangeWidth * 0.42
    )
    .translate([
      orangeWidth / 2,
      orangeHeight / 2
    ]);


const orangeGeoPath =
  d3.geoPath(
    orangeProjection
  );


const orangeMapLayer =
  orangeSvg.append("g");

const orangeRouteLayer =
  orangeSvg.append("g");


let orangeProjectedStops = [];
let orangeRouteSegments = [];


// ------------------------------------
// LOAD MAP
// ------------------------------------

d3.json(
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
)
.then(world => {

  const countries =
    topojson.feature(
      world,
      world.objects.countries
    );


  orangeMapLayer
    .selectAll("path")
    .data(
      countries.features
    )
    .join("path")
    .attr(
      "class",
      "orange-land"
    )
    .attr(
      "d",
      orangeGeoPath
    );


  orangeProjectedStops =
    orangeStops.map(
      stop => {

        const [x, y] =
          orangeProjection([
            stop.lon,
            stop.lat
          ]);

        return {
          ...stop,
          x,
          y
        };

      }
    );


  const orangeLineGenerator =
    d3
      .line()
      .curve(
        d3.curveCatmullRom.alpha(
          0.5
        )
      )
      .x(
        d => d.x
      )
      .y(
        d => d.y
      );


  for (
    let i = 0;
    i <
    orangeProjectedStops.length - 1;
    i++
  ) {

    const segmentData = [
      orangeProjectedStops[i],
      orangeProjectedStops[
        i + 1
      ]
    ];


    const segment =
      orangeRouteLayer
        .append("path")
        .datum(
          segmentData
        )
        .attr(
          "class",
          "orange-route"
        )
        .attr(
          "d",
          orangeLineGenerator
        );


    const length =
      segment
        .node()
        .getTotalLength();


    segment
      .attr(
        "stroke-dasharray",
        `${length} ${length}`
      )
      .attr(
        "stroke-dashoffset",
        length
      );


    orangeRouteSegments.push({
      path: segment,
      length
    });

  }


  // Dots

  orangeRouteLayer
    .selectAll(
      ".orange-point"
    )
    .data(
      orangeProjectedStops
    )
    .join("circle")
    .attr(
      "class",
      "orange-point"
    )
    .attr(
      "cx",
      d => d.x
    )
    .attr(
      "cy",
      d => d.y
    )
    .attr(
      "r",
      5
    )
    .style(
      "opacity",
      0
    );


  // Labels

  orangeRouteLayer
    .selectAll(
      ".orange-label"
    )
    .data(
      orangeProjectedStops
    )
    .join("text")
    .attr(
      "class",
      "orange-label"
    )
    .attr(
      "x",
      d => {

        if (
          d.name === "Arabic"
        ) {
          return d.x + 16;
        }

        return d.x + 10;

      }
    )
    .attr(
  "x",
  d => {

    if (d.name === "Arabic") {
      return d.x;
    }

    return d.x + 10;

  }
)
.attr(
  "y",
  d => {

    if (d.name === "Arabic") {
      return d.y - 22;
    }

    if (d.name === "Hispanic Arabic") {
      return d.y + 24;
    }

    if (d.name === "Spanish") {
      return d.y - 14;
    }

    if (d.name === "Persian") {
      return d.y - 12;
    }

    if (d.name === "Sanskrit") {
      return d.y - 12;
    }

    return d.y - 10;

  }
)
.attr(
  "text-anchor",
  d =>
    d.name === "Arabic"
      ? "middle"
      : "start"
)
.text(
  d => d.name
)
.style(
  "opacity",
  0
);

})
.catch(error => {

  console.error(
    "Orange map error:",
    error
  );

});


// ------------------------------------
// SCROLL
// ------------------------------------

const orangeSteps =
  document.querySelectorAll(
    ".orange-step"
  );

const orangeWord =
  document.querySelector(
    "#orange-word"
  );

const orangeLanguage =
  document.querySelector(
    "#orange-language"
  );


function updateOrangeJourney(
  stepIndex
) {

  if (
    !orangeRouteSegments.length
  ) {
    return;
  }


  orangeRouteSegments.forEach(
    (segment, i) => {

      segment.path
        .interrupt()
        .transition()
        .duration(
          750
        )
        .attr(
          "stroke-dashoffset",
          i < stepIndex
            ? 0
            : segment.length
        );

    }
  );


  orangeRouteLayer
    .selectAll(
      ".orange-point"
    )
    .interrupt()
    .transition()
    .duration(
      400
    )
    .style(
      "opacity",
      (_, i) =>
        i <= stepIndex
          ? 1
          : 0
    );


  orangeRouteLayer
    .selectAll(
      ".orange-label"
    )
    .interrupt()
    .transition()
    .duration(
      400
    )
    .style(
      "opacity",
      (_, i) =>
        i <= stepIndex
          ? 1
          : 0
    );


  orangeWord.textContent =
    orangeStops[
      stepIndex
    ].word;

  orangeLanguage.textContent =
    orangeStops[
      stepIndex
    ].name;


  if (
    stepIndex === 2
  ) {

    orangeWord
      .classList
      .add(
        "orange-arabic"
      );

  }

  else {

    orangeWord
      .classList
      .remove(
        "orange-arabic"
      );

  }

}


const orangeObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(
        entry => {

          if (
            entry.isIntersecting &&
            entry.intersectionRatio >
              0.55
          ) {

            const stepIndex =
              Number(
                entry
                  .target
                  .dataset
                  .orangeStep
              );


            updateOrangeJourney(
              stepIndex
            );

          }

        }
      );

    },

    {
      threshold: [
        0.55
      ]
    }
  );


orangeSteps.forEach(
  step => {

    orangeObserver.observe(
      step
    );

  }
);



// ====================================
// ARABIC → TURKISH TRANSFORMATIONS
// ====================================

const transformExamples = [

  {
    arabic: "معلوم",
    translit: "maʿlūm",
    turkish: "malum",
    score:
      "1.00 written-form similarity"
  },

  {
    arabic: "كتاب",
    translit: "kitāb",
    turkish: "kitap",
    score:
      "0.80 written-form similarity"
  },

  {
    arabic: "وقت",
    translit: "waqt",
    turkish: "vakit",
    score:
      "0.44 written-form similarity"
  },

  {
    arabic: "جواب",
    translit: "jawāb",
    turkish: "cevap",
    score:
      "0.20 written-form similarity"
  }

];


const transformExample =
  document.querySelector(
    "#transform-example"
  );

const transformArabic =
  document.querySelector(
    "#transform-arabic"
  );

const transformTranslit =
  document.querySelector(
    "#transform-translit"
  );

const transformTurkish =
  document.querySelector(
    "#transform-turkish"
  );

const transformScore =
  document.querySelector(
    "#transform-score"
  );

const transformSteps =
  document.querySelectorAll(
    ".transform-step"
  );


let currentTransformStep =
  0;

let transformTimer =
  null;


function renderTransformation(
  stepIndex
) {

  const example =
    transformExamples[
      stepIndex
    ];


  transformArabic.textContent =
    example.arabic;

  transformTranslit.textContent =
    example.translit;

  transformTurkish.textContent =
    example.turkish;

  transformScore.textContent =
    example.score;

}


function updateTransformation(
  stepIndex
) {

  if (
    stepIndex ===
    currentTransformStep
  ) {
    return;
  }


  currentTransformStep =
    stepIndex;


  if (
    transformTimer
  ) {

    clearTimeout(
      transformTimer
    );

  }


  transformExample
    .classList
    .add(
      "is-changing"
    );


  transformTimer =
    setTimeout(
      () => {

        renderTransformation(
          stepIndex
        );


        requestAnimationFrame(
          () => {

            transformExample
              .classList
              .remove(
                "is-changing"
              );

          }
        );

      },

      260
    );

}


const transformObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(
        entry => {

          if (
            entry.isIntersecting &&
            entry.intersectionRatio >=
              0.60
          ) {

            const stepIndex =
              Number(
                entry
                  .target
                  .dataset
                  .transformStep
              );


            updateTransformation(
              stepIndex
            );

          }

        }
      );

    },

    {
      threshold: [
        0.60
      ]
    }
  );


transformSteps.forEach(
  step => {

    transformObserver.observe(
      step
    );

  }
);


renderTransformation(0);



// ====================================
// SPANISH AL- TRANSFORMATIONS
// ====================================

const articleExamples = [

  {
    arabic: "المخزن",
    translit: "al-maḵzan",
    prefix: "al",
    rest: "macén",
    label:
      "Arabic article visible as al-"
  },

  {
    arabic: "القصر",
    translit: "al-qaṣr",
    prefix: "al",
    rest: "cázar",
    label:
      "Arabic article visible as al-"
  },

  {
    arabic: "القطن",
    translit: "al-quṭn",
    prefix: "al",
    rest: "godón",
    label:
      "Arabic article visible as al-"
  },

  {
    arabic: "السكر",
    translit: "as-sukkar",
    prefix: "a",
    rest: "zúcar",
    label:
      "Article assimilated rather than preserved as al-"
  }

];


const articleStage =
  document.querySelector(
    "#article-stage"
  );

const articleArabic =
  document.querySelector(
    "#article-arabic"
  );

const articleTranslit =
  document.querySelector(
    "#article-translit"
  );

const articlePrefix =
  document.querySelector(
    "#article-prefix"
  );

const articleRest =
  document.querySelector(
    "#article-rest"
  );

const articleLabel =
  document.querySelector(
    ".article-label"
  );

const articleSteps =
  document.querySelectorAll(
    ".article-step"
  );


let currentArticleStep =
  0;

let articleTimer =
  null;


function renderArticleExample(
  stepIndex
) {

  const example =
    articleExamples[
      stepIndex
    ];


  articleArabic.textContent =
    example.arabic;

  articleTranslit.textContent =
    example.translit;

  articlePrefix.textContent =
    example.prefix;

  articleRest.textContent =
    example.rest;

  articleLabel.textContent =
    example.label;

}


function updateArticleExample(
  stepIndex
) {

  if (
    stepIndex ===
    currentArticleStep
  ) {
    return;
  }


  currentArticleStep =
    stepIndex;


  if (
    articleTimer
  ) {

    clearTimeout(
      articleTimer
    );

  }


  articleStage
    .classList
    .add(
      "is-changing"
    );


  articleTimer =
    setTimeout(
      () => {

        renderArticleExample(
          stepIndex
        );


        requestAnimationFrame(
          () => {

            articleStage
              .classList
              .remove(
                "is-changing"
              );

          }
        );

      },

      250
    );

}


const articleObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(
        entry => {

          if (
            entry.isIntersecting &&
            entry.intersectionRatio >=
              0.60
          ) {

            const stepIndex =
              Number(
                entry
                  .target
                  .dataset
                  .articleStep
              );


            updateArticleExample(
              stepIndex
            );

          }

        }
      );

    },

    {
      threshold: [
        0.60
      ]
    }
  );


articleSteps.forEach(
  step => {

    articleObserver.observe(
      step
    );

  }
);


renderArticleExample(0);



// ====================================
// WRITTEN-FORM SIMILARITY RANKING
// ====================================

d3.csv(
  "arabic_turkish_spanish_words_v1.csv"
)
.then(rawData => {


  // ------------------------------------
  // PREP DATA
  // ------------------------------------

  const similarityData =
    rawData
      .filter(
        d => {

          const rawScore =
            String(
              d.written_similarity_normalized ||
              ""
            ).trim();

          const score =
            Number(
              rawScore
            );


          return (
            d.route ===
              "Arabic → Turkish" &&

            d.turkish &&

            d.arabic_source_form &&

            d.arabic_source_translit &&

            rawScore !== "" &&

            Number.isFinite(
              score
            )
          );

        }
      )
      .map(
        (d, i) => ({

          arabic:
            d.arabic_source_form,

          translit:
            d.arabic_source_translit,

          turkish:
            d.turkish,

          score:
            Number(
              d.written_similarity_normalized
            ),

          meaning:
            d.meaning_en,

          category:
            d.category,

          route:
            d.route,

          originalIndex:
            i

        })
      );


  console.log(
    "Arabic → Turkish similarity rows:",
    similarityData
  );


  if (
    !similarityData.length
  ) {

    console.warn(
      "No similarity rows were found."
    );

    return;

  }


  // ------------------------------------
  // SVG
  // ------------------------------------

  const simSvg =
    d3.select(
      "#similarity-chart"
    );

  const simNode =
    simSvg.node();


  if (
    !simNode
  ) {

    console.warn(
      "#similarity-chart was not found."
    );

    return;

  }


  simSvg
    .selectAll("*")
    .remove();


  const simWidth =
    simNode.clientWidth ||
    1000;

  const simHeight =
    simNode.clientHeight ||
    660;


  simSvg
    .attr(
      "viewBox",
      `0 0 ${simWidth} ${simHeight}`
    )
    .attr(
      "preserveAspectRatio",
      "xMidYMid meet"
    );


  const simMargin = {

    top: 40,
    right: 90,
    bottom: 55,
    left: 70

  };


  const simInnerWidth =
    simWidth -
    simMargin.left -
    simMargin.right;


  const simInnerHeight =
    simHeight -
    simMargin.top -
    simMargin.bottom;


  const simG =
    simSvg
      .append("g")
      .attr(
        "transform",
        `translate(${simMargin.left}, ${simMargin.top})`
      );


  // ------------------------------------
  // X SCALE
  // ------------------------------------

  const simX =
    d3
      .scaleLinear()
      .domain([
        0,
        1
      ])
      .range([
        250,
        simInnerWidth - 120
      ]);


  // ------------------------------------
  // INITIAL Y
  // ------------------------------------

  const simY =
    d3
      .scalePoint()
      .domain(
        similarityData.map(
          d =>
            d.originalIndex
        )
      )
      .range([
        25,
        simInnerHeight - 35
      ])
      .padding(
        0.5
      );


  // ------------------------------------
  // ROWS
  // ------------------------------------

  const simRows =
    simG
      .selectAll(
        ".sim-row"
      )
      .data(
        similarityData,
        d =>
          d.turkish
      )
      .join("g")
      .attr(
        "class",
        "sim-row"
      )
      .attr(
        "transform",
        d =>
          `translate(0, ${simY(d.originalIndex)})`
      );


  // Arabic

  simRows
    .append("text")
    .attr(
      "class",
      "sim-arabic"
    )
    .attr(
      "x",
      0
    )
    .attr(
      "y",
      7
    )
    .text(
      d => d.arabic
    );


  // Transliteration

  simRows
    .append("text")
    .attr(
      "class",
      "sim-translit"
    )
    .attr(
      "x",
      70
    )
    .attr(
      "y",
      6
    )
    .text(
      d => d.translit
    );


  // Connector

  simRows
    .append("line")
    .attr(
      "class",
      "sim-line"
    )
    .attr(
      "x1",
      180
    )
    .attr(
      "x2",
      d =>
        simX(
          d.score
        )
    )
    .attr(
      "y1",
      0
    )
    .attr(
      "y2",
      0
    );


  // Turkish

  simRows
    .append("text")
    .attr(
      "class",
      "sim-turkish"
    )
    .attr(
      "x",
      d =>
        simX(
          d.score
        ) + 12
    )
    .attr(
      "y",
      7
    )
    .text(
      d => d.turkish
    );


  // Score

  simRows
    .append("text")
    .attr(
      "class",
      "sim-score"
    )
    .attr(
      "x",
      d =>
        simX(
          d.score
        ) + 12
    )
    .attr(
      "y",
      24
    )
    .text(
      d =>
        d.score.toFixed(
          2
        )
    );


  // ------------------------------------
  // AXIS
  // ------------------------------------

  const simAxis =
    d3
      .axisBottom(
        simX
      )
      .ticks(
        5
      )
      .tickFormat(
        d3.format(
          ".1f"
        )
      );


  const simAxisGroup =
    simG
      .append("g")
      .attr(
        "class",
        "sim-axis"
      )
      .attr(
        "transform",
        `translate(0, ${simInnerHeight})`
      )
      .call(
        simAxis
      )
      .style(
        "opacity",
        0
      );


  // ------------------------------------
  // SORTED POSITIONS
  // ------------------------------------

  const sorted =
    [
      ...similarityData
    ]
      .sort(
        (a, b) =>
          d3.descending(
            a.score,
            b.score
          )
      );


  const rankedY =
    d3
      .scalePoint()
      .domain(
        sorted.map(
          d =>
            d.turkish
        )
      )
      .range([
        25,
        simInnerHeight - 35
      ])
      .padding(
        0.5
      );


  // ------------------------------------
  // RESET
  // ------------------------------------

  function resetSimilarityStyling() {

    simRows
      .interrupt()
      .style(
        "opacity",
        1
      );


    simRows
      .select(
        ".sim-line"
      )
      .classed(
        "highlight",
        false
      );

  }


  // ------------------------------------
  // STATES
  // ------------------------------------

  function updateSimilarity(
    stepIndex
  ) {

    resetSimilarityStyling();


    if (
      stepIndex === 0
    ) {

      simRows
        .transition()
        .duration(
          750
        )
        .ease(
          d3.easeCubicInOut
        )
        .attr(
          "transform",
          d =>
            `translate(0, ${simY(d.originalIndex)})`
        );


      simAxisGroup
        .transition()
        .duration(
          400
        )
        .style(
          "opacity",
          0
        );


      return;

    }


    // Ranked view

    simRows
      .transition()
      .duration(
        900
      )
      .ease(
        d3.easeCubicInOut
      )
      .attr(
        "transform",
        d =>
          `translate(0, ${rankedY(d.turkish)})`
      );


    simAxisGroup
      .transition()
      .duration(
        600
      )
      .style(
        "opacity",
        1
      );


    // Higher similarity

    if (
      stepIndex === 2
    ) {

      simRows
        .style(
          "opacity",
          d =>
            d.score >= 0.80
              ? 1
              : 0.2
        );


      simRows
        .select(
          ".sim-line"
        )
        .classed(
          "highlight",
          d =>
            d.score >= 0.80
        );

    }


    // Lower similarity

    if (
      stepIndex === 3
    ) {

      simRows
        .style(
          "opacity",
          d =>
            d.score <= 0.44
              ? 1
              : 0.2
        );


      simRows
        .select(
          ".sim-line"
        )
        .classed(
          "highlight",
          d =>
            d.score <= 0.44
        );

    }

  }


  // ------------------------------------
  // OBSERVER
  // ------------------------------------

  const similaritySteps =
    document.querySelectorAll(
      ".similarity-step"
    );


  const similarityObserver =
    new IntersectionObserver(
      entries => {

        entries.forEach(
          entry => {

            if (
              entry.isIntersecting &&
              entry.intersectionRatio >=
                0.60
            ) {

              const stepIndex =
                Number(
                  entry
                    .target
                    .dataset
                    .simStep
                );


              updateSimilarity(
                stepIndex
              );

            }

          }
        );

      },

      {
        threshold: [
          0.60
        ]
      }
    );


  similaritySteps.forEach(
    step => {

      similarityObserver.observe(
        step
      );

    }
  );


  updateSimilarity(0);

})
.catch(error => {

  console.error(
    "Error loading similarity CSV:",
    error
  );

});



// ====================================
// INTERACTIVE WORD UNIVERSE
// ====================================

d3.csv(
  "arabic_turkish_spanish_words_v1.csv"
)
.then(rawData => {


  // ------------------------------------
  // CLEAN DATA
  // ------------------------------------

  const wordData =
    rawData
      .filter(
        d =>
          d.arabic_modern ||
          d.arabic_source_form ||
          d.turkish ||
          d.spanish
      )
      .map(
        (d, i) => ({

          id: i,

          meaning:
            d.meaning_en ||
            "",

          arabic:
            d.arabic_modern ||
            d.arabic_source_form ||
            "",

          translit:
            d.arabic_modern_translit ||
            d.arabic_source_translit ||
            "",

          turkish:
            d.turkish ||
            "",

          spanish:
            d.spanish ||
            "",

          route:
            d.route ||
            "",

          source:
            d.source_language ||
            "",

          category:
            d.category ||
            "",

          relationship:
            d.relationship_type ||
            ""

        })
      );


  console.log(
    "Word universe rows:",
    wordData
  );


  // ------------------------------------
  // ELEMENTS
  // ------------------------------------

  const list =
    d3.select(
      "#word-universe-list"
    );

  const detailPanel =
    document.querySelector(
      "#word-detail"
    );

  const filterButtons =
    document.querySelectorAll(
      ".word-filter"
    );

  const wordSearch =
    document.querySelector(
      "#word-search"
    );


  // ------------------------------------
  // STATE
  // ------------------------------------

  let activeWordFilter =
    "all";

  let wordSearchTerm =
    "";


  // ------------------------------------
  // DRAW WORDS
  // ------------------------------------

  function drawWords(
    data
  ) {

    const rows =
      list
        .selectAll(
          ".word-row"
        )
        .data(
          data,
          d => d.id
        );


    rows
      .exit()
      .transition()
      .duration(
        250
      )
      .style(
        "opacity",
        0
      )
      .remove();


    const enter =
      rows
        .enter()
        .append(
          "div"
        )
        .attr(
          "class",
          "word-row"
        )
        .style(
          "opacity",
          0
        );


    enter
      .append(
        "div"
      )
      .attr(
        "class",
        "universe-arabic"
      );


    enter
      .append(
        "div"
      )
      .attr(
        "class",
        "universe-turkish"
      );


    enter
      .append(
        "div"
      )
      .attr(
        "class",
        "universe-spanish"
      );


    enter
      .append(
        "div"
      )
      .attr(
        "class",
        "universe-meaning"
      );


    const merged =
      enter.merge(
        rows
      );


    merged
      .select(
        ".universe-arabic"
      )
      .html(
        d =>
          d.arabic
            ? d.arabic
            : `<span class="word-missing">—</span>`
      );


    merged
      .select(
        ".universe-turkish"
      )
      .html(
        d =>
          d.turkish
            ? d.turkish
            : `<span class="word-missing">—</span>`
      );


    merged
      .select(
        ".universe-spanish"
      )
      .html(
        d =>
          d.spanish
            ? d.spanish
            : `<span class="word-missing">—</span>`
      );


    merged
      .select(
        ".universe-meaning"
      )
      .text(
        d => d.meaning
      );


    // Hover

    merged
      .on(
        "mouseenter",
        function() {

          list.classed(
            "has-hover",
            true
          );


          d3.select(
            this
          )
            .classed(
              "is-hovered",
              true
            );

        }
      )


      .on(
        "mouseleave",
        function() {

          list.classed(
            "has-hover",
            false
          );


          d3.select(
            this
          )
            .classed(
              "is-hovered",
              false
            );

        }
      )


      // Detail panel

      .on(
        "click",
        function(
          event,
          d
        ) {

          openWordDetail(
            d
          );

        }
      );


    merged
      .transition()
      .duration(
        400
      )
      .style(
        "opacity",
        1
      );

  }


  // ------------------------------------
  // NORMALIZE SEARCH
  // ------------------------------------

  function normalizeSearchText(
    value
  ) {

    return (
      value ||
      ""
    )
      .toLocaleLowerCase()
      .normalize(
        "NFD"
      )
      .replace(
        /[\u0300-\u036f]/g,
        ""
      );

  }


  // ------------------------------------
  // FILTER DATA
  // ------------------------------------

  function getFilteredWords() {

    let filtered =
      [
        ...wordData
      ];


    // -----------------------
    // DIRECT ARABIC → TURKISH
    // -----------------------

    if (
      activeWordFilter ===
      "arabic-turkish"
    ) {

      filtered =
        filtered.filter(
          d =>
            d.route ===
            "Arabic → Turkish"
        );

    }


    // -----------------------
    // THROUGH HISPANIC ARABIC
    // -----------------------

    if (
      activeWordFilter ===
      "hispanic-arabic"
    ) {

      filtered =
        filtered.filter(
          d =>
            (
              d.route ||
              ""
            )
              .includes(
                "Hispanic Arabic"
              )
        );

    }


    // -----------------------
    // ARABIC AS A BRIDGE
    // -----------------------

    if (
      activeWordFilter ===
      "arabic-bridge"
    ) {

      filtered =
        filtered.filter(
          d => {

            const route =
              d.route ||
              "";

            const source =
              d.source ||
              "";


            return (
              source &&
              source !==
                "Arabic" &&
              route.includes(
                "Arabic"
              )
            );

          }
        );

    }


    // -----------------------
    // APPEARS IN ALL THREE
    // -----------------------

    if (
      activeWordFilter ===
      "both"
    ) {

      filtered =
        filtered.filter(
          d =>
            d.arabic &&
            d.turkish &&
            d.spanish
        );

    }


    // -----------------------
    // SEARCH
    // -----------------------

    if (
      wordSearchTerm
    ) {

      const query =
        normalizeSearchText(
          wordSearchTerm
        );


      filtered =
        filtered.filter(
          d => {

            const searchableText =
              [
                d.meaning,
                d.arabic,
                d.translit,
                d.turkish,
                d.spanish,
                d.route,
                d.source,
                d.category
              ]
                .map(
                  normalizeSearchText
                )
                .join(
                  " "
                );


            return (
              searchableText
                .includes(
                  query
                )
            );

          }
        );

    }


    return filtered;

  }


  // ------------------------------------
  // UPDATE
  // ------------------------------------

  function updateWordUniverse() {

    const filtered =
      getFilteredWords();


    drawWords(
      filtered
    );

  }


  // ------------------------------------
  // FILTER BUTTON EVENTS
  // ------------------------------------

  filterButtons.forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          filterButtons.forEach(
            btn => {

              btn
                .classList
                .remove(
                  "active"
                );

            }
          );


          button
            .classList
            .add(
              "active"
            );


          activeWordFilter =
            button
              .dataset
              .filter;


          updateWordUniverse();

        }
      );

    }
  );


  // ------------------------------------
  // SEARCH EVENT
  // ------------------------------------

  if (
    wordSearch
  ) {

    wordSearch.addEventListener(
      "input",
      event => {

        wordSearchTerm =
          event
            .target
            .value
            .trim();


        updateWordUniverse();

      }
    );

  }


  // ------------------------------------
  // DETAIL ELEMENTS
  // ------------------------------------

  const detailArabic =
    document.querySelector(
      "#detail-arabic"
    );

  const detailMeaning =
    document.querySelector(
      "#detail-meaning"
    );

  const detailTurkish =
    document.querySelector(
      "#detail-turkish"
    );

  const detailSpanish =
    document.querySelector(
      "#detail-spanish"
    );

  const detailSource =
    document.querySelector(
      "#detail-source"
    );

  const detailRoute =
    document.querySelector(
      "#detail-route"
    );

  const detailCategory =
    document.querySelector(
      "#detail-category"
    );


  // ------------------------------------
  // DETAIL PANEL
  // ------------------------------------

  function displayValue(
    value
  ) {

    return (
      value ||
      "—"
    );

  }


  function openWordDetail(
    d
  ) {

    detailArabic.textContent =
      displayValue(
        d.arabic
      );

    detailMeaning.textContent =
      displayValue(
        d.meaning
      );

    detailTurkish.textContent =
      displayValue(
        d.turkish
      );

    detailSpanish.textContent =
      displayValue(
        d.spanish
      );

    detailSource.textContent =
      displayValue(
        d.source
      );

    detailRoute.textContent =
      displayValue(
        d.route
      );

    detailCategory.textContent =
      displayValue(
        d.category
      );


    detailPanel
      .classList
      .add(
        "open"
      );

  }


  // ------------------------------------
  // CLOSE DETAIL PANEL
  // ------------------------------------

  const detailClose =
    document.querySelector(
      "#word-detail-close"
    );


  if (
    detailClose
  ) {

    detailClose.addEventListener(
      "click",
      () => {

        detailPanel
          .classList
          .remove(
            "open"
          );

      }
    );

  }


  window.addEventListener(
    "keydown",
    event => {

      if (
        event.key ===
        "Escape"
      ) {

        detailPanel
          .classList
          .remove(
            "open"
          );

      }

    }
  );


  // ------------------------------------
  // INITIAL DRAW
  // ------------------------------------

  drawWords(
    wordData
  );

})
.catch(error => {

  console.error(
    "Error loading word universe CSV:",
    error
  );

});

// ====================================
// WORD NETWORK
// ====================================

d3.csv(
  "arabic_turkish_spanish_words_v1.csv"
)
.then(rawData => {

  const svg =
    d3.select("#word-network");

  const svgNode =
    svg.node();

  if (!svgNode) {
    return;
  }


  const width =
    svgNode.clientWidth || 1200;

  const height =
    svgNode.clientHeight || 760;


  svg
    .attr(
      "viewBox",
      `0 0 ${width} ${height}`
    )
    .attr(
      "preserveAspectRatio",
      "xMidYMid meet"
    );


  // ------------------------------------
  // BUILD NODES + LINKS
  // ------------------------------------

  const nodes = [];
  const links = [];

  const nodeMap =
    new Map();


  function addNode(
    id,
    label,
    type
  ) {

    if (!nodeMap.has(id)) {

      const item = {
        id,
        label,
        type
      };

      nodeMap.set(
        id,
        item
      );

      nodes.push(
        item
      );

    }

    return nodeMap.get(id);

  }


  rawData.forEach(
    (d, index) => {

      const meaning =
        d.meaning_en ||
        `word-${index}`;


      const wordId =
        `word-${index}`;


      const wordNode =
  addNode(
    wordId,
    meaning,
    "word"
  );


wordNode.arabic =
  d.arabic_modern ||
  d.arabic_source_form ||
  "";

wordNode.turkish =
  d.turkish || "";

wordNode.spanish =
  d.spanish || "";

wordNode.route =
  d.route || "";

      const route =
        (
          d.route ||
          ""
        )
          .split("→")
          .map(
            part =>
              part.trim()
          )
          .filter(
            Boolean
          );


      route.forEach(
        languageName => {

          const languageId =
            `language-${languageName}`;


          addNode(
            languageId,
            languageName,
            "language"
          );


          links.push({
            source: wordId,
            target: languageId
          });

        }
      );

    }
  );

// ------------------------------------
// TOOLTIP ELEMENTS
// ------------------------------------

const networkTooltip =
  document.querySelector(
    "#network-tooltip"
  );

const tooltipMeaning =
  document.querySelector(
    "#network-tooltip-meaning"
  );

const tooltipArabic =
  document.querySelector(
    "#network-tooltip-arabic"
  );

const tooltipTurkish =
  document.querySelector(
    "#network-tooltip-turkish"
  );

const tooltipSpanish =
  document.querySelector(
    "#network-tooltip-spanish"
  );
const tooltipRoute =
  document.querySelector(
    "#network-tooltip-route"
  );

  // ------------------------------------
  // COUNT CONNECTIONS
  // ------------------------------------

  const degreeMap =
    new Map();


  links.forEach(
    link => {

      degreeMap.set(
        link.source,
        (
          degreeMap.get(
            link.source
          ) || 0
        ) + 1
      );


      degreeMap.set(
        link.target,
        (
          degreeMap.get(
            link.target
          ) || 0
        ) + 1
      );

    }
  );


  nodes.forEach(
    d => {

      d.degree =
        degreeMap.get(
          d.id
        ) || 0;

    }
  );


  // ------------------------------------
  // LANGUAGE NODE SIZE
  // ------------------------------------

  const languageNodes =
    nodes.filter(
      d =>
        d.type === "language"
    );


  const maxDegree =
    d3.max(
      languageNodes,
      d =>
        d.degree
    ) || 1;


  const languageRadius =
    d3
      .scaleSqrt()
      .domain([
        1,
        maxDegree
      ])
      .range([
        9,
        24
      ]);


  // ------------------------------------
  // FORCE SIMULATION
  // ------------------------------------

  const simulation =
    d3
      .forceSimulation(
        nodes
      )

      .force(
        "link",
        d3
          .forceLink(
            links
          )
          .id(
            d => d.id
          )
          .distance(
            95
          )
          .strength(
            0.7
          )
      )

      .force(
        "charge",
        d3
          .forceManyBody()
          .strength(
            d =>
              d.type === "language"
                ? -420
                : -85
          )
      )

      .force(
        "center",
        d3.forceCenter(
          width / 2,
          height / 2
        )
      )

      .force(
        "collision",
        d3
          .forceCollide()
          .radius(
            d =>
              d.type === "language"
                ? languageRadius(
                    d.degree
                  ) + 34
                : 20
          )
          .strength(
            0.9
          )
      );


  // ------------------------------------
  // LINKS
  // ------------------------------------

  const link =
    svg
      .append("g")
      .selectAll("line")
      .data(
        links
      )
      .join("line")
      .attr(
        "class",
        "network-link"
      );


  // ------------------------------------
  // NODE GROUPS
  // ------------------------------------

  const nodeGroup =
    svg
      .append("g")
      .selectAll(
        ".network-node"
      )
      .data(
        nodes
      )
      .join("g")
      .attr(
        "class",
        "network-node"
      );


  // Circles

  nodeGroup
    .append("circle")
    .attr(
      "class",
      d =>
        d.type === "language"
          ? "network-language"
          : "network-word"
    )
    .attr(
      "r",
      d =>
        d.type === "language"
          ? languageRadius(
              d.degree
            )
          : 5
    );


  // Labels

  nodeGroup
    .append("text")
    .attr(
      "class",
      d =>
        d.type === "language"
          ? "network-label language"
          : "network-label"
    )
    .attr(
      "x",
      d =>
        d.type === "language"
          ? languageRadius(
              d.degree
            ) + 8
          : 9
    )
    .attr(
      "y",
      4
    )
    .text(
      d => d.label
    );


  // ------------------------------------
  // HOVER
  // ------------------------------------

  nodeGroup
    .on(
      "mouseenter",
      function(
        event,
        hovered
      ) {

        const connected =
          new Set([
            hovered.id
          ]);

          // Show details for word nodes

if (
  hovered.type === "word" &&
  networkTooltip
) {

  tooltipMeaning.textContent =
    hovered.label;


  tooltipArabic.textContent =
  hovered.arabic || "—";

tooltipTurkish.textContent =
  hovered.turkish || "—";

tooltipSpanish.textContent =
  hovered.spanish || "—";


  tooltipRoute.textContent =
    hovered.route || "";


  networkTooltip
    .classList
    .add(
      "visible"
    );

}

        links.forEach(
          d => {

            const sourceId =
              d.source.id ||
              d.source;

            const targetId =
              d.target.id ||
              d.target;


            if (
              sourceId ===
              hovered.id
            ) {

              connected.add(
                targetId
              );

            }


            if (
              targetId ===
              hovered.id
            ) {

              connected.add(
                sourceId
              );

            }

          }
        );


        nodeGroup
          .classed(
            "network-faded",
            d =>
              !connected.has(
                d.id
              )
          );


        link
          .classed(
            "network-active",
            d => {

              const sourceId =
                d.source.id ||
                d.source;

              const targetId =
                d.target.id ||
                d.target;


              return (
                sourceId ===
                  hovered.id ||
                targetId ===
                  hovered.id
              );

            }
          )
          .style(
            "opacity",
            d => {

              const sourceId =
                d.source.id ||
                d.source;

              const targetId =
                d.target.id ||
                d.target;


              return (
                sourceId ===
                  hovered.id ||
                targetId ===
                  hovered.id
              )
                ? 1
                : 0.08;

            }
          );

      }
    )

    .on(
  "mouseleave",
  function() {

    if (
      networkTooltip
    ) {

      networkTooltip
        .classList
        .remove(
          "visible"
        );

    }


    nodeGroup
      .classed(
        "network-faded",
        false
      );


        link
          .classed(
            "network-active",
            false
          )
          .style(
            "opacity",
            null
          );

      }
    );


  // ------------------------------------
  // DRAG
  // ------------------------------------

  nodeGroup.call(

    d3
      .drag()

      .on(
        "start",
        (
          event,
          d
        ) => {

          if (
            !event.active
          ) {

            simulation
              .alphaTarget(
                0.3
              )
              .restart();

          }


          d.fx =
            d.x;

          d.fy =
            d.y;

        }
      )

      .on(
        "drag",
        (
          event,
          d
        ) => {

          d.fx =
            event.x;

          d.fy =
            event.y;

        }
      )

      .on(
        "end",
        (
          event,
          d
        ) => {

          if (
            !event.active
          ) {

            simulation
              .alphaTarget(
                0
              );

          }


          d.fx =
            null;

          d.fy =
            null;

        }
      )

  );


  // ------------------------------------
  // KEEP NODES IN FRAME
  // ------------------------------------

  function clamp(
    value,
    min,
    max
  ) {

    return Math.max(
      min,
      Math.min(
        max,
        value
      )
    );

  }


  simulation.on(
    "tick",
    () => {

      nodes.forEach(
        d => {

          d.x =
            clamp(
              d.x,
              55,
              width - 120
            );

          d.y =
            clamp(
              d.y,
              50,
              height - 50
            );

        }
      );


      link
        .attr(
          "x1",
          d => d.source.x
        )
        .attr(
          "y1",
          d => d.source.y
        )
        .attr(
          "x2",
          d => d.target.x
        )
        .attr(
          "y2",
          d => d.target.y
        );


      nodeGroup
        .attr(
          "transform",
          d =>
            `translate(${d.x}, ${d.y})`
        );

    }
  );

})
.catch(error => {

  console.error(
    "Error loading network data:",
    error
  );

});