console.log("hello world!")


let timer = 5

let x = 100;
let y = 100;
let spd = 2;

function setup() {
  createCanvas(800, 400);
  // Help blind or low-vision users understand your sketch
  describe("A 400 by 400 pixel gray canvas.");

}

function draw() {
    background(220);
    // Update x and y if an arrow key is pressed.

    let xDir = keyIsDown(RIGHT_ARROW) - keyIsDown(LEFT_ARROW)
    let yDir = keyIsDown(DOWN_ARROW) - keyIsDown(UP_ARROW) 

    x += xDir
    y += yDir

    // Style the circle.
    fill(0);

  // Draw the circle at (x, y).
    circle(x, y, 5);

  textAlign(CENTER, CENTER);
  textSize(100);
  const now = new Date();
  const newYear = new Date(now.getFullYear() + 1, 0, 1);
  const totalSeconds = Math.max(0, Math.ceil((newYear - now) / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");
  const formatted = `${pad(h)}:${pad(m)}:${pad(s)}`;
  text(formatted, width / 2, height / 2);
}