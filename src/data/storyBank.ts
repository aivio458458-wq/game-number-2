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
    title: 'Wondy aur Pathar ka Pul',
    moral: 'Chhote aur lagatar qadam barhi mushkil ko aasaan kar dete hain.',
    pages: [
      {
        title: 'Tez Behta Nala',
        text: 'Ek dhoop bhari subah, Wondy lomri ek chamakte nale ke paas pahuncha. Doosre kinare se ek chhota batakh ka bacha pareshan ho kar haath hila raha tha.',
        emoji: '🦊',
        accent: '#0EA5E9',
      },
      {
        title: 'Ek Samajhdar Plan',
        text: 'Haar manne ke bajaye Wondy ne chikne aur chaptay pathar jama kiye. “Ek pathar se rasta nahi banta, magar sab mil kar pul bana sakte hain!”',
        emoji: '🪨',
        accent: '#10B981',
        choice: {
          prompt: 'Wondy ko pul kaise banana chahiye?',
          options: [
            {
              label: 'Pehle barhe aur chaptay pathar rakhe',
              feedback: 'Shabash! Barhe chaptay pathar paani mein mazbooti se tikte hain.',
            },
            {
              label: 'Pathar idhar udhar phenk de',
              feedback: 'Arrey, bikhre hue pathar doob jate hain! Dhyan se rakhna behtar hai.',
            },
          ],
        },
      },
      {
        title: 'Khairiyat se Paar',
        text: 'Thori der mein batakh ka bacha kood kar paar aa gaya aur khush ho gaya. Dono ne darakht ki chhaon mein meethi berries baant kar khayein.',
        emoji: '🦆',
        accent: '#F59E0B',
      },
    ],
    question: {
      prompt: 'Wondy ne batakh ke bache ki nala paar karne mein madad kaise ki?',
      options: [
        'Chaptay patharon ka pul bana kar',
        'Gubbaron se urh kar',
        'Train bula kar',
        'Sardi ki barf ka intezar kar ke',
      ],
      answerIndex: 0,
      hint: 'Socho Wondy ne paani ke kinare kya jama kiya tha.',
      explanation: 'Wondy ne ek ek kar ke chaptay pathar rakh kar mazboot pul banaya.',
    },
  },
  {
    id: 'story-owl-lantern',
    theme: 'animals',
    title: 'Pip Ullu ka Khoya Hua Lantern',
    moral: 'Doston se madad maangne se mushkil waqt aasaan ho jata hai.',
    pages: [
      {
        title: 'Pine Grove ki Shaam',
        text: 'Jab halke jamni baadal aasmaan par aaye, Pip ullu ne dekha ke us ka chamakta jugnu wala lantern shaakh se gayab hai.',
        emoji: '🦉',
        accent: '#6366F1',
      },
      {
        title: 'Sitaron ke Neeche Teamwork',
        text: 'Gulehri ne oonche darakhton par dekha, Badger ne patton ke peeche jhaanka, aur Mendhak ne talaab ke kinare ghor se suna.',
        emoji: '🐿️',
        accent: '#8B5CF6',
        choice: {
          prompt: 'Doston ko ab kahan dhoondhna chahiye?',
          options: [
            {
              label: 'Halki sunehri roshni ka peecha karein',
              feedback: 'Bilkul sahi! Isharon ko dekhne se seedha lantern milta hai.',
            },
            {
              label: 'Aankhein zor se band kar lein',
              feedback: 'Aankhein khol kar mil jul kar dhoondhne se har cheez jaldi milti hai!',
            },
          ],
        },
      },
      {
        title: 'Roshni Wapas Mil Gayi',
        text: 'Phoolon ki jhari ke neeche lantern surakshit chamak raha tha. Pip ne sab doston ko garam chocolate pila kar shukriya kaha.',
        emoji: '🏮',
        accent: '#F97316',
      },
    ],
    question: {
      prompt: 'Pip ko khoya hua lantern dhoondhne mein kis ne madad ki?',
      options: ['Sirf ek robot ne', 'Us ke jungle wale doston ne', 'Ek soyi hui whale ne', 'Kisi ne nahi'],
      answerIndex: 1,
      hint: 'Gulehri, Badger aur Mendhak sab shaamil hue thay.',
      explanation: 'Doston ke saath mil kar kaam karne se lantern jaldi mil gaya.',
    },
  },
  {
    id: 'story-shared-umbrella',
    theme: 'friendship',
    title: 'Barhi Peeli Chhatri',
    moral: 'Apni cheezein baantne se barish wala din bhi khushiyon bhara ban jata hai.',
    pages: [
      {
        title: 'Rimjhim Subah',
        text: 'Barish ki chandi jaisi boondein maidan par girne lagein. Maya ne apni peeli chhatri kholi to dekha ke Sam bina chhatri ke bheeg raha tha.',
        emoji: '☂️',
        accent: '#F59E0B',
      },
      {
        title: 'Do ke Liye Jagah',
        text: 'Maya muskurayi aur boli, “Yahan hum dono ke liye poori jagah hai!” Dono hanste hue paani ke chhote talaabon se guzarne lage.',
        emoji: '🤝',
        accent: '#10B981',
        choice: {
          prompt: 'Agar dost apna coat ya chhatri bhool jaye to kya karna chahiye?',
          options: [
            {
              label: 'Chhatri mil kar istemal karein',
              feedback: 'Bohat khoob! Dono dost sukhe aur khush rahte hain.',
            },
            {
              label: 'Akele bhaag kar aage nikal jayein',
              feedback: 'Mil kar chalne se zyada muskurahat milti hai.',
            },
          ],
        },
      },
      {
        title: 'Qaus-e-Qazah ka Surprise',
        text: 'Jaise hi barish ruki, school ke oopar saat rangon ka barha rainbow chamak utha aur dono muskurate hue pahunch gaye.',
        emoji: '🌈',
        accent: '#EC4899',
      },
    ],
    question: {
      prompt: 'Maya aur Sam ke school pahunchne par aasmaan mein kya nazar aaya?',
      options: ['Barfani toofan', 'Ek barha rainbow', 'Ek volcano', 'Ek spaceship'],
      answerIndex: 1,
      hint: 'Dhoop aur barish mil kar saat chamakte rang banate hain.',
      explanation: 'Dono ke school pahunchte hi khoobsurat rainbow nikal aaya.',
    },
  },
  {
    id: 'story-talent-show',
    theme: 'friendship',
    title: 'Leo ki Meethi Dhun',
    moral: 'Doston ki hausla afzai sab ko chamakne mein madad karti hai.',
    pages: [
      {
        title: 'Stage ki Ghabrahat',
        text: 'Leo ko lakri ki bansuri bajana bohat pasand tha, magar class ke music show se pehle us ki taangein ghabrahat se kaanp rahi thi.',
        emoji: '🪈',
        accent: '#0EA5E9',
      },
      {
        title: 'Ek Pyaara Sa Sahara',
        text: 'Us ki behtareen dost Nora ne halke se dhun gungunayi aur boli, “Bas hamare liye bajao Leo—hamein tumhara music bohat pasand hai!”',
        emoji: '🎶',
        accent: '#EC4899',
        choice: {
          prompt: 'Leo ne apni ghabrahat kaise door ki?',
          options: [
            {
              label: 'Gehri saans li aur muskuraya',
              feedback: 'Bilkul sahi! Gehri saans lene se dil aur haath pur-sukoon hote hain.',
            },
            {
              label: 'Parde ke peeche chhup gaya',
              feedback: 'Doston ke pyaar ke saath koshish karne se bohat fakhr hota hai!',
            },
          ],
        },
      },
      {
        title: 'Zordaar Taaliyan',
        text: 'Bansuri ki har meethi aawaz poore hall mein goonj gayi. Jab Leo ne khatam kiya to poori class khari ho kar taaliyan bajane lagi.',
        emoji: '👏',
        accent: '#F59E0B',
      },
    ],
    question: {
      prompt: 'Leo ko bansuri bajane ki himmat kis cheez se mili?',
      options: [
        'Nora ki pyaari hausla afzai se',
        'Ek tez bijli ke toofan se',
        'Bansuri bhool jane se',
        'School jaldi chhorne se',
      ],
      answerIndex: 0,
      hint: 'Ek acha dost hamesha yaqeen rakhta hai.',
      explanation: 'Nora ke meethay alfaaz ne Leo ka confidence barha diya.',
    },
  },
  {
    id: 'story-turtle-garden',
    theme: 'moral',
    title: 'Tilly ka Sabr Wala Beej',
    moral: 'Sabr aur dekhbhal se khoobsurat cheezein ugti hain.',
    pages: [
      {
        title: 'Ek Chhota Sa Beej',
        text: 'Tilly kachhwe ne narm mitti mein ek chhota sa beej boya. Agli hi subah us ne dekha to abhi kuch bhi bahar nahi nikla tha!',
        emoji: '🐢',
        accent: '#10B981',
      },
      {
        title: 'Rozana Dekhbhal',
        text: 'Beej ko khodne ke bajaye Tilly ne roz use halka paani diya aur gamla subah ki pyaari dhoop mein rakha.',
        emoji: '💧',
        accent: '#0EA5E9',
        choice: {
          prompt: 'Soye hue beej ko ugnay ke liye kya chahiye?',
          options: [
            {
              label: 'Paani, mitti aur sabr',
              feedback: 'Bilkul theek! Beej apne sakoon wale waqt par ugtay hain.',
            },
            {
              label: 'Har ghante mitti khod kar dekhna',
              feedback: 'Baar baar khodne se jarein mazboot nahi ho paati.',
            },
          ],
        },
      },
      {
        title: 'Dhoop Jaisa Phool',
        text: 'Do haftay baad ek hara paudha nikla aur pooray bagh ka sab se ooncha surajmukhi ban gaya. Sabr ka phal meetha hota hai!',
        emoji: '🌻',
        accent: '#F59E0B',
      },
    ],
    question: {
      prompt: 'Tilly ne apne surajmukhi ke beej se kya sabaq seekha?',
      options: [
        'Sabr se cheezein achi tarah ugti hain',
        'Beejon ko paani nahi chahiye',
        'Paudhon ko andheri almari pasand hai',
        'Kachhwon ko baghbani nahi karni chahiye',
      ],
      answerIndex: 0,
      hint: 'Achi cheezon mein waqt aur roz ki dekhbhal lagti hai.',
      explanation: 'Rozana paani, dhoop aur sabr ne ek ooncha surajmukhi uga diya.',
    },
  },
  {
    id: 'story-honest-kite',
    theme: 'moral',
    title: 'Sunehri Patang ki Dor',
    moral: 'Sach bolne se hamesha bharosa mazboot hota hai.',
    pages: [
      {
        title: 'Tez Hawa ka Jhonka',
        text: 'Ben ne apni behan ki pasandeeda rainbow patang li. Achanak tez hawa se patang ki poonch jhari mein ulajh gayi.',
        emoji: '🪁',
        accent: '#F97316',
      },
      {
        title: 'Sahi Faisla',
        text: 'Ben thora ghabraya, magar seedha behan ke paas gaya aur sach sach bata kar patang theek karne ki peshkash ki.',
        emoji: '💛',
        accent: '#F59E0B',
        choice: {
          prompt: 'Fauran sach bolne se kya hota hai?',
          options: [
            {
              label: 'Log aap par zyada bharosa karte hain',
              feedback: 'Bilkul sahi! Sachai se sab mil kar ghalti theek kar lete hain.',
            },
            {
              label: 'Mushkilein jadoo se gayab ho jati hain',
              feedback: 'Ghalti chhupane se woh barh jati hai, khatam nahi hoti.',
            },
          ],
        },
      },
      {
        title: 'Aur Oonchi Uraan',
        text: 'Behan pyaar se muskurayi. Dono ne mil kar nayi sunehri poonch bandhi aur patang pehle se bhi zyada oonchi urhi.',
        emoji: '✨',
        accent: '#0EA5E9',
      },
    ],
    question: {
      prompt: 'Patang ulajhne ke bawajood Ben ki behan kyun khush hui?',
      options: [
        'Ben ne sach bola aur theek karne mein madad ki',
        'Ben ne patang palang ke neeche chhupa di',
        'Ben ne billi par ilzam laga diya',
        'Patang samundar mein gir gayi',
      ],
      answerIndex: 0,
      hint: 'Sachai aur teamwork ne din acha bana diya.',
      explanation: 'Sachai se bharosa barhta hai aur masla aasaani se hal ho jata hai.',
    },
  },
  {
    id: 'story-comet-postcard',
    theme: 'space',
    title: 'Nova ka Chand Wala Lantern',
    moral: 'Nayi cheezein daryaft karne ke liye tajassus zaroori hai!',
    pages: [
      {
        title: 'Chamakta Hua Safar',
        text: 'Commander Nova apna aaramdeh spaceship urate hue chamakte lantern ke saath chand ki taraf gayi. Raaste mein sitaron ki chamak us ka rasta dikha rahi thi.',
        emoji: '🚀',
        accent: '#6366F1',
      },
      {
        title: 'Chand ki Satah Par',
        text: 'Telescope se dekhte hue Nova ne paya ke chand par chamakte hue gaddhay (craters) hain jin par suraj ki roshni motiyon ki tarah chamak rahi thi.',
        emoji: '☄️',
        accent: '#0EA5E9',
        choice: {
          prompt: 'Ek samajhdar space explorer ko kya likhna chahiye?',
          options: [
            {
              label: 'Rang, raftaar aur sitaron ka naqsha',
              feedback: 'Shabash! Ache notes se zameen par sab log naya ilm seekhte hain.',
            },
            {
              label: 'Kuch bhi nahi',
              feedback: 'Explorers apni khoj sab ke saath baantte hain!',
            },
          ],
        },
      },
      {
        title: 'Zameen ke Naam Paigham',
        text: 'Nova ne chamakte gaddhon aur grahon ki khoobsurat tasveerein zameen ke schools ko bhejein. Bacche aasmaan dekh kar hairan aur khush ho gaye.',
        emoji: '🪐',
        accent: '#8B5CF6',
      },
    ],
    question: {
      prompt: 'Nova ne Chand par kya daryaft kiya?',
      options: [
        'Khajoor ke darakht',
        'Narangi rang ke jharne',
        'Chamakte hue gaddhay',
        'Masroof trains',
      ],
      answerIndex: 2,
      hint: 'Doosre page par dekho—chand ki satah par suraj ki roshni mein kya chamak raha tha.',
      explanation: 'Chand par gole gole gaddhay (craters) hain jo roshni mein khoob chamakte hain.',
    },
  },
  {
    id: 'story-moon-bakery',
    theme: 'space',
    title: 'Chand par Sitaron ki Picnic',
    moral: 'Har safar aur pyaara lagta hai jab hum meharbani saath rakhein.',
    pages: [
      {
        title: 'Uchhaltay Hue Qadam',
        text: 'Teen chhote astronauts ne chand ki mitti par halkay qadam rakhe. Wahan gravity kam hoti hai, is liye har qadam hawai chhalang jaisa laga!',
        emoji: '👩‍🚀',
        accent: '#4F46E5',
      },
      {
        title: 'Neelay Siyare ka Nazara',
        text: 'Ek chikne crater ke paas baith kar unhon ne chamakti neeli aur hari Zameen ko kaale sitaron ke beech tairte dekha.',
        emoji: '🌍',
        accent: '#0284C7',
        choice: {
          prompt: 'Zameen chand se itni qeemti kyun lagti hai?',
          options: [
            {
              label: 'Kyunke yeh hum sab ka ek hi ghar hai',
              feedback: 'Bilkul sahi! Zameen ki hifazat se hawa, samundar aur zindagi mehfooz rehti hai.',
            },
            {
              label: 'Kyunke woh ek malte jaisi dikhti hai',
              feedback: 'Zameen samundaron aur jangalon ki wajah se neeli aur hari dikhti hai!',
            },
          ],
        },
      },
      {
        title: 'Sitaron ke Neeche Wada',
        text: 'Wapas spaceship mein baithne se pehle teeno ne wada kiya ke ghar pahunchte hi ek naya darakht zaroor lagayenge.',
        emoji: '🌱',
        accent: '#10B981',
      },
    ],
    question: {
      prompt: 'Astronauts chand par itna ooncha kyun uchhal sakte thay?',
      options: [
        'Chand par gravity kam hoti hai',
        'Unhon ne jadoo wali topi pehni thi',
        'Zameen trampoline bani hui thi',
        'Hawa ne unhein upar dhakela tha',
      ],
      answerIndex: 0,
      hint: 'Chand par kheenchne ki taqat Zameen se kam hoti hai.',
      explanation: 'Chand ki gravity Zameen ke muqable mein taqreeban chhata hissa hoti hai.',
    },
  },
];
