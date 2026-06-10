import type { PhonicsUnit, Story, CarReward, Badge } from './types';

export const PHONICS_UNITS: PhonicsUnit[] = [
  {
    id: 'unit-1', name: 'Short A + M, S, T', phase: 1,
    letters: [
      { letter: 'M', lowercase: 'm', sound: '/m/', keyword: 'Motor', example: 'mat', picture: '🚗', soundDesc: 'Hum with your lips together — mmm', isVowel: false },
      { letter: 'S', lowercase: 's', sound: '/s/', keyword: 'Speed', example: 'sun', picture: '☀️', soundDesc: 'Hiss like a snake — ssss', isVowel: false },
      { letter: 'T', lowercase: 't', sound: '/t/', keyword: 'Tire', example: 'top', picture: '🏔️', soundDesc: 'Tongue on the roof, then pop — t!', isVowel: false },
      { letter: 'A', lowercase: 'a', sound: '/a/', keyword: 'Axle', example: 'ant', picture: '🐜', soundDesc: 'Open wide — aaa like at the dentist!', isVowel: true },
    ],
    words: [
      { word: 'sat', sounds: ['s','a','t'], picture: '💺', hint: 'to sit down' },
      { word: 'mat', sounds: ['m','a','t'], picture: '🟫', hint: 'wipe your feet on this' },
      { word: 'at', sounds: ['a','t'], picture: '📍', hint: 'where something is' },
      { word: 'am', sounds: ['a','m'], picture: '💬', hint: 'I am happy!' },
      { word: 'man', sounds: ['m','a','n'], picture: '👨', hint: 'a grown-up male' },
      { word: 'tan', sounds: ['t','a','n'], picture: '🟤', hint: 'a light brown color' },
    ]
  },
  {
    id: 'unit-2', name: 'Short A + N, P', phase: 1,
    letters: [
      { letter: 'N', lowercase: 'n', sound: '/n/', keyword: 'Nitro', example: 'net', picture: '🕸️', soundDesc: 'Tongue on the roof, air through nose — nnn', isVowel: false },
      { letter: 'P', lowercase: 'p', sound: '/p/', keyword: 'Piston', example: 'pan', picture: '🍳', soundDesc: 'Pop your lips — p!', isVowel: false },
    ],
    words: [
      { word: 'pan', sounds: ['p','a','n'], picture: '🍳', hint: 'used for cooking' },
      { word: 'nap', sounds: ['n','a','p'], picture: '😴', hint: 'a short sleep' },
      { word: 'tap', sounds: ['t','a','p'], picture: '🚿', hint: 'where water comes from' },
      { word: 'cap', sounds: ['c','a','p'], picture: '🧢', hint: 'wear it on your head' },
      { word: 'map', sounds: ['m','a','p'], picture: '🗺️', hint: 'shows you where to go' },
      { word: 'ant', sounds: ['a','n','t'], picture: '🐜', hint: 'tiny insect' },
    ]
  },
  {
    id: 'unit-3', name: 'Short I + B, D, H', phase: 1,
    letters: [
      { letter: 'I', lowercase: 'i', sound: '/i/', keyword: 'Ignition', example: 'it', picture: '🔑', soundDesc: 'Short quick — like "itch"', isVowel: true },
      { letter: 'B', lowercase: 'b', sound: '/b/', keyword: 'Boost', example: 'big', picture: '🐘', soundDesc: 'Pop your lips — b! Like a bubble', isVowel: false },
      { letter: 'D', lowercase: 'd', sound: '/d/', keyword: 'Dashboard', example: 'dig', picture: '⛏️', soundDesc: 'Tongue up then down — d!', isVowel: false },
      { letter: 'H', lowercase: 'h', sound: '/h/', keyword: 'Hood', example: 'hot', picture: '🔥', soundDesc: 'Breathe out on a cold window — hhh', isVowel: false },
    ],
    words: [
      { word: 'bid', sounds: ['b','i','d'], picture: '💰', hint: 'an offer' },
      { word: 'him', sounds: ['h','i','m'], picture: '👦', hint: 'about a boy' },
      { word: 'dip', sounds: ['d','i','p'], picture: '🫙', hint: 'put food in sauce' },
      { word: 'big', sounds: ['b','i','g'], picture: '🐘', hint: 'large size' },
      { word: 'hit', sounds: ['h','i','t'], picture: '🏏', hint: 'strike something' },
      { word: 'pig', sounds: ['p','i','g'], picture: '🐷', hint: 'pink farm animal' },
    ]
  },
  {
    id: 'unit-4', name: 'Short O + C, G, R', phase: 1,
    letters: [
      { letter: 'O', lowercase: 'o', sound: '/o/', keyword: 'Octane', example: 'on', picture: '⚙️', soundDesc: 'Round lips — like "otter"', isVowel: true },
      { letter: 'C', lowercase: 'c', sound: '/k/', keyword: 'Carburetor', example: 'car', picture: '🚗', soundDesc: 'Back of the throat — k!', isVowel: false },
      { letter: 'G', lowercase: 'g', sound: '/g/', keyword: 'Gear', example: 'go', picture: '⚙️', soundDesc: 'Back of the throat — g! Like a gargle', isVowel: false },
      { letter: 'R', lowercase: 'r', sound: '/r/', keyword: 'Race', example: 'run', picture: '🏃', soundDesc: 'Growl like a motor — rrr', isVowel: false },
    ],
    words: [
      { word: 'cot', sounds: ['c','o','t'], picture: '🛏️', hint: 'a simple bed' },
      { word: 'got', sounds: ['g','o','t'], picture: '✅', hint: 'you have it now' },
      { word: 'hop', sounds: ['h','o','p'], picture: '🐇', hint: 'jump on one foot' },
      { word: 'top', sounds: ['t','o','p'], picture: '🏔️', hint: 'the highest point' },
      { word: 'dog', sounds: ['d','o','g'], picture: '🐕', hint: 'a pet that barks' },
      { word: 'rot', sounds: ['r','o','t'], picture: '🍎', hint: 'when food goes bad' },
    ]
  },
  {
    id: 'unit-5', name: 'Short U + F, L, J', phase: 2,
    letters: [
      { letter: 'U', lowercase: 'u', sound: '/u/', keyword: 'Under', example: 'up', picture: '⬆️', soundDesc: 'Short uh — like "umbrella"', isVowel: true },
      { letter: 'F', lowercase: 'f', sound: '/f/', keyword: 'Fuel', example: 'fan', picture: '🌀', soundDesc: 'Top teeth on lip — fff', isVowel: false },
      { letter: 'L', lowercase: 'l', sound: '/l/', keyword: 'Laps', example: 'leg', picture: '🦵', soundDesc: 'Tongue touches the roof — lll', isVowel: false },
      { letter: 'J', lowercase: 'j', sound: '/j/', keyword: 'Jump Start', example: 'jug', picture: '🫙', soundDesc: 'Like the start of jump — juh', isVowel: false },
    ],
    words: [
      { word: 'fun', sounds: ['f','u','n'], picture: '😄', hint: 'what you love!' },
      { word: 'jug', sounds: ['j','u','g'], picture: '🫙', hint: 'a container' },
      { word: 'run', sounds: ['r','u','n'], picture: '🏃', hint: 'go fast on feet' },
      { word: 'cup', sounds: ['c','u','p'], picture: '☕', hint: 'drink from this' },
      { word: 'bug', sounds: ['b','u','g'], picture: '🐛', hint: 'a small insect' },
      { word: 'mud', sounds: ['m','u','d'], picture: '🟫', hint: 'wet dirt' },
    ]
  },
  {
    id: 'unit-6', name: 'Short E + W, V, K', phase: 2,
    letters: [
      { letter: 'E', lowercase: 'e', sound: '/e/', keyword: 'Engine', example: 'end', picture: '🏁', soundDesc: 'Short eh — like "egg"', isVowel: true },
      { letter: 'W', lowercase: 'w', sound: '/w/', keyword: 'Wheels', example: 'win', picture: '🏆', soundDesc: 'Round your lips then open — w', isVowel: false },
      { letter: 'V', lowercase: 'v', sound: '/v/', keyword: 'Vroom', example: 'van', picture: '🚐', soundDesc: 'Teeth on lip, use your voice — vvv', isVowel: false },
      { letter: 'K', lowercase: 'k', sound: '/k/', keyword: 'Keys', example: 'kit', picture: '🔑', soundDesc: 'Same as C — k!', isVowel: false },
    ],
    words: [
      { word: 'bed', sounds: ['b','e','d'], picture: '🛏️', hint: 'where you sleep' },
      { word: 'red', sounds: ['r','e','d'], picture: '🔴', hint: 'color of fire trucks' },
      { word: 'leg', sounds: ['l','e','g'], picture: '🦵', hint: 'part of your body' },
      { word: 'pen', sounds: ['p','e','n'], picture: '🖊️', hint: 'you write with this' },
      { word: 'ten', sounds: ['t','e','n'], picture: '🔟', hint: 'the number 10' },
      { word: 'hen', sounds: ['h','e','n'], picture: '🐔', hint: 'a female chicken' },
    ]
  },
  {
    id: 'unit-7', name: 'Consonant Blends', phase: 2,
    letters: [],
    words: [
      { word: 'stop', sounds: ['st','o','p'], picture: '🛑', hint: 'what the sign says' },
      { word: 'slip', sounds: ['sl','i','p'], picture: '🌊', hint: 'fall on ice' },
      { word: 'drip', sounds: ['dr','i','p'], picture: '💧', hint: 'water drops slowly' },
      { word: 'flat', sounds: ['fl','a','t'], picture: '📋', hint: 'not bumpy' },
      { word: 'grab', sounds: ['gr','a','b'], picture: '🤚', hint: 'take quickly' },
      { word: 'spin', sounds: ['sp','i','n'], picture: '💫', hint: 'wheels do this' },
      { word: 'flag', sounds: ['fl','a','g'], picture: '🚩', hint: 'waves at the finish line' },
      { word: 'trip', sounds: ['tr','i','p'], picture: '🗺️', hint: 'a journey' },
    ]
  },
  {
    id: 'unit-8', name: 'Digraphs: SH, CH', phase: 3,
    letters: [
      { letter: 'SH', lowercase: 'sh', sound: '/sh/', keyword: 'Shift', example: 'shop', picture: '🏪', soundDesc: 'Put your finger to your lips — shhhh', isVowel: false },
      { letter: 'CH', lowercase: 'ch', sound: '/ch/', keyword: 'Chassis', example: 'chip', picture: '🍟', soundDesc: 'Like a sneeze — ch-ch-ch', isVowel: false },
    ],
    words: [
      { word: 'ship', sounds: ['sh','i','p'], picture: '🚢', hint: 'travels on water' },
      { word: 'shop', sounds: ['sh','o','p'], picture: '🏪', hint: 'a store' },
      { word: 'chip', sounds: ['ch','i','p'], picture: '🍟', hint: 'you eat these' },
      { word: 'chop', sounds: ['ch','o','p'], picture: '🪓', hint: 'cut with an axe' },
      { word: 'chin', sounds: ['ch','i','n'], picture: '😬', hint: 'bottom of your face' },
      { word: 'fish', sounds: ['f','i','sh'], picture: '🐟', hint: 'swims in water' },
    ]
  },
  {
    id: 'unit-9', name: 'Digraphs: TH, WH', phase: 3,
    letters: [
      { letter: 'TH', lowercase: 'th', sound: '/th/', keyword: 'Throttle', example: 'that', picture: '👆', soundDesc: 'Tongue between your teeth, breathe out', isVowel: false },
      { letter: 'WH', lowercase: 'wh', sound: '/wh/', keyword: 'Wheelie', example: 'when', picture: '⏰', soundDesc: 'Like blowing out candles — whh', isVowel: false },
    ],
    words: [
      { word: 'that', sounds: ['th','a','t'], picture: '👆', hint: 'pointing at something' },
      { word: 'them', sounds: ['th','e','m'], picture: '👥', hint: 'a group of people' },
      { word: 'this', sounds: ['th','i','s'], picture: '👈', hint: 'right here' },
      { word: 'then', sounds: ['th','e','n'], picture: '⏭️', hint: 'what happens next' },
      { word: 'when', sounds: ['wh','e','n'], picture: '❓', hint: 'what time?' },
      { word: 'with', sounds: ['w','i','th'], picture: '🤝', hint: 'together' },
    ]
  },
];

export const SIGHT_WORDS: Record<number, string[]> = {
  1: ['I', 'a', 'the', 'is', 'it', 'to', 'go', 'do'],
  2: ['see', 'we', 'he', 'she', 'me', 'be', 'and', 'big'],
  3: ['but', 'can', 'did', 'for', 'get', 'has', 'my', 'of'],
  4: ['here', 'into', 'jump', 'like', 'look', 'make', 'not', 'now'],
  5: ['on', 'out', 'put', 'ran', 'run', 'said', 'saw', 'so'],
  6: ['some', 'soon', 'that', 'them', 'they', 'this', 'too', 'up'],
  7: ['want', 'was', 'went', 'what', 'where', 'who', 'will', 'with'],
  8: ['yes', 'you', 'your', 'are', 'from', 'have', 'more', 'play'],
};

export const STORIES: Story[] = [
  {
    id: 'story-1', title: 'Sam and the Red Car', level: 1, phaseRequired: 1,
    illustration: '🏎️',
    lines: ['Sam has a red car.', 'The car can go fast.', 'Sam sat in the car.', 'Zoom! Zoom! Zoom!', 'Sam is at the top!'],
    questions: [
      { question: 'What does Sam have?', options: ['A truck', 'A red car', 'A blue van', 'A bike'], correct: 1 },
      { question: 'What did Sam do in the car?', options: ['Slept', 'Ate snacks', 'Sat and went fast', 'Fixed it'], correct: 2 },
      { question: 'Where did Sam end up?', options: ['At the bottom', 'At home', 'At the top', 'At the shop'], correct: 2 },
    ]
  },
  {
    id: 'story-2', title: 'Fix the Flat', level: 2, phaseRequired: 1,
    illustration: '🔧',
    lines: ['Tim has a big van.', 'The van has a flat.', 'Tim can tap, tap, tap.', 'He has the kit to fix it.', 'The van is good now.', 'Tim can go fast!'],
    questions: [
      { question: 'What does Tim have?', options: ['A red car', 'A big van', 'A bus', 'A bike'], correct: 1 },
      { question: 'What was wrong with the van?', options: ['No gas', 'A flat tire', 'No engine', 'A dent'], correct: 1 },
      { question: 'How did Tim fix it?', options: ['Got help', 'Called a shop', 'Used his kit', 'Got a new van'], correct: 2 },
    ]
  },
  {
    id: 'story-3', title: 'The Big Race', level: 3, phaseRequired: 2,
    illustration: '🏆',
    lines: ['Ben and Mia are in the big race.', 'Ben has a red car. Mia has a blue car.', 'They get set. Go!', 'Ben went fast. Mia went faster!', 'Mia got to the top. She did it!', 'Ben gave Mia a big high five!'],
    questions: [
      { question: 'What color car did Mia have?', options: ['Red', 'Green', 'Blue', 'Yellow'], correct: 2 },
      { question: 'Who won the race?', options: ['Ben', 'Mia', 'Tim', 'Sam'], correct: 1 },
      { question: 'What did Ben do at the end?', options: ['Left upset', 'High fived Mia', 'Won a trophy', 'Crashed'], correct: 1 },
    ]
  },
  {
    id: 'story-4', title: 'Build a Hot Rod', level: 4, phaseRequired: 2,
    illustration: '🛠️',
    lines: ['Jasper wants to build a hot rod.', 'He gets parts from the shop.', 'First, he puts on the big red hood.', 'Then he adds the fast black wheels.', 'He puts in the fuel.', 'The engine starts. Vroom!', 'Jasper is the best builder!'],
    questions: [
      { question: 'What does Jasper build?', options: ['A truck', 'A hot rod', 'A bus', 'A van'], correct: 1 },
      { question: 'What color is the hood?', options: ['Black', 'Blue', 'Red', 'Green'], correct: 2 },
      { question: 'What color are the wheels?', options: ['Red', 'White', 'Gold', 'Black'], correct: 3 },
    ]
  },
  {
    id: 'story-5', title: 'The Crash Test Hero', level: 5, phaseRequired: 3,
    illustration: '💥',
    lines: ['Chuck the crash test dummy has a big job.', 'He sits in the test car at the shop.', 'The car goes fast and then hits the wall.', 'Chuck checks himself — he is fine!', 'The engineers check the crash data.', 'This helps them make safer cars.', 'Chuck is a hero!'],
    questions: [
      { question: "What is Chuck's job?", options: ['Race cars', 'Be a crash test dummy', 'Fix cars', 'Sell cars'], correct: 1 },
      { question: 'What happens in the crash test?', options: ['Car goes slow', 'Car turns around', 'Car hits the wall', 'Car flies'], correct: 2 },
      { question: 'Why is Chuck a hero?', options: ['Won a race', 'Built a car', 'Helped make cars safer', 'Fixed a flat'], correct: 2 },
    ]
  },
];

export const CARS: CarReward[] = [
  { id: 'red-racer', name: 'Red Racer', emoji: '🚗', color: '#ff3b3b', xpRequired: 0 },
  { id: 'blue-blazer', name: 'Blue Blazer', emoji: '🚙', color: '#3b7bff', xpRequired: 100 },
  { id: 'yellow-flash', name: 'Yellow Flash', emoji: '🚕', color: '#ffd700', xpRequired: 250 },
  { id: 'green-machine', name: 'Green Machine', emoji: '🚌', color: '#22c55e', xpRequired: 450 },
  { id: 'purple-rocket', name: 'Purple Rocket', emoji: '🏎️', color: '#9333ea', xpRequired: 700 },
  { id: 'golden-legend', name: 'Golden Legend', emoji: '🚀', color: '#ffd700', xpRequired: 1000 },
];

export const BADGES: Badge[] = [
  { id: 'first-word', name: 'First Word!', icon: '🌟', description: 'Build your first word' },
  { id: 'sight-star', name: 'Sight Star', icon: '⭐', description: 'Learn 10 sight words' },
  { id: 'speed-reader', name: 'Speed Reader', icon: '📖', description: 'Complete your first story' },
  { id: 'phonics-pro', name: 'Phonics Pro', icon: '🔤', description: 'Complete all phonics units' },
  { id: 'week-streak', name: 'Week Streak', icon: '🔥', description: 'Play 7 days in a row' },
  { id: 'blend-master', name: 'Blend Master', icon: '🎵', description: 'Blend 20 words' },
  { id: 'story-collector', name: 'Story Collector', icon: '📚', description: 'Read all 5 stories' },
  { id: 'champion', name: 'Champion!', icon: '🏆', description: 'Reach level 6' },
];

export const LEVEL_NAMES = ['Pit Crew', 'Racing Fan', 'Mechanic', 'Driver', 'Racer', 'Speed Champion'];
export const XP_PER_LEVEL = [0, 100, 250, 450, 700, 1000];

// All unique word-picture pairs for generating distractor options
export const ALL_WORD_PICTURES: { word: string; picture: string }[] = PHONICS_UNITS.flatMap(u =>
  u.words.map(w => ({ word: w.word, picture: w.picture }))
);
