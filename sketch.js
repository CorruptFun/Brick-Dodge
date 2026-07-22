// LEGO Survival: Speed Ramp Edition! (With Touch Controls & High Scores!) 🧱🏃‍♂️💨

let bricks = [];
let hero;
let score = 0;
let highScore = 0;
let gameOver = false;
let speedMultiplier = 1.0; 
let lastTime = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // Load persistent high score from browser local storage
  highScore = int(localStorage.getItem("brickDodgeHighScore")) || 0;
  
  hero = new Hero();
  lastTime = millis(); 
  for (let i = 0; i < 15; i++) {
    bricks.push(new LegoBrick());
  }
}

function draw() {
  background(240); 
  
  if (!gameOver) {
    speedMultiplier += 0.0005; 

    if (millis() - lastTime > 1000) {
      score++;
      lastTime = millis();
      
      // Update high score immediately in local storage if beaten
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("brickDodgeHighScore", highScore);
      }
    }

    fill(100);
    rect(0, height - 50, width, 50);

    hero.update();
    hero.display();

    // Left display (Score & Speed)
    fill(0);
    textSize(28);
    textAlign(LEFT);
    text("Score: " + score, 20, 40);
    
    fill(120);
    textSize(16);
    text("Speed: " + nf(speedMultiplier, 1, 2) + "x", 20, 70);

    // Right display (All-time High Score)
    fill(100);
    textSize(18);
    textAlign(RIGHT);
    text("Personal Best: " + highScore, width - 20, 40);

    for (let b of bricks) {
      b.update(speedMultiplier);
      b.display();

      if (hero.hits(b)) {
        gameOver = true;
      }
    }
  } else {
    // Game Over screen
    fill(255, 0, 0);
    textAlign(CENTER);
    textSize(64);
    text("BUMPED! 💥", width / 2, height / 2 - 80);
    
    fill(0);
    textSize(32);
    text("Final Score: " + score, width / 2, height / 2 - 20);
    
    // Check if player broke the high score in this run
    if (score >= highScore && score > 0) {
      fill(218, 165, 32); // Gold color for new high score record
      textSize(28);
      text("🏆 NEW HIGH SCORE RECORD! 🏆", width / 2, height / 2 + 25);
    } else {
      fill(100);
      textSize(24);
      text("High Score to Beat: " + highScore, width / 2, height / 2 + 25);
    }
    
    fill(0);
    textSize(24);
    text("Speed Reached: " + nf(speedMultiplier, 1, 2) + "x", width / 2, height / 2 + 75);
    textSize(20);
    text("Touch screen or click to play again! 📱🖱️", width / 2, height / 2 + 120);
  }
}

class Hero {
  constructor() {
    this.x = width / 2;
    this.y = height / 2;
    this.size = 30;
  }

  update() {
    // Capture touch screen position if fingers are down, else fallback to mouse cursor
    if (touches.length > 0) {
      this.x = touches[0].x;
      this.y = touches[0].y;
    } else {
      this.x = mouseX;
      this.y = mouseY;
    }
    
    // Constrain hero boundary within the active canvas viewport
    this.x = constrain(this.x, this.size / 2, width - this.size / 2);
    this.y = constrain(this.y, this.size / 2, height - 50 - this.size / 2);
  }

  display() {
    fill(255); 
    stroke(0);
    strokeWeight(3);
    ellipse(this.x, this.y, this.size);
    fill(0);
    noStroke();
    ellipse(this.x - 7, this.y - 5, 4);
    ellipse(this.x + 7, this.y - 5, 4);
    stroke(0);
    strokeWeight(1);
    arc(this.x, this.y + 5, 15, 10, 0, PI);
  }

  hits(brick) {
    let d = dist(this.x, this.y, brick.x, brick.y);
    return d < (this.size / 2 + brick.size / 2);
  }
}

class LegoBrick {
  constructor() {
    this.size = random(30, 50);
    this.x = random(width);
    this.y = random(height);
    this.color = random(['#FF0000', '#FFFFFF', '#0000FF']);
    this.baseSpeedX = random(-3, 3);
    this.baseSpeedY = random(-3, 3);
  }

  update(multiplier) {
    this.x += this.baseSpeedX * multiplier;
    this.y += this.baseSpeedY * multiplier;

    if (this.x < 0 || this.x > width) this.baseSpeedX *= -1;
    if (this.y < 0 || this.y > height - 50) this.baseSpeedY *= -1;
  }

  display() {
    push();
    translate(this.x, this.y);
    stroke(0);
    strokeWeight(2);
    fill(this.color);
    rectMode(CENTER);
    rect(0, 0, this.size, this.size);

    fill(0, 40);
    noStroke();
    ellipse(-this.size/4, -this.size/4, this.size/3);
    ellipse(this.size/4, -this.size/4, this.size/3);
    ellipse(-this.size/4, this.size/4, this.size/3);
    ellipse(this.size/4, this.size/4, this.size/3);
    pop();
  }
}

// Touch event triggers - prevents default scrolling/bouncing behavior on touch kiosks
function touchStarted() {
  if (gameOver) {
    resetGame();
  } else {
    bricks.push(new LegoBrick());
  }
  return false; 
}

function touchMoved() {
  // Prevent system gestures/scrolling during gameplay
  return false;
}

// Mouse event trigger - only fires if touch is not already actively handling interaction
function mousePressed() {
  if (touches.length === 0) {
    if (gameOver) {
      resetGame();
    } else {
      bricks.push(new LegoBrick());
    }
  }
}

function resetGame() {
  bricks = [];
  for (let i = 0; i < 15; i++) {
    bricks.push(new LegoBrick());
  }
  score = 0;
  speedMultiplier = 1.0;
  gameOver = false;
  hero = new Hero();
  lastTime = millis();
}
