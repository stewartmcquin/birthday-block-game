let gameOver = false;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const gridSize = 60;
const cols = canvas.width / gridSize;
const rows = canvas.height / gridSize;

const BLOCK_COLORS = [
  "#BDDA57",
  "#53565A",
  "#833177",
  "#B71918",
  "#0000CD",
  "#EAC282"
];

const LIGHT_BLOCK_COLOR = "#EAC282";

const messages = [
  { text: `Happy Birthday Chris 'Six-Severn', have a meaningful day without confusion or annoyance, and unambiguously fabulous, unlike the nonsensical Gen Alpha internet meme! Beckie`, size: "large" },
  { text: `Happy birthday Chris! Have a wonderful celebration with the family. Cindy`, size: "medium" },
  { text: `Happy birthday Chris! May your birthday be the start of a year filled with peace, happiness, and success. Hope you have an awesome day!!! Anna x`, size: "large" },
  { text: `Happy birthday Chris! Have a wonderful day with the family. Love Anne x`, size: "medium" },
  { text: `Wishing you have a wonderful day to celebrate a 'new year, new you'! Hope you get some nice gifts and take advantage of those January sales with any birthday pennies you get! Have a good one. Emily w x`, size: "large" },
  { text: `Happy birthday Chris! I hope you manage to schedule some time to eat cake and relax. Harry`, size: "medium" },
  { text: `Happy Birthday (Buddie) Chris, hope you have an amazing day and celebrate in style. Paula x`, size: "medium" },
  { text: `Happy birthday Chris! Wishing you a fantastic day filled with laughter and all the things you enjoy most. Love, Jen`, size: "medium" },
  { text: `Happy birthday Sev! Hope you get everything you deserve (intended in a much less sinister way than that sounds!!) Loads of love, Sal xxx`, size: "large" },
  { text: `Happy birthday Chris! May your meetings be speedy and no scheduling issues arise - I hope you get all the cake and cuddles from the family. With a drop of alcohol! Jodie x`, size: "large" },
  { text: `Happy birthday Chris (and Stewart even remembered!) Have a great day and do something fun, even if birthdays become more about your children than you! Caleb`, size: "large" },
  { text: `Happy birthday C7! Hope you have a great day, Tom`, size: "medium" },
  { text: `Happy birthday Chris, I hope it's a great one where the family wait on your every whim... or at least a day where you don't pick up any more injuries! Stu x`, size: "large" },
  { text: `HAPPY BIRTHDAY to the TM man! My your day be filled with NO children waking at an unreasonable hour, NO tantrums or unreasonable demands, NO work or an early finish at least to enjoy beer and cake! Have a good one Chris. Em xxx`, size: "large" },
  { text: `Happy birthday Chris! I hope you have a great day and it's the start of a great year! Many happy returns, Matt`, size: "medium" },
  { text: `Happy birthday Chris! I hope you're raising a glass or two today, dry Jan can wait!!! Habe a good'en. Vic x`, size: "medium" },
  { text: `Happy birthday Chris7! Hope you have a great day, Ben10`, size: "medium" },
  { text: `Chris, make your special day the happiest of all the happy days there will ever be for all eternity! xo, Kim`, size: "medium" },
  { text: `Happiest of birthdays to you Chris, hope you have a nice relaxing day - Friday birthday, what a treat! Issy xo`, size: "medium" }
];

// Preset block sizes (width x height in grid units)

const blockPresets = {
  small: [
    { w: 1, h: 1 },
    { w: 1, h: 2 }
  ],
  medium: [
    { w: 2, h: 1 }
  ],
  large: [
    { w: 2, h: 2 }
  ]
};

let blocks = [];
let currentBlock = null;
let messageIndex = 0;

function spawnBlock() {
if (messageIndex >= messages.length) {
  gameOver = true;
  showOverlay();
  return;
}

  const message = messages[messageIndex];
  const sizeOptions = blockPresets[message.size];
  const size = sizeOptions[Math.floor(Math.random() * sizeOptions.length)];

const color = BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)];

  currentBlock = {
    x: Math.floor((cols - size.w) / 2),
    y: 0,
    w: size.w,
    h: size.h,
    text: message.text,
    color
  };

  messageIndex++;
}

function drawBlock(block) {
  ctx.fillStyle = block.color ;
  ctx.fillRect(
    block.x * gridSize,
    block.y * gridSize,
    block.w * gridSize,
    block.h * gridSize
  );

  ctx.strokeStyle = "#000";
  ctx.strokeRect(
    block.x * gridSize,
    block.y * gridSize,
    block.w * gridSize,
    block.h * gridSize
  );

  const padding = 8;
  const maxWidth = block.w * gridSize - padding * 2;
  const maxHeight = block.h * gridSize - padding * 2;

  let baseFontSize = 14;
if (block.w === 2 && block.h === 2) baseFontSize = 16;
if (block.w === 2 && block.h === 1) baseFontSize = 14;

  let fontSize = baseFontSize;
  let lines;

  // Shrink font until text fits vertically
  do {
    ctx.font = `${fontSize}px Arial`;
    lines = wrapTextLines(block.text, maxWidth);
    fontSize--;
  } while (lines.length * (fontSize + 2) > maxHeight && fontSize > 8);

  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const startX = (block.x * gridSize) + (block.w * gridSize) / 2;
  const startY =
    block.y * gridSize +
    (block.h * gridSize - lines.length * (fontSize + 2)) / 2;

if (block.color === LIGHT_BLOCK_COLOR) {
  ctx.fillStyle = "#000";
} else {
  ctx.fillStyle = "#fff";
}

  lines.forEach((line, i) => {
    ctx.fillText(line, startX, startY + i * (fontSize + 2));
  });
}

function wrapTextLines(text, maxWidth) {
  const words = text.split(" ");
  let line = "";
  let lines = [];

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && i > 0) {
      lines.push(line.trim());
      line = words[i] + " ";
    } else {
      line = testLine;
    }
  }

  lines.push(line.trim());
  return lines;
}

function collision(block) {
  // Floor
  if (block.y + block.h > rows) return true;

  // Left wall
  if (block.x < 0) return true;

  // Right wall
  if (block.x + block.w > cols) return true;

  // Other blocks
  for (const b of blocks) {
    if (
      block.x < b.x + b.w &&
      block.x + block.w > b.x &&
      block.y < b.y + b.h &&
      block.y + block.h > b.y
    ) {
      return true;
    }
  }
  return false;
}

function update() {
if (gameOver) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  blocks.forEach(drawBlock);

  if (currentBlock) {
    currentBlock.y += 0.02;
    if (collision(currentBlock)) {
      currentBlock.y -= 0.02;
      blocks.push(currentBlock);
      spawnBlock();
    }
    drawBlock(currentBlock);
  }

  requestAnimationFrame(update);
}

document.addEventListener("keydown", (e) => {
  if (!currentBlock) return;

  if (e.key === "ArrowLeft") currentBlock.x--;
  if (e.key === "ArrowRight") currentBlock.x++;
  if (e.key === "ArrowDown") currentBlock.y++;

  if (collision(currentBlock)) {
    if (e.key === "ArrowLeft") currentBlock.x++;
    if (e.key === "ArrowRight") currentBlock.x--;
    if (e.key === "ArrowDown") currentBlock.y--;
  }
});

spawnBlock();
update();

function showOverlay() {
  const overlay = document.getElementById("overlay");
  const messageList = document.getElementById("messageList");

  messageList.innerHTML = "";

  messages.forEach(m => {
    const p = document.createElement("p");
    p.textContent = m.text;
    messageList.appendChild(p);
  });

  overlay.classList.remove("hidden");
}

function restartGame() {
  blocks = [];
  currentBlock = null;
  messageIndex = 0;
  gameOver = false;

  document.getElementById("overlay").classList.add("hidden");

  spawnBlock();
}

document.getElementById("restartBtn").addEventListener("click", restartGame);