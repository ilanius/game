/* ******************************************
Hjälpfunktion (jQuery style)
******************************************* */
const $ = (id) => document.getElementById(id);

/* ******************************************
SPELINSTÄLLNINGAR & Variabler
******************************************* */
const SCALE = 4, OK = 1, WALL = 2, EDGE = 4, SPEED = 10; 
const gameWindow = $('gameWindow'); 
const gameWidth = gameWindow.clientWidth; // hämtar bredd och höjd från css!
const gameHeight = gameWindow.clientHeight;


/* Spelarens fasta punkt (mitten av skärmen) */
/* Vilken tur att gameWidth och gameHeight bägge är jämnt delbar med 2 :-) */
const centerX = gameWidth / 2; 
const centerY = gameHeight / 2;


/* Här förstorar vi kartan - varför? - bandbredd, minne */
const map = $('map');
map.style.width  = (gameWidth  * SCALE) + 'px';
map.style.height = (gameHeight * SCALE) + 'px';


/* Kartans startposition. Vi tänker oss kartan som en matta som vi rör fram och tillbaka medan spelaren står stilla mitt i skärmen. "Centreringen" av kartan gör vi genom att flytta bildens offset en bit åt vänster och uppåt. Värdena mapX och mapY anger offset för x respektive y koordinat.  mapX == 0 betyder att kartans övre vänstra del är i spelrutans övre vänstra del. */

let mapX = Math.floor( -centerX * SCALE + centerX ); 
let mapY = Math.floor( -centerY * SCALE + centerY + 8 ); // 8 är för att min spelare hamnade på en vägg i min karta

/* Dataobjektet matrix nedan är praktisk att ha eftersom det är svårt 
att direkt läsa av bilden. Bildelementen (pixlarna) blir mer tillgängliga för vår kod. 
Den är null tills bilden är laddad. */
let matrix = null; 

/* bakgrundsmusik */
// const bgMusic = new Audio('bgMusic.mp3');
// bgMusic.loop = true;
// bgMusic.volume = 0.3;
// bgMusic.play();


/* Ladda in matrix (kollisionsbilden)  */

const img = new Image();
img.src = 'karta.png'; 

img.onload = function() {   
    const cnv = $('mapCanvas');
    cnv.width = gameWidth;
    cnv.height = gameHeight;
    const ctx = cnv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, gameWidth, gameHeight);
    const imageData = ctx.getImageData(0, 0, gameWidth, gameHeight).data;     
    
    let matrix0 = [];
    for (let y = 0; y < gameHeight; y++) {
        let row = [];
        for (let x = 0; x < gameWidth; x++) {
            const index = (y * gameWidth + x) * 4;
            row.push(imageData[index] < 240 ? 1 : 0);
        }
        matrix0.push(row);
    }
    matrix = matrix0; // inte längre null !
};

/* ***********************************
I den här funktionen kollar vi vår rörelse mot kollisionsmatrisen matrix. 
Eftersom bilden är skalad medan matrix inte är det måste vi räkna om kartoffset (mapX, mapY) till den ursprungliga bilden koordinater innan skalning (förstoring). 
********************************* */
function tryMove(tryX, tryY) {
    let mX = Math.floor((centerX - tryX) / SCALE);
    let mY = Math.floor((centerY - tryY) / SCALE);
    // Kolla kanten
    if ( mX < 0 || mX >= gameWidth || mY < 0 || mY >= gameHeight) {
        return EDGE;
    }
    if (matrix[mY][mX] === 1) {    // Kolla väggen
        return WALL; 
    }
    return OK;
}

/* *****************************
Här flyttar vi bakgrundsbilden 
********************************** */
function move(dirX, dirY) {
    if ( ! matrix ) return;
    // Vår nya position är ett försök 
    // matematiken är förvirrande - fundera!
    let tryX = mapX - (dirX * SPEED); 
    let tryY = mapY - (dirY * SPEED);
    if ( tryMove( tryX, tryY ) == OK ) {
        mapX = tryX;
        mapY = tryY;
        map.style.left = mapX + 'px';
        map.style.top  = mapY + 'px'; 
    }   
}

/* ************************
Vi läser av tangentbordstryckningar här
************************ */
document.addEventListener('keydown', function(event) {
    const key = event.key.toLowerCase(); 
    if (key === 'w' || key === 'arrowup')    move(0, -1);
    if (key === 's' || key === 'arrowdown')  move(0, 1);
    if (key === 'a' || key === 'arrowleft')  move(-1, 0);
    if (key === 'd' || key === 'arrowright') move(1, 0);
});
