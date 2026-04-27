export interface SharkScopeTournament {
  id: string;
  name: string;
  network: string;
  buyIn: number;
  rake: number;
  stake: number;
  type: string;
  format: string;
  speed: string;
  gameType: 'NLH' | 'PLO' | 'Omaha Hi/Lo' | 'Mixed' | 'Stud' | 'Draw';
  startTime: Date;
  playersRegistered: number;
  maxPlayers: number;
  prizePool: number;
  currency: string;
  isRegistered: boolean;
  isSatellite: boolean;
  isMultiDay: boolean;
}

const networks = ['PokerStars', 'GGPoker', '888Poker', 'PartyPoker', 'BetMGM', 'WPN', 'Bovada'];
const gameTypes: SharkScopeTournament['gameType'][] = ['NLH', 'PLO', 'Omaha Hi/Lo', 'Mixed', 'Stud'];
const formats = ['Regular', 'Turbo', 'Super Turbo', 'Deep', 'Hyper'];
const types = ['MTT', 'SNG', 'Satellite', 'Heads Up', 'Twister'];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTournamentName(
  type: string,
  gameType: string,
  buyIn: number,
  format: string,
  speed: string
): string {
  const buyInStr = buyIn >= 1000 ? `$${(buyIn / 1000).toFixed(1)}K` : `$${buyIn}`;
  
  if (type === 'Satellite') {
    return `${buyInStr} ${gameType} ${format} Satellite`;
  }
  if (type === 'SNG') {
    return `${buyInStr} ${gameType} ${speed} SNG`;
  }
  if (type === 'Heads Up') {
    return `${buyInStr} ${gameType} Heads Up ${speed}`;
  }
  if (type === 'Twister') {
    return `${buyInStr} ${gameType} Twister`;
  }
  if (type === 'MTT') {
    return `${buyInStr} ${gameType} ${format}`;
  }
  return `${buyInStr} ${gameType}`;
}

function generateStartTime(): Date {
  const now = new Date();
  const hoursAhead = randomBetween(1, 48);
  const startTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
  startTime.setMinutes(0);
  startTime.setSeconds(0);
  
  const possibleMinutes = [0, 5, 10, 15, 20, 30, 45];
  startTime.setMinutes(randomElement(possibleMinutes));
  
  return startTime;
}

function generateTournaments(): SharkScopeTournament[] {
  const tournaments: SharkScopeTournament[] = [];
  
  const buyInTiers = [
    { buyIn: 1, rake: 0.10 },
    { buyIn: 2, rake: 0.20 },
    { buyIn: 3, rake: 0.30 },
    { buyIn: 5, rake: 0.50 },
    { buyIn: 10, rake: 1 },
    { buyIn: 15, rake: 1.50 },
    { buyIn: 20, rake: 2 },
    { buyIn: 25, rake: 2.50 },
    { buyIn: 33, rake: 3.30 },
    { buyIn: 50, rake: 5 },
    { buyIn: 55, rake: 5.50 },
    { buyIn: 75, rake: 7.50 },
    { buyIn: 100, rake: 10 },
    { buyIn: 109, rake: 10.90 },
    { buyIn: 150, rake: 15 },
    { buyIn: 200, rake: 20 },
    { buyIn: 250, rake: 25 },
    { buyIn: 300, rake: 30 },
    { buyIn: 500, rake: 50 },
    { buyIn: 525, rake: 52.50 },
    { buyIn: 750, rake: 75 },
    { buyIn: 1000, rake: 100 },
    { buyIn: 1500, rake: 150 },
    { buyIn: 2000, rake: 200 },
    { buyIn: 2500, rake: 250 },
    { buyIn: 5000, rake: 500 },
  ];

  let id = 1;

  for (let i = 0; i < 150; i++) {
    const type = randomElement(types);
    const gameType = randomElement(gameTypes);
    const format = randomElement(formats);
    const speed = format === 'Super Turbo' ? 'Super Turbo' : format === 'Turbo' ? 'Turbo' : format === 'Deep' ? 'Deep' : format === 'Hyper' ? 'Hyper' : 'Regular';
    
    const tier = randomElement(buyInTiers);
    const buyIn = tier.buyIn;
    const rake = tier.rake;
    
    const network = randomElement(networks);
    const startTime = generateStartTime();
    
    let maxPlayers: number;
    let prizePool: number;
    
    if (type === 'SNG') {
      maxPlayers = randomElement([4, 6, 8, 9, 10]);
      prizePool = buyIn * maxPlayers;
    } else if (type === 'Heads Up') {
      maxPlayers = 2;
      prizePool = buyIn * 2;
    } else if (type === 'Satellite') {
      maxPlayers = randomBetween(50, 500);
      prizePool = buyIn * maxPlayers * 0.1;
    } else if (type === 'Twister') {
      maxPlayers = 3;
      prizePool = buyIn * 3;
    } else {
      maxPlayers = randomBetween(100, 2000);
      prizePool = buyIn * maxPlayers;
    }

    const playersRegistered = type === 'Satellite' 
      ? randomBetween(Math.floor(maxPlayers * 0.3), Math.floor(maxPlayers * 0.9))
      : randomBetween(10, maxPlayers - 1);

    const tournament: SharkScopeTournament = {
      id: `ts-${id.toString().padStart(5, '0')}`,
      name: generateTournamentName(type, gameType, buyIn, format, speed),
      network,
      buyIn,
      rake,
      stake: buyIn + rake,
      type,
      format,
      speed,
      gameType,
      startTime,
      playersRegistered,
      maxPlayers,
      prizePool: Math.round(prizePool * 100) / 100,
      currency: 'USD',
      isRegistered: false,
      isSatellite: type === 'Satellite',
      isMultiDay: buyIn >= 500 && Math.random() > 0.7,
    };

    tournaments.push(tournament);
    id++;
  }

  return tournaments.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}

export const sharkScopeTournaments: SharkScopeTournament[] = generateTournaments();

export const tournamentTypes = [
  { value: 'all', label: 'All' },
  { value: 'NLH', label: 'No Limit Hold\'em' },
  { value: 'PLO', label: 'Pot Limit Omaha' },
  { value: 'Omaha Hi/Lo', label: 'Omaha Hi/Lo' },
  { value: 'SNG', label: 'SNG' },
  { value: 'Satellite', label: 'Satellite' },
  { value: 'Mixed', label: 'Mixed Games' },
];

export const filterTournaments = (
  tournaments: SharkScopeTournament[],
  searchQuery: string,
  typeFilter: string
): SharkScopeTournament[] => {
  let filtered = [...tournaments];

  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        t.network.toLowerCase().includes(query) ||
        t.type.toLowerCase().includes(query)
    );
  }

  if (typeFilter && typeFilter !== 'all') {
    if (typeFilter === 'SNG') {
      filtered = filtered.filter((t) => t.type === 'SNG');
    } else if (typeFilter === 'Satellite') {
      filtered = filtered.filter((t) => t.type === 'Satellite');
    } else {
      filtered = filtered.filter((t) => t.gameType === typeFilter);
    }
  }

  return filtered;
};