export interface Contact {
  id: string;
  name: string;
  city: string;
  country: string;
  timeZone: string;
  utcOffset: number; // in hours relative to UTC
  awakeStart: number; // 0-24
  awakeEnd: number; // 0-24
  avatar: {
    outer: string;
    middle: string;
    core: string;
    tagColor: string;
  };
  relationship?: string;
}

export interface MyLocation {
  city: string;
  country: string;
  timeZone: string;
  utcOffset: number;
  awakeStart: number;
  awakeEnd: number;
}

export interface OverlapRange {
  start: number;
  end: number;
}

export const MY_LOCATION: MyLocation = {
  city: 'New York',
  country: 'USA',
  timeZone: 'America/New_York',
  utcOffset: -5,
  awakeStart: 8,
  awakeEnd: 24,
};

export const DEFAULT_CONTACTS: Contact[] = [
  {
    id: 'mom',
    name: 'Mom',
    city: 'Seoul',
    country: 'South Korea',
    timeZone: 'Asia/Seoul',
    utcOffset: 9, // UTC+9 (+14h ahead of New York UTC-5)
    awakeStart: 7,
    awakeEnd: 22,
    avatar: {
      outer: '#BDBDBD',
      middle: '#FF8C1A',
      core: '#8B6450',
      tagColor: '#FF8C1A',
    },
    relationship: 'Family · Seoul',
  },
  {
    id: 'jake',
    name: 'Jake',
    city: 'London',
    country: 'UK',
    timeZone: 'Europe/London',
    utcOffset: 0, // UTC+0 (+5h ahead of New York UTC-5)
    awakeStart: 8,
    awakeEnd: 23,
    avatar: {
      outer: '#FF86D9',
      middle: '#D93DAE',
      core: '#8B6450',
      tagColor: '#FF86D9',
    },
    relationship: 'Best friend · London',
  },
  {
    id: 'yuna',
    name: 'Yuna',
    city: 'San Francisco',
    country: 'USA',
    timeZone: 'America/Los_Angeles',
    utcOffset: -8, // UTC-8 (-3h behind New York UTC-5)
    awakeStart: 8,
    awakeEnd: 23,
    avatar: {
      outer: '#FFD84D',
      middle: '#E3263A',
      core: '#8B6450',
      tagColor: '#FFD84D',
    },
    relationship: 'Colleague · SF',
  },
];

export interface CallSlot {
  my: string;
  their: string;
  label: string;
  dayTag: string;
}

function describeTimeOfDay(hour: number): string {
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  if (hour < 21) return 'Evening';
  return 'Late Night';
}

export function getOptimalCallSlots(overlapRanges: OverlapRange[], offset: number): CallSlot[] {
  const hours: number[] = [];
  overlapRanges.forEach((range) => {
    const startH = Math.ceil(range.start);
    const endH = Math.floor(range.end);
    for (let h = startH; h < endH; h++) {
      const norm = ((h % 24) + 24) % 24;
      if (!hours.includes(norm)) hours.push(norm);
    }
  });

  if (hours.length === 0) return [];

  const pickedIndices =
    hours.length <= 4
      ? hours.map((_, i) => i)
      : [0, Math.floor((hours.length - 1) / 3), Math.floor(((hours.length - 1) * 2) / 3), hours.length - 1];

  const dayTags = ['Recommended', 'Prime Overlap', 'Open Slot', 'Flexible'];

  return pickedIndices.map((idx, slotIdx) => {
    const myH = hours[idx];
    const theirH = ((myH + offset) % 24 + 24) % 24;
    return {
      my: `${String(myH).padStart(2, '0')}:00`,
      their: `${String(theirH).padStart(2, '0')}:00`,
      label: `${describeTimeOfDay(myH)} / ${describeTimeOfDay(theirH)}`,
      dayTag: dayTags[slotIdx % dayTags.length],
    };
  });
}
