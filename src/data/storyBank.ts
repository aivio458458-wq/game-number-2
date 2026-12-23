import type {StoryPage} from '../types/game';

export interface StoryTemplate {
  id: string;
  theme: 'animals' | 'friendship' | 'moral' | 'space';
  title: string;
  moral: string;
  pages: StoryPage[];
  question: {
    prompt: string;
    options: [string, string, string, string];
    answerIndex: number;
    hint: string;
    explanation: string;
  };
}

export const STORY_BANK: StoryTemplate[] = [
  {
    id: 'story-fox-bridge',
    theme: 'animals',
    title: 'Wondy & the Pebble Bridge',
    moral: 'Small steady steps solve big problems.',
    pages: [
      {
        title: 'The Rushing Brook',
        text: 'One sunny morning, Wondy the explorer fox reached a sparkling brook. A tiny duckling waved from the far bank looking worried.',
        emoji: '🦊',
        accent: '#0EA5E9',
      },
      {
        title: 'A Clever Plan',
        text: 'Instead of giving up, Wondy gathered flat smooth stones. “One pebble won’t cross the water, but many together can build a bridge!”',
        emoji: '🪨',
        accent: '#10B981',
        choice: {
          prompt: 'How should Wondy build the bridge?',
          options: [
            {label: 'Place big flat stones first', feedback: 'Smart choice! Wide stones stay steady in the stream.'},
            {label: 'Toss pebbles randomly', feedback: 'Oops, random stones sink! Careful placement works best.'},
          ],
        },
      },
      {
        title: 'Safe Across',
        text: 'Soon the duckling hopped right across and cheered. Together they shared sweet berries under the shady willow tree.',
        emoji: '🦆',
        accent: '#F59E0B',
      },
    ],
    question: {
      prompt: 'How did Wondy help the duckling cross the brook?',
      options: [
        'By building a flat stone bridge',
        'By flying over with balloons',
        'By calling a train',
        'By waiting for winter snow',
      ],
      answerIndex: 0,
      hint: 'Think of what Wondy gathered beside the water.',
      explanation: 'Wondy placed flat steady stones one by one to make a bridge.',
    },
  },
  {
    id: 'story-owl-lantern',
    theme: 'animals',
    title: 'Pip the Owl’s Lost Lantern',
    moral: 'Asking friends for help makes hard days brighter.',
    pages: [
      {
        title: 'Twilight in Pine Grove',
        text: 'As soft purple clouds floated in, Pip the owl noticed her glowing firefly lantern was missing from her branch.',
        emoji: '🦉',
        accent: '#6366F1',
      },
      {
        title: 'Teamwork Under the Stars',
        text: 'Squirrel checked the tall oaks, Badger peeked behind fern leaves, and Frog listened closely beside the pond.',
        emoji: '🐿️',
        accent: '#8B5CF6',
        choice: {
          prompt: 'Where should the friends look next?',
          options: [
            {label: 'Follow the soft golden glow', feedback: 'Yes! Following clues leads straight to the lantern.'},
            {label: 'Close their eyes tightly', feedback: 'Opening eyes and teamwork always spot clues faster!'},
          ],
        },
      },
      {
        title: 'Warm Glow Returns',
        text: 'Right beneath a daisy bush, the lantern twinkled safely. Pip thanked everyone with cozy cinnamon cocoa.',
        emoji: '🏮',
        accent: '#F97316',
      },
    ],
    question: {
      prompt: 'Who helped Pip find the lost lantern?',
      options: ['Only a robot', 'Her forest friends', 'A sleeping whale', 'Nobody'],
      answerIndex: 1,
      hint: 'Squirrel, Badger, and Frog joined in.',
      explanation: 'Working together with friends helped spot the lantern quickly.',
    },
  },
  {
    id: 'story-shared-umbrella',
    theme: 'friendship',
    title: 'The Big Yellow Umbrella',
    moral: 'Sharing turns a rainy day into a joyful memory.',
    pages: [
      {
        title: 'Pitter-Patter Morning',
        text: 'Fat silver raindrops began tapping on the playground. Maya opened her bright yellow umbrella just as Sam ran out without one.',
        emoji: '☂️',
        accent: '#F59E0B',
      },
      {
        title: 'Room for Two',
        text: 'Maya waved and smiled. “Plenty of sunshine fits under here for both of us!” They splashed playfully past every puddle.',
        emoji: '🤝',
        accent: '#10B981',
        choice: {
          prompt: 'What is the kindest thing to do when a friend forgets a coat?',
          options: [
            {label: 'Share the umbrella together', feedback: 'Wonderful kindness! Two friends stay dry and happy.'},
            {label: 'Run ahead alone', feedback: 'Sharing brings way more smiles than hurrying off.'},
          ],
        },
      },
      {
        title: 'Rainbow Surprise',
        text: 'When the rain stopped, a giant seven-color rainbow stretched across the schoolyard just as they arrived smiling.',
        emoji: '🌈',
        accent: '#EC4899',
      },
    ],
    question: {
      prompt: 'What appeared in the sky after Maya and Sam walked together?',
      options: ['A snowstorm', 'A giant rainbow', 'A volcano', 'A spaceship'],
      answerIndex: 1,
      hint: 'Sunlight plus raindrops makes seven bright colors.',
      explanation: 'A cheerful rainbow appeared right as they reached school.',
    },
  },
  {
    id: 'story-talent-show',
    theme: 'friendship',
    title: 'Leo’s Quiet Melody',
    moral: 'Encouraging friends helps everyone shine.',
    pages: [
      {
        title: 'Stage Jitters',
        text: 'Leo loved playing wooden flute tunes, but before the class music show his knees felt as wobbly as jelly.',
        emoji: '🪈',
        accent: '#0EA5E9',
      },
      {
        title: 'A Brave Cheer',
        text: 'His best friend Nora hummed the opening beat gently. “Just play for us, Leo—we love your music!”',
        emoji: '🎶',
        accent: '#EC4899',
        choice: {
          prompt: 'How did Leo calm his nervous butterflies?',
          options: [
            {label: 'Take a slow breath & smile', feedback: 'Yes! Deep breaths steady your hands and voice.'},
            {label: 'Hide behind the curtain', feedback: 'Trying bravely with friends cheering feels so proud!'},
          ],
        },
      },
      {
        title: 'Loud Applause',
        text: 'Every sweet note floated across the hall. When Leo finished, the whole class stood up clapping and grinning.',
        emoji: '👏',
        accent: '#F59E0B',
      },
    ],
    question: {
      prompt: 'What helped Leo feel brave enough to play his flute?',
      options: [
        'Kind encouragement from Nora',
        'A giant thunderstorm',
        'Forgetting his flute',
        'Leaving school early',
      ],
      answerIndex: 0,
      hint: 'A good friend believes in you.',
      explanation: 'Nora’s cheering words helped Leo play proudly.',
    },
  },
  {
    id: 'story-turtle-garden',
    theme: 'moral',
    title: 'Tilly’s Patient Seed',
    moral: 'Patience and care help wonderful things grow.',
    pages: [
      {
        title: 'One Tiny Seed',
        text: 'Tilly the turtle planted a tiny striped seed in soft warm soil. The very next morning she checked—nothing had popped up yet!',
        emoji: '🐢',
        accent: '#10B981',
      },
      {
        title: 'Care Every Day',
        text: 'Instead of digging it up, Tilly gave it a gentle sip of water and moved the pot into morning sunlight every single day.',
        emoji: '💧',
        accent: '#0EA5E9',
        choice: {
          prompt: 'What does a sleeping seed need to sprout?',
          options: [
            {label: 'Water, soil, and patience', feedback: 'Spot on! Seeds grow at their own peaceful pace.'},
            {label: 'Digging it up hourly', feedback: 'Digging stops roots from settling down.'},
          ],
        },
      },
      {
        title: 'A Sunny Bloom',
        text: 'Two weeks later, a bright green sprout uncurled into the tallest sunflower on the whole porch. Patience paid off!',
        emoji: '🌻',
        accent: '#F59E0B',
      },
    ],
    question: {
      prompt: 'What lesson did Tilly learn from her sunflower seed?',
      options: [
        'Patience helps things grow',
        'Seeds never need water',
        'Plants like dark closets',
        'Turtles should stop gardening',
      ],
      answerIndex: 0,
      hint: 'Good things take time and daily care.',
      explanation: 'Daily water, sunlight, and patience grew a tall bright sunflower.',
    },
  },
  {
    id: 'story-honest-kite',
    theme: 'moral',
    title: 'The Golden Kite String',
    moral: 'Telling the truth builds lasting trust.',
    pages: [
      {
        title: 'A Gusty Breeze',
        text: 'Ben borrowed his sister’s favorite rainbow kite. Suddenly a playful wind gust tangled its tail high in a berry bush.',
        emoji: '🪁',
        accent: '#F97316',
      },
      {
        title: 'The Right Choice',
        text: 'Ben felt nervous, yet he walked straight to his sister and honestly explained what happened and offered to mend the ribbon.',
        emoji: '💛',
        accent: '#F59E0B',
        choice: {
          prompt: 'What happens when you tell the truth right away?',
          options: [
            {label: 'People trust you more', feedback: 'Exactly! Honesty lets everyone fix things together.'},
            {label: 'Problems magically vanish', feedback: 'Hiding mistakes makes them bigger, not smaller.'},
          ],
        },
      },
      {
        title: 'Flying Higher',
        text: 'His sister smiled warmly. Together they tied a brighter golden tail, and the kite soared higher than ever before.',
        emoji: '✨',
        accent: '#0EA5E9',
      },
    ],
    question: {
      prompt: 'Why was Ben’s sister happy even after the kite tangled?',
      options: [
        'Ben was honest and helped fix it',
        'Ben hid the kite under a bed',
        'Ben blamed the neighbor’s cat',
        'The kite fell into the ocean',
      ],
      answerIndex: 0,
      hint: 'Truth plus teamwork saved the day.',
      explanation: 'Honesty builds trust and makes fixing mistakes easy.',
    },
  },
  {
    id: 'story-comet-postcard',
    theme: 'space',
    title: 'Captain Nova & the Sleepy Comet',
    moral: 'Curiosity turns distant unknowns into adventures.',
    pages: [
      {
        title: 'Sparkling Orbit',
        text: 'Aboard the tiny silver ship Starhop, Captain Nova spotted a glowing blue comet slowing down past Saturn’s icy rings.',
        emoji: '🚀',
        accent: '#6366F1',
      },
      {
        title: 'Charting the Trail',
        text: 'Nova tuned the telescope and discovered the comet left sparkles of ice dust wherever sunlight warmed its side.',
        emoji: '☄️',
        accent: '#0EA5E9',
        choice: {
          prompt: 'What should a careful space explorer record?',
          options: [
            {label: 'Color, speed, and star map notes', feedback: 'Brilliant science! Good notes teach everyone back home.'},
            {label: 'Nothing at all', feedback: 'Explorers share discoveries so the whole world learns!'},
          ],
        },
      },
      {
        title: 'Message to Earth',
        text: 'Nova beamed cheerful drawings of Saturn’s rings back to classrooms on Earth. Kids everywhere gazed up wondering what comes next.',
        emoji: '🪐',
        accent: '#8B5CF6',
      },
    ],
    question: {
      prompt: 'What makes a comet’s glowing tail shine in space?',
      options: [
        'Sunlight warming its ice and dust',
        'Paint brushed by astronauts',
        'Blinking traffic lights',
        'Giant campfires',
      ],
      answerIndex: 0,
      hint: 'Read page 2—sunlight warms something icy.',
      explanation: 'When comets fly closer to the Sun, warm ice turns into glowing trails.',
    },
  },
  {
    id: 'story-moon-bakery',
    theme: 'space',
    title: 'Starlight Picnic on the Moon',
    moral: 'Every journey feels warmer when you bring kindness along.',
    pages: [
      {
        title: 'Bouncy Steps',
        text: 'Three junior astronauts hopped gently on the dusty Moon. Because gravity is weaker there, every step felt like a joyful bounce!',
        emoji: '👩‍🚀',
        accent: '#4F46E5',
      },
      {
        title: 'Blue Marble View',
        text: 'Sitting beside a smooth crater, they watched bright blue-and-green Earth floating calmly against velvet black stars.',
        emoji: '🌍',
        accent: '#0284C7',
        choice: {
          prompt: 'Why did Earth look so precious from the Moon?',
          options: [
            {label: 'It is our one shared home', feedback: 'Yes! Protecting Earth keeps air, seas, and life thriving.'},
            {label: 'It looked like a giant orange', feedback: 'Earth shines blue and green with oceans and forests!'},
          ],
        },
      },
      {
        title: 'Promise Under Stars',
        text: 'Before hopping back into the lander, all three promised to plant a tree as soon as they returned home.',
        emoji: '🌱',
        accent: '#10B981',
      },
    ],
    question: {
      prompt: 'Why could the astronauts bounce so high on the Moon?',
      options: [
        'The Moon has weaker gravity',
        'They wore magic frog hats',
        'The ground was a trampoline',
        'Wind blew them upward',
      ],
      answerIndex: 0,
      hint: 'Gravity pulls much softer on the Moon than on Earth.',
      explanation: 'Moon gravity is about one-sixth as strong as Earth’s gravity.',
    },
  },
];
