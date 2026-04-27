import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Calendar, Users, Clock, Award, Trash2, ChevronLeft, ChevronRight, Check, List, Grid3x3, Pencil, Copy } from 'lucide-react';
import { sharkScopeTournaments, SharkScopeTournament, tournamentTypes, filterTournaments } from '../data/sharkScopeTournaments';
import { players, Player } from '../data/players';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import SlideInPanel from './SlideInPanel';
import { cn } from './ui/utils';

const STORAGE_KEY = 'grindsafe_schedules';
const CARDS_PER_PAGE = 21;
const SHARKSCOPE_LOGO = '/imgs/sharkscope-logo.png';

interface ScheduledTournament extends SharkScopeTournament {
  notes?: string;
}

interface ScheduleConfig {
  level: string;
  playerIds: string[];
}

interface SavedSchedule {
  id: string;
  name: string;
  tournaments: ScheduledTournament[];
  config: ScheduleConfig;
  savedAt: string;
}

type ActiveTab = 'tournaments' | 'schedules';
type ConfigureStep = 'select' | 'configure';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatNumber(num: number): number {
  return num;
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours < 0) return 'Starting';
  if (hours === 0) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function getNetworkIcon(network: string): string {
  switch (network) {
    case 'PokerStars': return 'PS';
    case 'GGPoker': return 'GG';
    case '888Poker': return '888';
    case 'PartyPoker': return 'PP';
    case 'BetMGM': return 'BM';
    case 'WPN': return 'WPN';
    case 'Bovada': return 'BV';
    default: return network.slice(0, 2).toUpperCase();
  }
}

function getPlayerById(id: string): Player | undefined {
  return players.find(p => p.id === id);
}

function generateId(): string {
  return `schedule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

interface TournamentCardProps {
  tournament: SharkScopeTournament;
  isSelected: boolean;
  onAdd: () => void;
}

function TournamentCard({ tournament, isSelected, onAdd }: TournamentCardProps) {
  const startTime = new Date(tournament.startTime);
  const isStartingSoon = startTime.getTime() - new Date().getTime() < 30 * 60 * 1000;
  const isFull = tournament.playersRegistered >= tournament.maxPlayers;

  return (
    <div
      className={cn(
        'bg-white border rounded-xl p-4 flex flex-col transition-all hover:shadow-md',
        isSelected ? 'border-blue-300 bg-blue-50/50' : 'border-gray-200',
        isFull && !isSelected && 'opacity-60'
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate leading-tight">
            {tournament.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-medium rounded border border-gray-200">
              {getNetworkIcon(tournament.network)}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-medium rounded border border-gray-200">
              {tournament.gameType}
            </span>
            {tournament.format !== 'Regular' && (
              <span className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-medium rounded border border-gray-200">
                {tournament.speed}
              </span>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-gray-900">{formatCurrency(tournament.buyIn)}</p>
          <p className="text-[10px] text-gray-500">+{formatCurrency(tournament.rake)} rake</p>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span className={cn(isStartingSoon && 'text-orange-600 font-medium')}>
            {startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            <span className="ml-1 text-gray-400">({formatTimeAgo(startTime)})</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          <span>{tournament.playersRegistered}/{tournament.maxPlayers}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mt-auto">
        <div className="flex items-center gap-1 text-xs">
          <Award className="w-3 h-3 text-amber-500" />
          <span className="text-gray-600">{formatCurrency(tournament.prizePool)}</span>
        </div>
        <div className="flex items-center gap-2">
          <img 
            src={SHARKSCOPE_LOGO} 
            alt="SharkScope" 
            className="h-4 w-auto object-contain opacity-40 hover:opacity-70 transition-opacity"
            title="Data from SharkScope"
          />
          <Button
            size="sm"
            variant="default"
            disabled={isSelected || isFull}
            onClick={onAdd}
            className={cn('h-7 px-2 text-xs gap-1', isSelected ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-900 hover:bg-gray-800')}
          >
            {isSelected ? (
              <><Calendar className="w-3 h-3" />Added</>
            ) : (
              <><Plus className="w-3 h-3" />Add</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface PlayerCheckboxProps {
  player: Player;
  isSelected: boolean;
  onToggle: () => void;
}

function PlayerCheckbox({ player, isSelected, onToggle }: PlayerCheckboxProps) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'w-full flex items-center gap-3 p-2 rounded-lg border transition-all',
        isSelected ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
      )}
    >
      <div className={cn('w-5 h-5 rounded flex items-center justify-center', isSelected ? 'bg-blue-600' : 'bg-gray-200')}>
        {isSelected && <Check className="w-3 h-3 text-white" />}
      </div>
      <img src={player.avatar} alt={player.name} className="w-8 h-8 rounded-full object-cover" />
      <span className="text-sm font-medium text-gray-900">{player.name}</span>
    </button>
  );
}

interface SelectedTournamentRowProps {
  tournament: ScheduledTournament;
  onRemove: () => void;
}

function SelectedTournamentRow({ tournament, onRemove }: SelectedTournamentRowProps) {
  const startTime = new Date(tournament.startTime);
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-gray-900 truncate">{tournament.name}</h4>
        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
          <span>{tournament.network}</span>
          <span>•</span>
          <span>{startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-semibold text-gray-900">{formatCurrency(tournament.buyIn)}</p>
      </div>
      <Button size="sm" variant="ghost" onClick={onRemove} className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50">
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

interface ScheduleTableRowProps {
  schedule: SavedSchedule;
  onEdit: () => void;
  onDelete: () => void;
  onLoad: () => void;
}

function ScheduleTableRow({ schedule, onEdit, onDelete, onLoad }: ScheduleTableRowProps) {
  const playerNames = schedule.config.playerIds
    .map(id => getPlayerById(id)?.name)
    .filter(Boolean);

  return (
    <div className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900">{schedule.name}</h4>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-1 h-1 bg-gray-400 rounded-full" />
              {schedule.config.level}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3 h-3" />
              {playerNames.length > 0 ? playerNames.join(', ') : 'No players'}
            </span>
            <span>•</span>
            <span>{schedule.tournaments.length} tournament{schedule.tournaments.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">
            {new Date(schedule.savedAt).toLocaleDateString()}
          </span>
          <Button size="sm" variant="outline" onClick={onLoad}>Load</Button>
          <Button size="sm" variant="ghost" onClick={onEdit}><Pencil className="w-4 h-4" /></Button>
          <Button size="sm" variant="ghost" onClick={onDelete} className="text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></Button>
        </div>
      </div>
      {schedule.tournaments.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {schedule.tournaments.slice(0, 4).map(t => (
              <div key={t.id} className="text-xs text-gray-600 truncate">
                {t.name}
              </div>
            ))}
            {schedule.tournaments.length > 4 && (
              <div className="text-xs text-gray-400">+{schedule.tournaments.length - 4} more...</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TournamentScheduler() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tournaments');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedTournaments, setSelectedTournaments] = useState<ScheduledTournament[]>([]);
  const [savedSchedules, setSavedSchedules] = useState<SavedSchedule[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [configureStep, setConfigureStep] = useState<ConfigureStep>('select');
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig>({
    level: 'Level 1',
    playerIds: []
  });
  const [scheduleName, setScheduleName] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSavedSchedules(parsed);
        } else if (parsed.schedules) {
          setSavedSchedules(parsed.schedules);
        }
      } catch (e) {
        console.error('Failed to load schedules:', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSchedules));
  }, [savedSchedules]);

  const filteredTournaments = useMemo(() => {
    return filterTournaments(sharkScopeTournaments, searchQuery, typeFilter);
  }, [searchQuery, typeFilter]);

  const totalPages = Math.ceil(filteredTournaments.length / CARDS_PER_PAGE);
  const paginatedTournaments = useMemo(() => {
    const start = (currentPage - 1) * CARDS_PER_PAGE;
    return filteredTournaments.slice(start, start + CARDS_PER_PAGE);
  }, [filteredTournaments, currentPage]);

  const selectedIds = useMemo(() => new Set(selectedTournaments.map(t => t.id)), [selectedTournaments]);
  const selectedPlayerNames = useMemo(() => scheduleConfig.playerIds.map(id => getPlayerById(id)?.name).filter(Boolean), [scheduleConfig.playerIds]);

  const handleAdd = (tournament: SharkScopeTournament) => {
    if (!selectedIds.has(tournament.id)) {
      setSelectedTournaments(prev => [...prev, { ...tournament, notes: '' }]);
    }
  };

  const handleRemove = (id: string) => {
    setSelectedTournaments(prev => prev.filter(t => t.id !== id));
  };

  const handleClearAll = () => {
    setSelectedTournaments([]);
    setScheduleConfig({ level: 'Level 1', playerIds: [] });
    setScheduleName('');
    setConfigureStep('select');
  };

  const handleTogglePlayer = (playerId: string) => {
    setScheduleConfig(prev => ({
      ...prev,
      playerIds: prev.playerIds.includes(playerId)
        ? prev.playerIds.filter(id => id !== playerId)
        : [...prev.playerIds, playerId]
    }));
  };

  const handleSaveSchedule = () => {
    if (!scheduleName.trim()) return;
    const newSchedule: SavedSchedule = {
      id: generateId(),
      name: scheduleName.trim(),
      tournaments: [...selectedTournaments],
      config: { ...scheduleConfig },
      savedAt: new Date().toISOString()
    };
    setSavedSchedules(prev => [newSchedule, ...prev]);
    handleClearAll();
    setIsCartOpen(false);
  };

  const handleDeleteSchedule = (id: string) => {
    if (confirm('Delete this schedule?')) {
      setSavedSchedules(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleLoadSchedule = (schedule: SavedSchedule) => {
    setSelectedTournaments(schedule.tournaments.map(t => ({ ...t, startTime: new Date(t.startTime) })));
    setScheduleConfig(schedule.config);
    setScheduleName(schedule.name);
    setActiveTab('tournaments');
    setIsCartOpen(false);
  };

  const handleEditSchedule = (schedule: SavedSchedule) => {
    setSelectedTournaments(schedule.tournaments.map(t => ({ ...t, startTime: new Date(t.startTime) })));
    setScheduleConfig(schedule.config);
    setScheduleName(schedule.name);
    setActiveTab('tournaments');
    setIsCartOpen(true);
    setConfigureStep('select');
  };

  const handleNextStep = () => {
    if (selectedTournaments.length > 0) {
      setConfigureStep('configure');
    }
  };

  const handleBackToSelect = () => {
    setConfigureStep('select');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Scheduling</h2>
          <p className="text-sm text-gray-500">Explore tournaments and manage your schedules</p>
        </div>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <Button
          size="sm"
          variant={activeTab === 'tournaments' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('tournaments')}
          className="gap-2"
        >
          <Grid3x3 className="w-4 h-4" />
          Tournaments
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'schedules' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('schedules')}
          className="gap-2"
        >
          <List className="w-4 h-4" />
          Schedules
          {savedSchedules.length > 0 && (
            <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-blue-600 text-white rounded-full">
              {savedSchedules.length}
            </span>
          )}
        </Button>
      </div>

      {activeTab === 'tournaments' && (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search tournaments..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
              {tournamentTypes.map(type => (
                <Button
                  key={type.value}
                  size="sm"
                  variant={typeFilter === type.value ? 'default' : 'outline'}
                  onClick={() => { setTypeFilter(type.value); setCurrentPage(1); }}
                  className="flex-shrink-0 text-xs"
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing <span className="font-medium">{filteredTournaments.length}</span> tournaments
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsCartOpen(true)}
                className="gap-2"
              >
                <Calendar className="w-4 h-4" />
                Selected
                {selectedTournaments.length > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-blue-600 text-white rounded-full">
                    {selectedTournaments.length}
                  </span>
                )}
              </Button>
              
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {paginatedTournaments.map(tournament => (
              <TournamentCard
                key={tournament.id}
                tournament={tournament}
                isSelected={selectedIds.has(tournament.id)}
                onAdd={() => handleAdd(tournament)}
              />
            ))}
          </div>

          {filteredTournaments.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-gray-500">No tournaments found</p>
              <p className="text-sm text-gray-400">Try adjusting your search or filters</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 py-4">
              <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-gray-500">Page {currentPage} of {totalPages}</span>
              <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      )}

      {activeTab === 'schedules' && (
        <div className="space-y-4">
          {savedSchedules.length === 0 ? (
            <div className="py-12 text-center bg-gray-50 rounded-lg">
              <List className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No schedules saved</p>
              <p className="text-sm text-gray-400">Add tournaments and save your first schedule</p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedSchedules.map(schedule => (
                <ScheduleTableRow
                  key={schedule.id}
                  schedule={schedule}
                  onEdit={() => handleEditSchedule(schedule)}
                  onDelete={() => handleDeleteSchedule(schedule.id)}
                  onLoad={() => handleLoadSchedule(schedule)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <SlideInPanel
        isOpen={isCartOpen}
        onClose={() => { setIsCartOpen(false); setConfigureStep('select'); }}
        title={configureStep === 'configure' ? 'Save Schedule' : `Cart (${selectedTournaments.length})`}
      >
        <div className="space-y-4">
          {selectedTournaments.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No tournaments selected</p>
              <p className="text-sm text-gray-400">Add tournaments from the list above</p>
            </div>
          ) : configureStep === 'configure' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Configure Schedule</h3>
                <Button size="sm" variant="ghost" onClick={handleBackToSelect}>
                  <ChevronLeft className="w-4 h-4 mr-1" />Back
                </Button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Schedule Name *</label>
                  <Input
                    placeholder="e.g., Evening Session"
                    value={scheduleName}
                    onChange={(e) => setScheduleName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
                  <select
                    value={scheduleConfig.level}
                    onChange={(e) => setScheduleConfig(prev => ({ ...prev, level: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Level 1">Level 1</option>
                    <option value="Level 2">Level 2</option>
                    <option value="Level 3">Level 3</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Players ({scheduleConfig.playerIds.length} selected)
                  </label>
                  <ScrollArea className="h-[200px] pr-4">
                    <div className="space-y-1">
                      {players.map(player => (
                        <PlayerCheckbox
                          key={player.id}
                          player={player}
                          isSelected={scheduleConfig.playerIds.includes(player.id)}
                          onToggle={() => handleTogglePlayer(player.id)}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button className="flex-1" onClick={handleSaveSchedule} disabled={!scheduleName.trim()}>
                  Save Schedule
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {selectedTournaments.length} tournament{selectedTournaments.length !== 1 ? 's' : ''} selected
                </p>
                <Button size="sm" variant="ghost" onClick={handleClearAll} className="text-red-600 hover:bg-red-50">
                  <Trash2 className="w-4 h-4 mr-1" />Clear
                </Button>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Level:</span>
                    <span className="font-medium text-gray-900">{scheduleConfig.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">
                      {selectedPlayerNames.length > 0 ? selectedPlayerNames.join(', ') : 'No players'}
                    </span>
                  </div>
                </div>
              </div>

              <ScrollArea className="h-[calc(100vh-380px)]">
                <div className="space-y-2 pr-4">
                  {selectedTournaments.map(tournament => (
                    <SelectedTournamentRow
                      key={tournament.id}
                      tournament={tournament}
                      onRemove={() => handleRemove(tournament.id)}
                    />
                  ))}
                </div>
              </ScrollArea>

              <div className="flex gap-2 pt-4 border-t">
                <Button className="flex-1" onClick={handleNextStep}>
                  <ChevronRight className="w-4 h-4 mr-2" />Configure & Save
                </Button>
              </div>
            </>
          )}
        </div>
      </SlideInPanel>
    </div>
  );
}