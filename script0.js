// --- PARAMETRAR FÖR SPELET ---
const SCALE_FACTOR = 4; // <= karta.png och kollision.png är 800x600 pixlar stora

/* single source of truth */
const gameWindow = document.getElementById('game-window');
const VIEWPORT_W = gameWindow.clientWidth;
const VIEWPORT_H = gameWindow.clientHeigt;

const SPEED = 20; // Hur många pixlar figuren rör sig per tryck (i uppskalad värld)

// Spelarens startposition i den STORA världen (mitten)
let playerWorldX = 1600; 
let playerWorldY = 1200;

// Variabler för kollision
let collisionMatrix = [];
let matrixReady = false;

// --- LJUD (Valfritt - ta bort // framför .play() när ni har filerna) ---
// const bgMusic = new Audio('bakgrundsmusik.mp3');
// bgMusic.loop = true;
// bgMusic.volume = 0.3;
// const bumpSound = new Audio('bump.mp3');
// const walkSound = new Audio('walk.mp3'); 
// let musicStarted = false;

// Lyssna på första klicket för att starta bakgrundsmusik (webbläsarkrav)
document.body.addEventListener('click', function() {
    // if (!musicStarted) {
    //     bgMusic.play();
    //     musicStarted = true;
    // }
});


// --- 1. LADDA IN KOLLISIONSBILDEN ---
const img = new Image();
img.src = 'kollision.png'; // Denna fil MÅSTE finnas för att koden ska fungera!
img.onload = function() {
    const canvas = document.getElementById('collision-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    // Rita bilden på vår osynliga canvas
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
    // Hämta färgdatan för alla pixlar
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    
    // Bygg upp 2D-matrisen
    for (let y = 0; y < canvas.height; y++) {
        let row = [];
        for (let x = 0; x < canvas.width; x++) {
            const index = (y * canvas.width + x) * 4;
            const rValue = imageData[index]; // Läser röd kanal
            
            // Om pixeln är mörk (mindre än 128 röd), klassas den som en vägg (1)
            if (rValue < 128) {
                row.push(1);
            } else {
                row.push(0); // Ljus/vit pixel = golv (0)
            }
        }
        collisionMatrix.push(row);
    }
    matrixReady = true;
    updateScreen();
    console.log("Kollisionsmatris klar! Rader:", collisionMatrix.length);
};


// --- 2. RÖRELSE OCH KOLLISIONSKOLL ---
function movePlayer(dirX, dirY) {
    // Vänta med att röra oss tills bilden är inladdad
    if (!matrixReady) return;

    // Räkna ut var spelaren kommer att hamna härnäst
    let nextWorldX = playerWorldX + (dirX * SPEED);
    let nextWorldY = playerWorldY + (dirY * SPEED);

    // Konvertera positionen i stora världen till den lilla matrisen
    let pixelX = Math.floor(nextWorldX / SCALE_FACTOR);
    let pixelY = Math.floor(nextWorldY / SCALE_FACTOR);

    // Säkerhetsspärr: Är vi helt utanför kartans gränser?
    if (pixelX < 0 || pixelX >= VIEWPORT_W || pixelY < 0 || pixelY >= VIEWPORT_H) {
        document.getElementById('out-can-walk').innerText = "NEJ (Kant)";
        // bumpSound.play();
        return;
    }

    // Läser i matrisen: Krockar vi med en svart pixel (1)?
    if (collisionMatrix[pixelY][pixelX] === 1) {
        document.getElementById('out-can-walk').innerText = "NEJ (Vägg)";
        // bumpSound.play();
        return; 
    }

    // Allt gick bra! Uppdatera spelarens position
    playerWorldX = nextWorldX;
    playerWorldY = nextWorldY;
    
    document.getElementById('out-can-walk').innerText = "JA";
    // walkSound.play();
    
    // Uppdatera grafiken
    updateScreen();
}


// --- 3. UPPDATERA GRAFIK OCH DEBUG-PANEL ---
function updateScreen() {
    const mapEl = document.getElementById('map');
    
    // Beräkna hur mycket kartan ska flyttas (motsatt riktning mot spelaren)
    let mapScreenX = (VIEWPORT_W / 2) - playerWorldX;
    let mapScreenY = (VIEWPORT_H / 2) - playerWorldY;

    // Applicera på CSS
    mapEl.style.left = mapScreenX + 'px';
    mapEl.style.top = mapScreenY + 'px';

    // Uppdatera texterna i Debug-panelen
    document.getElementById('out-x').innerText = playerWorldX;
    document.getElementById('out-y').innerText = playerWorldY;
    
    let currentPixelX = Math.floor(playerWorldX / SCALE_FACTOR);
    let currentPixelY = Math.floor(playerWorldY / SCALE_FACTOR);
    document.getElementById('out-matrix').innerText = currentPixelX + ", " + currentPixelY;
}


// --- 4. TANGENTBORDSSTYRNING (WASD / Piltangenter) ---
document.addEventListener('keydown', function(event) {
    if (event.key === 'w' || event.key === 'W' || event.key === 'ArrowUp') movePlayer(0, -1);
    if (event.key === 's' || event.key === 'S' || event.key === 'ArrowDown') movePlayer(0, 1);
    if (event.key === 'a' || event.key === 'A' || event.key === 'ArrowLeft') movePlayer(-1, 0);
    if (event.key === 'd' || event.key === 'D' || event.key === 'ArrowRight') movePlayer(1, 0);
});
