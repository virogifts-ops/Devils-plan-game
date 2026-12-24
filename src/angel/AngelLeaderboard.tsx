import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Avatar } from '../art/ShowArt';
import { levels } from '../data/levels';

const API = 'https://devils-plan-leaderboard.virogifts.workers.dev/api';
type Player = { player_id:string; display_name:string; avatar_variant:number; avatar_skin:number; total_stars:number; completed_levels:number; mini_bonus_played?:number; mini_bonus_won?:number };
type RecordRow = { level_id:number; completed:number; stars:number; best_time:number|null; failed_attempts:number; hints_used:number };
type Profile = { player:Player; levels:RecordRow[] };
const clock = (seconds:number) => `${String(Math.floor(Math.max(0,seconds)/60)).padStart(2,'0')}:${String(Math.max(0,seconds)%60).padStart(2,'0')}`;

export function AngelLeaderboard() {
  const [players,setPlayers] = useState<Player[]>([]);
  const [expanded,setExpanded] = useState(false);
  const [error,setError] = useState('');
  const [profile,setProfile] = useState<Profile|null>(null);
  const [loading,setLoading] = useState(false);
  const [profileError,setProfileError] = useState('');
  const ownName = (() => { try { return localStorage.getItem('devils-plan-display-name') || ''; } catch { return ''; } })();

  const refresh = () => fetch(API+'/leaderboard',{cache:'no-store'}).then(async response => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Leaderboard unavailable.');
    setPlayers(Array.isArray(data.players) ? data.players : []);
    setError('');
  }).catch(() => setError('The global leaderboard is temporarily unavailable.'));

  useEffect(() => { void refresh(); }, []);

  const openProfile = async (id:string) => {
    setProfile(null); setProfileError(''); setLoading(true);
    try {
      const response = await fetch(API+'/player?playerId='+encodeURIComponent(id),{cache:'no-store'});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load contestant records.');
      setProfile(data as Profile);
    } catch (e) {
      setProfileError(e instanceof Error ? e.message : 'Could not load contestant records.');
    } finally { setLoading(false); }
  };

  return <section className={`global-leaderboard ag-leaderboard ${expanded?'is-open':'is-collapsed'}`} id="ag-global-leaderboard">
    <div className="leaderboard-heading ag-leaderboard-heading">
      <div><small>THE GLOBAL RANKINGS</small><h2>Leaderboard</h2></div>
      <button type="button" onClick={()=>{setExpanded(v=>!v);if(!expanded)void refresh();}} className="leaderboard-toggle" aria-expanded={expanded}>{expanded?'HIDE':'SHOW'} <ChevronDown size={14}/></button>
    </div>
    {expanded && <>
      <p className="leaderboard-subtitle ag-leaderboard-intro">The same global rankings as Devil’s Plan. Players are ranked by stars, then trials cleared. Select a contestant to inspect their full trial record.</p>
      <div className="leaderboard-column-labels ag-leaderboard-columns"><span>CONTESTANT</span><span>STARS</span><span>TRIALS</span><span>BONUS W/P</span></div>
      {error && <p className="ag-leaderboard-error">{error} <button type="button" onClick={()=>void refresh()}>RETRY</button></p>}
      {!error && players.length===0 && <p className="ag-leaderboard-empty">Be the first to claim a place on the global board.</p>}
      <ol className="leaderboard-list ag-leaderboard-list">{players.map((entry,index)=><li key={entry.player_id} className={entry.display_name===ownName?'is-you':''}>
        <span className="ag-rank">{index+1}</span>
        <button type="button" className="ag-player-entry" onClick={()=>void openProfile(entry.player_id)} aria-label={`View ${entry.display_name}'s trial records`}>
          <Avatar variant={entry.avatar_variant} skin={entry.avatar_skin}/>
          <strong>{entry.display_name.slice(0,12)}{entry.display_name===ownName&&<small>YOU</small>}</strong>
          <span className="ag-score">★ {entry.total_stars}</span>
          <span className="ag-trials">{entry.completed_levels}</span>
          <span className="ag-bonus">BONUS {entry.mini_bonus_won||0}/{entry.mini_bonus_played||0}</span>
        </button>
      </li>)}</ol>
      {(loading||profileError||profile)&&<div className="ag-profile">
        {loading?<p>Loading contestant record…</p>:profileError?<p>{profileError}</p>:profile&&<>
          <div className="ag-profile-heading"><div><small>CONTESTANT RECORD</small><h3><Avatar variant={profile.player.avatar_variant} skin={profile.player.avatar_skin}/>{profile.player.display_name}</h3><p>★ {profile.player.total_stars} stars · {profile.player.completed_levels} trials · Bonus wins {profile.player.mini_bonus_won||0}/{profile.player.mini_bonus_played||0}</p></div><button type="button" onClick={()=>setProfile(null)}>CLOSE</button></div>
          <div className="ag-profile-records">{levels.map(level=>{const record=profile.levels.find(row=>row.level_id===level.id);const history=profile.levels.length>0;return <div className={`ag-profile-row ${record?.completed?'played':''}`} key={level.id}><b>{String(level.id).padStart(2,'0')}</b><span>{level.name}<small>{record?.completed?'CLEARED':record?'ATTEMPTED':history?'NO RECORD':'DETAILS NOT SYNCED'}</small></span><span>{record?`★ ${record.stars} · ${record.best_time!==null?clock(record.best_time):'—'} · ${record.failed_attempts} FAIL · ${record.hints_used%1000} HINT`:'—'}</span></div>;})}</div>
          <p className="ag-profile-note">Each row shows stars, best clear time, failed attempts and hints used. Older results may not have detailed per-trial records until the player opens the game online.</p>
        </>}
      </div>}
    </>}
  </section>;
}
