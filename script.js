/* ******************************************
HJÄLPFUNKTION (jQuery style)
******************************************* */
const $ = (id) => document.getElementById(id);

/* ******************************************
SPELINSTÄLLNINGAR (True Constants)
******************************************* */
const SCALE = 4; 
const SPEED = 10; 

/* ******************************************
STARTVARIABLER (DOM & Runtime)
******************************************* */
const gameWindow = $('gameWindow');
const gameWidth = gameWindow.clientWidth; 
const gameHeight = gameWindow.clientHeight;

/* Ställ in Kartans storlek på skärmen */
const map = $('map');
map.style.width = (gameWidth * SCALE) + 'px';
map.style.height = (gameHeight * SCALE) + 'px';

/* Spelare startposition */
let playerX = Math.floor((gameWidth / 2) * SCALE); 
let playerY = Math.floor((gameHeight / 2) * SCALE);

/* Kollisionsmatrisen  */
let matrix = [];
let matrixReady = false;

/* ******************************************
LADDA IN KOLLISIONSBILDEN 
******************************************* */
const img = new Image();
img.src = 'karta.png';

img.onload = function() {   
    const cnv = $('mapCanvas');
    cnv.width = gameWidth;
    cnv.height = gameHeight;
    const ctx = cnv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, gameWidth, gameHeight);
    const imageData = ctx.getImageData(0, 0, gameWidth, gameHeight).data;     
    
    for (let y = 0; y < gameHeight; y++) {
        let row = [];
        for (let x = 0; x < gameWidth; x++) {
            const index = (y * gameWidth + x) * 4;
            const redValue = imageData[index]; 
            
            if (redValue < 240) {
                row.push(1); // Svart pixel = Vägg
            } else {
                row.push(0); // Vit pixel = Golv
            }
        }
        matrix.push(row);
    }
    matrixReady = true;
    updateScreen();
};

/* *****************************
RÖRELSE OCH KOLLISIONSKOLL
********************************** */
function movePlayer(dirX, dirY) {
    if (!matrixReady) return;

    let nextX = playerX + (dirX * SPEED);
    let nextY = playerY + (dirY * SPEED);

    // Konvertera till matrisens index
    let pixelX = Math.floor(nextX / SCALE);
    let pixelY = Math.floor(nextY / SCALE);

    // Kant-kollision
    if (pixelX < 0 || pixelX >= gameWidth || pixelY < 0 || pixelY >= gameHeight) {
        $('out-can-walk').innerText = "NEJ (Kant)";
        return;
    }

    // Vägg-kollision
    if (matrix[pixelY][pixelX] === 1) {
        $('out-can-walk').innerText = "NEJ (Vägg)";
        return; 
    }

    // Uppdatera position
    playerX = nextX;
    playerY = nextY;
    
    $('out-can-walk').innerText = "JA";
    updateScreen();
}

/* ********************************
UPPDATERA GRAFIK OCH UI
********************************* */
function updateScreen() {
    $('out-scale').innerHTML = SCALE;
    
    // Beräkna kartans position
    let mapX = Math.floor((gameWidth / 2) - playerX);
    let mapY = Math.floor((gameHeight / 2) - playerY);

    map.style.left = mapX + 'px';
    map.style.top = mapY + 'px'; 

    // Uppdatera texterna i panelen
    $('out-x').innerText = playerX;
    $('out-y').innerText = playerY;

    let currentPixelX = Math.floor(playerX / SCALE);
    let currentPixelY = Math.floor(playerY / SCALE);

    $('out-matrix').innerText = currentPixelX + ", " + currentPixelY;
}

/* ************************
 TANGENTBORD
************************ */
document.addEventListener('keydown', function(event) {
    const key = event.key.toLowerCase(); 
    if (key === 'w' || event.key === 'ArrowUp') movePlayer(0, -1);
    if (key === 's' || event.key === 'ArrowDown') movePlayer(0, 1);
    if (key === 'a' || event.key === 'ArrowLeft') movePlayer(-1, 0);
    if (key === 'd' || event.key === 'ArrowRight') movePlayer(1, 0);
});

