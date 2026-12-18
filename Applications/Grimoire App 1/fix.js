const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const exactReplacements = [
    // General mojibake
    [/â€”/g, '—'],
    [/Î²/g, 'β'],
    [/Î±/g, 'α'],
    [/Î¼/g, 'μ'],
    [/Îº/g, 'κ'],
    [/â€™/g, '’'],
    [/â€˜/g, '‘'],
    [/â€œ/g, '“'],
    [/â€ /g, '”'],
    [/âœ¦/g, '✦'],
    [/â˜½âœ§â˜¾/g, '☾✧☽'],
    [/ðŸ”¥/g, '🔥'],
    [/âš—/g, '⚗'],
    [/âš ï¸ /g, '⚠️'],
    [/âœ•/g, '✖'],
    [/â˜…/g, '★'],
    [/âš¡/g, '⚡'],
    
    // CSS updates for images
    [/\/\* BOOK CONTAINER \*\//, `/* BOOK CONTAINER */
.page::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: url('parchment.png');
    background-size: cover;
    opacity: 0.85; /* Blend with original parchment color */
    pointer-events: none;
    z-index: 0;
    mix-blend-mode: multiply;
}
.cover-content {
    background: url('cover.png');
    background-size: cover;
    background-position: center;
    border-radius: 12px;
    box-shadow: inset 0 0 100px rgba(0,0,0,0.8);
    position: relative;
    overflow: hidden;
}
.cover-content::after {
    content: '';
    position: absolute;
    top:0; left:0; width:100%; height:100%;
    background: rgba(13, 13, 26, 0.6);
    pointer-events: none;
    z-index: 1;
}
.cover-title, .cover-subtitle, .cover-date, .cover-streak-info, .draw-btn, .cover-sigil {
    z-index: 2;
    position: relative;
    color: var(--gold);
}
.cover-title {
    text-shadow: 2px 2px 10px rgba(0,0,0,0.9), 0 0 20px var(--gold-glow) !important;
}
.tarot-back::after { content: none !important; }
`],
    
    // Replace Cauldron CSS and HTML
    [/\.cauldron\{width:280px;height:200px;margin:20px auto;background:radial-gradient.*?box-shadow:0 10px 30px rgba\(0,0,0,0\.5\)\}/s, `.cauldron{width:320px;height:320px;margin:10px auto;background:url('cauldron.png') no-repeat center bottom;background-size:contain;position:relative;overflow:hidden;}`],
    [/\.cauldron-liquid\{.*?\}/s, '.cauldron-liquid{display:none;} /* Replaced by image */'],
    
    // Achievements list fix
    [/ðŸ“–/g, '📖'],
    [/ðŸ”¥/g, '🔥'],
    [/ðŸŒŸ/g, '🌟'],
    [/ðŸ’«/g, '💫'],
    [/ðŸ‘‘/g, '👑'],
    [/ðŸŒ¿/g, '🌿'],
    [/ðŸŒ³/g, '🌳'],
    [/ðŸ †/g, '🏆'],
    [/âœ✨/g, '✨'],
    [/âœ¨/g, '✨'],
    [/ðŸ§ª/g, '🧪'],
    [/ðŸƒ /g, '🃁'],
    [/ðŸ”®/g, '🔮'],
    [/â™ˆ/g, '♈'],
    [/ðŸ’œ/g, '💜'],
    [/ðŸ”’/g, '🔒'],
    
    // Specifically target tarot card back image
    [/<div class="tarot-face tarot-back"><\/div>/g, '<div class="tarot-face tarot-back" style="background-image: url(\'tarot_back.png\'); background-size: cover; background-position: center; border: 2px solid var(--gold);"></div>'],
    
    // Replace Tarot Array symbols manually
    [/{name:"The Fool",sym:".*?",/g, '{name:"The Fool",sym:"🃁",'],
    [/{name:"The Magician",sym:".*?",/g, '{name:"The Magician",sym:"🎭",'],
    [/{name:"The High Priestess",sym:".*?",/g, '{name:"The High Priestess",sym:"🌙",'],
    [/{name:"The Empress",sym:".*?",/g, '{name:"The Empress",sym:"👑",'],
    [/{name:"The Emperor",sym:".*?",/g, '{name:"The Emperor",sym:"🏛️",'],
    [/{name:"The Hierophant",sym:".*?",/g, '{name:"The Hierophant",sym:"📜",'],
    [/{name:"The Lovers",sym:".*?",/g, '{name:"The Lovers",sym:"💕",'],
    [/{name:"The Chariot",sym:".*?",/g, '{name:"The Chariot",sym:"⚔️",'],
    [/{name:"Strength",sym:".*?",/g, '{name:"Strength",sym:"🦁",'],
    [/{name:"The Hermit",sym:".*?",/g, '{name:"The Hermit",sym:"🏔️",'],
    [/{name:"Wheel of Fortune",sym:".*?",/g, '{name:"Wheel of Fortune",sym:"☸️",'],
    [/{name:"Justice",sym:".*?",/g, '{name:"Justice",sym:"⚖️",'],
    [/{name:"The Hanged Man",sym:".*?",/g, '{name:"The Hanged Man",sym:"🔮",'],
    [/{name:"Death",sym:".*?",/g, '{name:"Death",sym:"🦋",'],
    [/{name:"Temperance",sym:".*?",/g, '{name:"Temperance",sym:"🍷",'],
    [/{name:"The Devil",sym:".*?",/g, '{name:"The Devil",sym:"⛓️",'],
    [/{name:"The Tower",sym:".*?",/g, '{name:"The Tower",sym:"🗽",'],
    [/{name:"The Star",sym:".*?",/g, '{name:"The Star",sym:"⭐",'],
    [/{name:"The Moon",sym:".*?",/g, '{name:"The Moon",sym:"🌕",'],
    [/{name:"The Sun",sym:".*?",/g, '{name:"The Sun",sym:"☀️",'],
    [/{name:"Judgement",sym:".*?",/g, '{name:"Judgement",sym:"📯",'],
    [/{name:"The World",sym:".*?",/g, '{name:"The World",sym:"🌍",'],
    
    // Zodiac Array replacement map
    [/{name:"Aries",sym:".*?",/g, '{name:"Aries",sym:"♈",'],
    [/{name:"Taurus",sym:".*?",/g, '{name:"Taurus",sym:"♉",'],
    [/{name:"Gemini",sym:".*?",/g, '{name:"Gemini",sym:"♊",'],
    [/{name:"Cancer",sym:".*?",/g, '{name:"Cancer",sym:"♋",'],
    [/{name:"Leo",sym:".*?",/g, '{name:"Leo",sym:"♌",'],
    [/{name:"Virgo",sym:".*?",/g, '{name:"Virgo",sym:"♍",'],
    [/{name:"Libra",sym:".*?",/g, '{name:"Libra",sym:"♎",'],
    [/{name:"Scorpio",sym:".*?",/g, '{name:"Scorpio",sym:"♏",'],
    [/{name:"Sagittarius",sym:".*?",/g, '{name:"Sagittarius",sym:"♐",'],
    [/{name:"Capricorn",sym:".*?",/g, '{name:"Capricorn",sym:"♑",'],
    [/{name:"Aquarius",sym:".*?",/g, '{name:"Aquarius",sym:"♒",'],
    [/{name:"Pisces",sym:".*?",/g, '{name:"Pisces",sym:"♓",'],

    [/>ðŸŒ¿/g, '>🌿']
];

for (const [regex, replacement] of exactReplacements) {
    if (regex && replacement) {
        content = content.replace(regex, replacement);
    }
}

fs.writeFileSync('index.html', content);
console.log('Fixed encoding and added premium image styles.');
