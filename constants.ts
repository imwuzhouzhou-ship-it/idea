import { Coach, Poem } from './types';

export const COACHES: Coach[] = [
  {
    id: 'beibei',
    name: 'BeiBei',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BeiBei&backgroundColor=c0aede',
    personality: 'Cheerful & Energetic',
    color: 'bg-indigo-100 text-indigo-700 border-indigo-200'
  },
  {
    id: 'sensei',
    name: 'Sensei Wu',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sensei&backgroundColor=b6e3f4&clothing=collarAndSweater',
    personality: 'Calm & Wise',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200'
  },
  {
    id: 'sparky',
    name: 'Sparky',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sparky&backgroundColor=ffdfbf',
    personality: 'Fun & Fast',
    color: 'bg-orange-100 text-orange-700 border-orange-200'
  }
];

export const MOCK_POEMS: Poem[] = [
  {
    id: '1',
    title: 'Thoughts in the Silent Night',
    author: 'Li Bai (Tang Dynasty)',
    translation: 'The moonlight is shining before my bed, I suspect it is frost on the ground...',
    content: [
      '床前明月光',
      '疑是地上霜',
      '举头望明月',
      '低头思故乡'
    ],
    grade: 2,
    tags: ['Learning', 'Nature'],
    badges: {
      fill: true,
      puzzle: true,
      story: true,
      relay: false,
      master: false
    }
  },
  {
    id: '2',
    title: 'To Wang Lun',
    author: 'Li Bai',
    translation: 'Li Bai is about to leave by boat, Suddenly hearing the sound of stamping and singing...',
    content: [
      '李白乘舟将欲行',
      '忽闻岸上踏歌声',
      '桃花潭水深千尺',
      '不及汪伦送我情'
    ],
    grade: 2,
    tags: ['New', 'Friendship'],
    badges: {
      fill: false,
      puzzle: false,
      story: false,
      relay: false,
      master: false
    }
  },
  {
    id: '3',
    title: 'Spring Dawn',
    author: 'Meng Haoran',
    translation: 'In spring I sleep, unaware morning is here; From everywhere comes the sound of birds...',
    content: [
      '春眠不觉晓',
      '处处闻啼鸟',
      '夜来风雨声',
      '花落知多少'
    ],
    grade: 1,
    tags: ['Classic'],
    badges: {
      fill: true,
      puzzle: true,
      story: true,
      relay: true,
      master: true
    }
  }
];
