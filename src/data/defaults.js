import { uid } from '../lib/dates';

const list = (arr) => arr.map((text) => ({ id: uid(), text, done: false }));

export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export function makeDefaultState() {
  return {
    version: 1,
    updatedAt: 0,
    profile: { name: 'Anaa', motto: 'Build more, chase less, react less' },

    // Habits shown on the Today screen. kind: check | number | prayers
    habits: [
      { id: 'wake', label: 'Wake up at my set time', kind: 'check' },
      { id: 'prayers', label: 'Daily prayers', kind: 'prayers' },
      { id: 'skincare', label: 'Morning skincare', kind: 'check' },
      { id: 'food', label: 'Ate whole foods with volume', kind: 'check' },
      { id: 'steps', label: 'Steps', kind: 'number', target: 10000, unit: 'steps', step: 1000 },
      { id: 'learn', label: 'Focused career learning', kind: 'number', target: 60, unit: 'min', step: 15 },
      { id: 'read', label: 'Reading', kind: 'number', target: 10, unit: 'pages', step: 5 },
      { id: 'sleep', label: 'Sleep last night', kind: 'number', target: 7, unit: 'hours', step: 0.5 },
    ],

    // Each kind of day has a floor (the minimum that counts) and a ceiling (stretch).
    dayTypes: [
      {
        id: 'uni', label: 'Full uni day',
        hint: 'Long commute and ETL at night. Hit the floor and call it a win.',
        floor: ['prayers', 'skincare', 'read', 'sleep'],
        ceiling: ['wake', 'food', 'learn', 'steps'],
      },
      {
        id: 'late', label: 'Late-start uni day',
        hint: 'Classes start later. Use the morning on campus for learning.',
        floor: ['prayers', 'skincare', 'read', 'wake', 'food'],
        ceiling: ['learn', 'steps', 'sleep'],
      },
      {
        id: 'off', label: 'Free day',
        hint: 'No classes. This is where deep work and strength sessions live.',
        floor: ['prayers', 'skincare', 'read', 'wake', 'food', 'learn'],
        ceiling: ['steps', 'sleep'],
      },
    ],

    semester: {
      name: 'Spring 2027',
      etlEvenings: true,
      week: { mon: 'uni', tue: 'uni', wed: 'uni', thu: 'off', fri: 'off', sat: 'late', sun: 'off' },
    },

    days: {}, // 'YYYY-MM-DD': { type?, values: { habitId: true|number|[bools] }, slips: [dontId], note }

    weeklyTargets: [
      { id: 'strength', label: 'Strength exercise', target: 3 },
      { id: 'deep', label: 'Career deep work', target: 5 },
      { id: 'linkedin', label: 'LinkedIn batch publish', target: 1 },
      { id: 'writing', label: 'Technical writing', target: 2 },
      { id: 'speaking', label: 'Speaking practice', target: 2 },
      { id: 'room', label: 'Room reset', target: 1 },
      { id: 'finance', label: 'Financial review', target: 1 },
      { id: 'neuro', label: 'Neuroscience', target: 1 },
      { id: 'hobby', label: 'Hobby', target: 1 },
    ],
    weeks: {}, // weekKey: { counts: { id: n }, reset: {...} }

    monthlyGoals: [
      { id: 'career', label: 'Complete a career milestone', input: 'text', placeholder: 'Which milestone?' },
      { id: 'book', label: 'Finish 1 book', input: 'text', placeholder: 'Book title' },
      { id: 'budget', label: 'Save and review budget', input: 'none' },
      { id: 'hobby', label: 'Explore a new hobby and make a scrapbook', input: 'text', placeholder: 'Hobby' },
      { id: 'weight', label: 'Weight check-in', input: 'number', placeholder: 'kg' },
    ],
    months: {}, // monthKey: { done: { id: bool }, text: { id: string } }

    quarters: [
      { q: 1, theme: 'Foundation', items: list([
        'Establish daily and weekly routine', 'Fix LinkedIn', 'Create 3 resumes', 'Complete PAI courses',
        'Complete Anthropic certs', 'Build Project 1', 'Start freelancing profile', 'Establish emergency fund',
      ]) },
      { q: 2, theme: 'Execution', items: list([
        'Build Project 2 and 3', 'Actively pursue AI clients', 'Improve technical writing',
        'Develop negotiating skills', 'Review savings',
      ]) },
      { q: 3, theme: 'Growth', items: list([
        'Build Project 4', 'Work on client retention', 'Secure a job', 'Strengthen network',
        'Continue finance and investment literacy',
      ]) },
      { q: 4, theme: 'Consolidation', items: list(['Evaluate the year', 'Plan 2028']) },
    ],

    gpa: [{ id: uid(), semester: 'Spring 2027', target: 3.6, actual: null }],

    dreams: list([
      'I achieve my fullest potential this year',
      'I become more ambitious',
      'I become intellectually strong',
      'I become physically fit and toned',
      'I am financially independent',
      'I enjoy a soft life afterwards',
      'I become generous, so I don\'t have to think before spending',
      'I have a personal style of my own',
      'I am articulate',
      'I control my feelings of hatred and anger and express myself as a soft, feminine woman',
      'I put myself out there and blend into every environment without feeling drained',
    ]),

    donts: [
      { id: 'soda', text: 'Do not drink sugary soda', allowance: 0 },
      { id: 'junk', text: 'Do not eat junk food', allowance: 0 },
      { id: 'sugar', text: 'Do not eat sugar', allowance: 2 },
      { id: 'skin', text: 'Do not skip skincare', allowance: 0 },
      { id: 'badtime', text: 'Do not let a bad time ruin another', allowance: 0 },
      { id: 'shout', text: 'Do not shout at the first instance', allowance: 0 },
      { id: 'procras', text: 'Do not procrastinate on the future', allowance: 0 },
      { id: 'impulse', text: 'Do not spend impulsively', allowance: 0 },
      { id: 'scroll', text: 'Do not neglect sleep for scrolling', allowance: 0 },
      { id: 'family', text: 'Do not neglect family for friendships', allowance: 0 },
      { id: 'say', text: 'Do not say what you cannot do', allowance: 0 },
    ],

    standards: [
      { id: 'friendship', title: 'Friendship', items: list([
        'People who are genuinely happy for my growth. Same effort, respect and consideration I give.',
        'I don\'t compete with my friends or entertain jokes at my expense.',
        'I value honesty, loyalty and emotional maturity. I don\'t chase. I respect privacy.',
      ]) },
      { id: 'partner', title: 'Partner', items: list([
        'Emotionally mature, kind, consistent',
        'Does what he says he would',
        'Can apologise and take accountability',
        'Emotional and physical safety and security',
      ]) },
      { id: 'finances', title: 'Finances', items: list([
        'Earn my own and improve continuously',
        'Know where my money goes',
        'Learn personal finance and investing',
        'Avoid impulsive purchases',
        'Never depend on someone for financial security',
        'Build multiple income streams without compromising education or wellbeing',
        'Spend on things that add value to my life',
      ]) },
      { id: 'profession', title: 'Profession', items: list([
        'Skills over appearances and credentials alone',
        'Build a portfolio that speaks for itself',
        'Stay curious and keep learning',
        'Take ownership of my work and meet commitments',
      ]) },
    ],

    money: {
      currency: 'Rs',
      incomeNow: 10000,
      idealIncome: 500000,
      savingsTarget: 30000,
      budget: 10000,
      emergencyTarget: 60000,
      entries: [], // { id, date, type: income|expense|saving, amount, note }
      wishlist: list([
        'Neveo skincare bundle', 'New hair colour', 'Kiko Milano makeup', 'iPad', 'iPhone', 'MacBook',
        'Makeup brushes', 'Watch collection', 'Coffee machine', 'Mugs', 'Dove body care',
        'Retinol eye cream', 'Bags', 'Shoe collection',
      ]),
    },

    experiences: list([
      'Take myself on a solo date to a cafe', 'Explore a new place with friends', 'Spend a day reading',
      'Buy myself flowers', 'Have a picnic with friends', 'Attend a pottery or art workshop',
      'Visit an art gallery', 'Attend a technology conference', 'Write handwritten letters',
      'Master 5 new recipes (cinnabons first)', 'Get a professional photoshoot', 'Buy a gold jewel',
      'Participate in a hackathon', 'Publish a technical article', 'Have a 1:1 with an old friend',
      'Have my hair coloured', 'Celebrate every achievement', 'Buy my first luxury brand',
      'Buy everything in my Shein kit',
    ]),
    places: list(['12 palaces of Bahawalpur', 'Lake City cafes', 'Johar Town cafes']),
    skills: [
      { id: 'cs', title: 'Skills to master', items: list(['Context engineering', 'AI automations', 'Blockchain development']) },
      { id: 'outside', title: 'Outside computer science', items: list(['Neuroscience', 'Trading', 'Audits', 'Financial literacy']) },
    ],
  };
}
