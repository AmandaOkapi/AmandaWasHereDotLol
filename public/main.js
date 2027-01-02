console.log("hello world!")


let timer = 5

let x = 50;
let y = 100;
let spd = 2;
let radius = 7;
let score = 0;
let scores = [];
let firstVisit = false;
  let needsSave = false;

const STORAGE_KEY = "scores";
const earliestYear = 2027;

let gamePoints = {
      0: [],
      1: [],
      // :
      3: [],
      4: [],
      //
      6: [],
      7: [],
    };

class Point {
  constructor(x, y, worth, numChar, timeStamp, isOn = false) {
    this.x = x;
    this.y = y;
    this.worth = worth;
    this.isOn = isOn;
    this.numChar = numChar;
    this.timeStamp = timeStamp;
  }
}

const colours = {
  0: [255, 192, 203],  // pink
  1: [128, 0, 128],    // purple
  // :
  3: [255, 215, 0],    // gold
  4: [192, 192, 192],  // silver
  //
  6: [205, 127, 50],   // bronze
  7: [100, 100, 100],  // grey
};

const worths = {
  0: 1000,  // pink
  1: 750,    // purple
  // :
  3: 525,    // gold
  4: 400,  // silver
  //
  6: 200,   // bronze
  7: 1,  // grey
};

const digitLifespan = {
  0: 10 * 60 * 60 * 1000,   // tens of hours
  1: 60 * 60 * 1000,        // hours
  3: 10 * 60 * 1000,        // tens of minutes
  4: 60 * 1000,             // minutes
  6: 10 * 1000,             // tens of seconds
  7: 1000,                  // seconds (you didn't list 7, so I assumed 1 second)
};

let img;

function preload() {
  img = loadImage("Yellow_Firework_Transparent_PNG_Image.png");   // path relative to index.html
}


function setup() {
  createCanvas(800, 400);
  // Help blind or low-vision users understand your sketch
  describe("A new years eve countdown game. you can move a bottle of champagne to collect dots on the numbers");


  box = createElement("textarea", "");
  box.attribute("readonly", "");          // remove this line if players can type in it
  box.size(150, 80);
  box.style("resize", "none");            // hides the drag handle in the corner

  box.position(width - 150, 80);

  firstVisit = isNewUser();
  scores = loadScores();   // [] for a new user

  if (firstVisit) {
    let yearCnt = earliestYear;
    while (yearCnt <= new Date().getFullYear()) {
      saveScore(yearCnt, 0);
      yearCnt += 1;
    }
    scores = loadScores();
  }
  score = getScore(new Date().getFullYear())
  updateScoreBox();

  loadGamePoints();
}

function updateScoreBox() {
  const thisYear = new Date().getFullYear();
  const lines = [];
  lines.push("Scores:");
  for (let y = thisYear; y >= earliestYear; y--) {
    lines.push(`${y}: ${getScore(y)}`);
  }
  box.elt.value = lines.join("\n");
}

function draw() {

  background(24,36,74);

  fill(255, 255 , 255);
  image(img, 50, 100, 128, 128);
  image(img, 600, 220, 128, 128);

  textSize(15);
  text("Arrow keys to move", 75, 20)
  textAlign(CENTER, CENTER);
  textSize(100);
  const now = new Date();
  const newYear = new Date(now.getFullYear() + 1, 0, 1);
  const totalSeconds = Math.max(0, Math.ceil((newYear - now) / 1000));
  const d = Math.floor((totalSeconds / 3600) / 24);  
  const h = Math.floor((totalSeconds - (d*86400))/ 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");
  const formatted = `${pad(h)}:${pad(m)}:${pad(s)}`;
  text(d + " Days", width / 2, height / 4);
  textSize(100);

  let startX = 210;
  let startY =200;

  for (let i = 0; i < formatted.length; i++) {
    const charWidth = formatted[i] == ":" ? textWidth(formatted[i]) + 20 : textWidth(formatted[i]); 
    const charHeight = formatted[i] == ":" ? textWidth(formatted[i]) + 20 : textWidth(formatted[i]); 
    
    fill(255, 255 , 255);
    text(formatted[i], startX, startY);


    if (formatted[i] != ":" && (gamePoints[i].length != 0)) {
      if(gamePoints[i][0].numChar != formatted[i]) {
        gamePoints[i] = []
      } else if (Date.now() - gamePoints[i][0].timeStamp > digitLifespan[i]) {
        gamePoints[i] = [];   // same digit, but from an older occurrence
      }
    } 

    if (formatted[i] != ":" ) {
      if (gamePoints[i].length == 0) {
        const points = GetDotPlacements(formatted[i], startX, charHeight)
        for(const p of points) {
            fill(colours[i]);
            circle(p[0], p[1] + startY, 12);
            gamePoints[i].push(new Point(p[0], p[1] + startY, worths[i], formatted[i], (new Date()).getTime(), true))
          }
      } else {
        for (const gp of gamePoints[i]) {
          if (gp.isOn) {
            fill(colours[i]);
            circle(gp.x, gp.y, 12);
          }
        }
      }
    }
    startX += charWidth
  }
  PlayerMovement()
  CheckOverlap()
  textSize(50);
  fill(255, 255 , 255);

  text("Score: " +score, width/2, 300)
  saveScore(new Date().getFullYear(), score);
  updateScoreBox();
  if (needsSave) {
    saveGamePoints();
    needsSave = false;
  }
}

function CheckOverlap(){
  for(const gpList of Object.values(gamePoints)) {
    for (const gp of gpList) {
      if (gp.isOn){
        if(Math.sqrt(((gp.x - x)**2 + (gp.y - y)**2)) < radius) {
          gp.isOn = false;
          score += gp.worth;
          needsSave = true;
        }
      }
    }
  }
}

function PlayerMovement() {
    textSize(25);

    // Update x and y if an arrow key is pressed.
    let xDir = keyIsDown(RIGHT_ARROW) - keyIsDown(LEFT_ARROW)
    let yDir = keyIsDown(DOWN_ARROW) - keyIsDown(UP_ARROW)

    const mag = sqrt(xDir**2 + yDir**2)

    if (mag) {
      x += (xDir / mag) * spd;
      y += (yDir / mag) * spd;
    }
    // Style the circle.
    fill(255, 0 , 0);

  // Draw the circle at (x, y).
    text("🍾", x, y)
}

function GetDotPlacements(char, centerX, charHeight) {
  let returnPoints = []
  if (char == "0") {
    returnPoints.push([centerX, -5])
  } else   if (char == "1") {
    returnPoints.push([centerX -7, -10])
  } else   if (char == "2") {
    returnPoints.push([centerX, -18])
    returnPoints.push([centerX + 10, 10])
  } else   if (char == "3") {
    returnPoints.push([centerX, -26])
    returnPoints.push([centerX, 10])
  } else   if (char == "3") {
    returnPoints.push([centerX, -18])
    returnPoints.push([centerX + 12, 10])
  } else   if (char == "4") {
    returnPoints.push([centerX-3, -8])
  }  else   if (char == "5") {
    returnPoints.push([centerX, 8])
  } else   if (char == "6") {
    returnPoints.push([centerX, 8])
  } else   if (char == "7") {
    returnPoints.push([centerX -7, -24])
  } else   if (char == "8") {
    returnPoints.push([centerX, -25])
    returnPoints.push([centerX, 9])
  } else   if (char == "9") {
    returnPoints.push([centerX, -22])
  } 
  return returnPoints;
}

function loadScores() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];   // corrupted or missing data
  }
}


function saveScore(year, score) {
  const scores = loadScores();
  const entry = scores.find(s => s.year === String(year));

  if (entry) {
    if (score > entry.score) entry.score = score;   // keep the best for that year
  } else {
    scores.push({ year: String(year), score: score });
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

function getScore(year) {
  const entry = loadScores().find(s => s.year === String(year));
  return entry ? entry.score : 0;
}


function isNewUser() {
  return localStorage.getItem(STORAGE_KEY) === null;
}

function saveGamePoints() {
  localStorage.setItem("gamePoints", JSON.stringify(gamePoints));
}


function loadGamePoints() {
  try {
    const raw = JSON.parse(localStorage.getItem("gamePoints"));
    if (!raw) return;                         // new user, keep the empty lists

    for (const key of Object.keys(gamePoints)) {
      const list = raw[key];
      if (!Array.isArray(list)) continue;
      // turn plain objects back into Point instances
      gamePoints[key] = list.map(p => new Point(p.x, p.y, p.worth, p.numChar, p.timeStamp, p.isOn));
    }
  } catch (e) {
    // corrupted data: ignore it and start fresh
  }
}