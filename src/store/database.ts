import Dexie, {type Table} from 'dexie';
export interface CampaignRecord{id:'campaign';completed:number[];stars:Record<number,number>;bestTimes:Record<number,number>;failedAttempts?:Record<number,number>;hintsUsed?:Record<number,number>;campaignDeadline?:number|null;campaignPausedAt?:number|null;campaignWarnings?:number[];lives?:number;chaptersRewarded?:number[];inPrison?:boolean;prisonAttempted?:boolean}
class DevilPlanDatabase extends Dexie{
 campaign!:Table<CampaignRecord,string>;
 constructor(){super('devils-plan-solo');this.version(1).stores({campaign:'id'});}
}
export const gameDb=new DevilPlanDatabase();
export async function readCampaign():Promise<CampaignRecord|null>{try{return await gameDb.campaign.get('campaign')??null;}catch{return null;}}
export async function writeCampaign(record:Omit<CampaignRecord,'id'>):Promise<void>{try{await gameDb.campaign.put({id:'campaign',...record});}catch{/* localStorage remains the fallback */}}
