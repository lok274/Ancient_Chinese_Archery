/** Short readings and two three-option questions for each knowledge challenge. */
export type EducationalObjective = 'OBJ-TECH' | 'OBJ-IDENTITY' | 'OBJ-PEER' | 'OBJ-HK';

export type QuizSourceBlock =
  | { type: 'para'; text: string }
  | { type: 'quote'; text: string; attribution: string }
  | { type: 'fact'; label: string; value: string }
  | { type: 'image'; src: string; caption: string };

export interface QuizQuestion {
  id: string;
  objective: EducationalObjective;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceBlockRefs: number[];
}

export interface QuizSource {
  stageId: string;
  title: string;
  objective: EducationalObjective;
  estimatedReadSeconds: number;
  blocks: QuizSourceBlock[];
  questions: QuizQuestion[];
}

export const STAGE_QUIZ_BANK: Record<string, QuizSource> = {
  rank_wusheng: {
    stageId: 'rank_wusheng',
    title: '射箭態度與合作',
    objective: 'OBJ-IDENTITY',
    estimatedReadSeconds: 15,
    blocks: [
      {
        type: 'para',
        text: '傳統射藝重視禮貌和自我反省。射不中時，先冷靜檢查自己的姿勢和瞄準方法，再試一次。',
      },
      {
        type: 'para',
        text: '和同學一起練習時，可以輪流觀察、分享風向和互相鼓勵，幫助大家進步。',
      },
    ],
    questions: [
      {
        id: 'Q-30M-1',
        objective: 'OBJ-IDENTITY',
        stem: '射不中時，應該怎樣做？',
        options: ['責怪其他人', '檢查姿勢，再試一次', '立即放棄'],
        correctIndex: 1,
        explanation: '先檢查自己的姿勢和瞄準方法，有助下次做得更好。',
        sourceBlockRefs: [0],
      },
      {
        id: 'Q-30M-3',
        objective: 'OBJ-PEER',
        stem: '同學練習射箭時，你可以怎樣幫忙？',
        options: ['觀察風向，分享心得', '一直催促他快點射', '嘲笑他射不中'],
        correctIndex: 0,
        explanation: '輪流觀察、分享風向和互相鼓勵，可以幫助大家進步。',
        sourceBlockRefs: [1],
      },
    ],
  },
  rank_xiucai: {
    stageId: 'rank_xiucai',
    title: '現代弓箭小知識',
    objective: 'OBJ-TECH',
    estimatedReadSeconds: 15,
    blocks: [
      {
        type: 'para',
        text: '現代弓箭會用碳纖維和鋁等材料。製作器材時，要考慮重量和強度，讓器材適合射手使用。',
      },
      {
        type: 'para',
        text: '複合弓兩端有叫做「凸輪」的裝置。拉滿弓後，凸輪可以減少維持拉弓所需的力，讓射手較容易保持瞄準。',
      },
    ],
    // https://www.worldarchery.sport/sport/equipment/compound
    questions: [
      {
        id: 'Q-50M-1',
        objective: 'OBJ-TECH',
        stem: '哪種材料會用來製作現代弓箭？',
        options: ['棉花', '碳纖維', '橡皮泥'],
        correctIndex: 1,
        explanation: '現代弓箭會使用碳纖維和鋁等材料，兼顧重量和強度。',
        sourceBlockRefs: [0],
      },
      {
        id: 'Q-50M-2',
        objective: 'OBJ-TECH',
        stem: '複合弓的凸輪有甚麼作用？',
        options: ['幫箭轉彎', '替射手計分', '拉滿弓後較省力'],
        correctIndex: 2,
        explanation: '凸輪能減少拉滿弓後所需的維持拉力，讓射手較容易保持瞄準。',
        sourceBlockRefs: [1],
      },
    ],
  },
  rank_juren: {
    stageId: 'rank_juren',
    title: '奧運射箭與互相支持',
    objective: 'OBJ-IDENTITY',
    estimatedReadSeconds: 15,
    blocks: [
      {
        type: 'fact',
        label: '2008年北京奧運',
        value: '中國選手張娟娟贏得女子個人射箭金牌。她在決賽以110比109勝出。',
      },
      {
        type: 'para',
        text: '團體練習需要互相支持。隊友遇到困難時，可以鼓勵他冷靜，並一起商量下一步。',
      },
    ],
    // https://www.worldarchery.sport/news/99131/14-august-2008-zhang-chn-takes-gold-break-koreas-24-year-reign
    questions: [
      {
        id: 'Q-70M-1',
        objective: 'OBJ-IDENTITY',
        stem: '張娟娟在2008年北京奧運贏得甚麼獎牌？',
        options: ['銅牌', '銀牌', '金牌'],
        correctIndex: 2,
        explanation: '張娟娟在2008年北京奧運贏得女子個人射箭金牌。',
        sourceBlockRefs: [0],
      },
      {
        id: 'Q-70M-4',
        objective: 'OBJ-PEER',
        stem: '隊友表現落後時，怎樣做較好？',
        options: ['鼓勵冷靜，一起商量', '叫他立即放棄', '取笑他的表現'],
        correctIndex: 0,
        explanation: '互相鼓勵和商量，可以幫助隊友冷靜面對困難。',
        sourceBlockRefs: [1],
      },
    ],
  },
  rank_zhuangyuan: {
    stageId: 'rank_zhuangyuan',
    title: '古人怎樣製弓',
    objective: 'OBJ-TECH',
    estimatedReadSeconds: 15,
    blocks: [
      {
        type: 'para',
        text: '古書《考工記》記載，製弓會用木或竹、角、筋、膠、絲和漆。膠用來黏合材料，絲用來加固，漆用來保護弓身、抵擋濕氣。',
      },
      {
        type: 'para',
        text: '《考工記》亦提到要按用弓者的體格等條件製弓。選擇適合自己的弓，有助控制和瞄準。',
      },
    ],
    // 《周禮·考工記·弓人》 https://ctext.org/wiki.pl?chapter=256834&if=gb
    questions: [
      {
        id: 'Q-90M-1',
        objective: 'OBJ-TECH',
        stem: '古人製弓時，膠有甚麼用途？',
        options: ['用來瞄準', '黏合不同材料', '用來計分'],
        correctIndex: 1,
        explanation: '膠把不同材料黏在一起，是古代製弓材料之一。',
        sourceBlockRefs: [0],
      },
      {
        id: 'Q-90M-2',
        objective: 'OBJ-IDENTITY',
        stem: '選弓時，應該考慮甚麼？',
        options: ['只選最大把的弓', '只看弓的顏色', '自己的體格和控制能力'],
        correctIndex: 2,
        explanation: '古人已懂得按用弓者的體格製弓，適合自己的器材有助控制和瞄準。',
        sourceBlockRefs: [1],
      },
    ],
  },
  'heritage-hk': {
    stageId: 'heritage-hk',
    title: '香港射藝交流',
    objective: 'OBJ-HK',
    estimatedReadSeconds: 15,
    blocks: [
      {
        type: 'para',
        text: '中國香港中華傳統弓總會會舉辦課程和射箭活動，讓大家認識中華傳統弓箭文化。',
      },
      {
        type: 'para',
        text: '香港射手會與內地及海外射手交流。大家透過學習和比賽，分享射箭技術，認識彼此的文化。',
      },
    ],
    // https://www.chinese-archery.org/archery-activities
    questions: [
      {
        id: 'Q-HK-1',
        objective: 'OBJ-HK',
        stem: '香港射手可以怎樣與內地射手交流？',
        options: ['參加交流活動和比賽', '只看天氣報告', '只收集獎牌相片'],
        correctIndex: 0,
        explanation: '香港與內地射手可透過學習和比賽交流，分享射箭技術和文化。',
        sourceBlockRefs: [1],
      },
      {
        id: 'Q-HK-2',
        objective: 'OBJ-HK',
        stem: '參加傳統射箭課程，可以認識甚麼？',
        options: ['游泳姿勢', '中華傳統弓箭文化', '鋼琴指法'],
        correctIndex: 1,
        explanation: '傳統射箭課程和活動，讓大家認識中華傳統弓箭文化。',
        sourceBlockRefs: [0],
      },
    ],
  },
};

export function getQuizSourceForStage(stageId: string): QuizSource {
  return STAGE_QUIZ_BANK[stageId] || STAGE_QUIZ_BANK.rank_wusheng;
}
