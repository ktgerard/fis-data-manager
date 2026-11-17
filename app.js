'use strict';

const HEAD_FIELDS = [
  'HeadID','OEM','OEMCode','Model','ModelCode','Variant','VariantCode','ReleaseYear','EndYear','CurrentFlag','RecordStatus','ClubType','ModelCategory','Gender','Dexterity','Construction','FaceTech','CoreTech','HoselType','HoselSizeDefault','AdapterFamily','BendRisk','BendNotes','LoftStructure','LaunchProfile','SpinProfile','ForgivenessLevel','OffsetProfile','ToplineProfile','SoleProfile','TargetPlayer','SourceStatus','Notes','SpecMatrixCompleteFlag','DataCompletenessScore','ReferenceTier','VisibleByDefaultFlag','IdentificationConfidence','HistoricalSourceRowCount','HoselEvidenceStatus'
];
const SPEC_FIELDS = ['SpecID','HeadID','Club','ClubSort','GrindSort','Loft','Lie','Length','SwingWeight','Bounce','Offset','HoselSize','Dexterity','ShaftLengthRaw','SourceStatus','Notes','SpecMatrixCompleteFlag','DataCompletenessScore'];
const SHAFT_FIELDS = [
  'ShaftID','VariantID','FamilyID','OEM','Series','Model','Variant','DisplayName','YearStart','YearEnd',
  'ClubType','Material','Weight_g','WeightClass','Flex','FlexNum','Torque','Launch','LaunchNum','Spin',
  'SpinNum','TipSize','Profile','CurrentFlag','RecordStatus','RetailVerified','RetailCount','ManufacturerMSRP','PGATSS','GolfWorks',
  'SwingScience','GolfShaftsAmerica','RetailVerified2','RetailCount2','AvailabilityMatrixNotes','Price_PGATSS','Price_GolfWorks','PrimaryRetailURL','SecondaryRetailURL','IntelligenceSummary',
  'SourceURL','SourceStatus','BatchID','Timestamp','CSVSource','AvailabilityText','EnrichmentNote','SuggestedShaftID','ContinuityMatchStatus','MatchedLegacyShaftID',
  'SourceSystem','OEMRaw','SeriesRaw','ShaftNameRaw','FlexRaw','FlexNormalized','TorqueRaw','TorqueNormalized','TipSizeRaw','Price_GolfWorks_Raw',
  'Code','CatalogGroup','SourcePage','ParseBlock','ParseConfidence','SpinNumScoringInferred','SpinInferenceNote','PGA_TS_Web','PGA_TS_WebVisible','PGA_TS_Custom',
  'PGA_TS_FitGo','PGA_TS_ServiceDeskOrderable','GolfWorks_Web','SwingScience_Web','OEM_Direct','VendorSpecialOrder','ProcurementPath','AvailabilityConfidence','AvailabilityNote','LegacyFlag',
  'LegacyStatus','SuccessorLine','ComparableModernProfiles','OEMStockFrequency','TourEra','Confidence','TorqueMin','TorqueMax','TorqueNormalizeMethod','SpinInferenceConfidence'
];
const FAMILY_FIELDS=['ShaftFamilyID','CanonicalShaftFamilyID','OEM','Series','FamilyName','Material','HasDetailedShaftDBRecord','ShaftDBRecordCount','ReferenceOnlyFlag','ClubTypes','SourceStatus','Notes'];
const XREF_FIELDS=['XRefID','HeadID','ShaftFamilyID','Material','OfferingType','DisplayOrder','MPFCode','ReplacementFamily','SourceDocument','SourcePage','Confidence','Notes','SourceRowCount'];

const CUTROOM_ITEM_FIELDS=['supply_item_id','category','item_description','unit','minimum_quantity','maximum_quantity','count_monthly_flag','active_flag','notes','presentation_group_id','presentation_sort_order'];
const CUTROOM_VENDOR_ITEM_FIELDS=['vendor_item_id','supply_item_id','vendor_id','sku','vendor_part_number','identifier_source','current_price','source_url','preferred_flag','active_flag'];
const CUTROOM_VENDOR_FIELDS=['vendor_id','vendor_name','sort_order','active_flag'];
const CUTROOM_GROUP_FIELDS=['presentation_group_id','group_name','sort_order','count_monthly_flag','active_flag'];
const CUTROOM_PRICE_FIELDS=['price_history_id','vendor_item_id','effective_date','unit_price','source','notes','created_at'];
const CUTROOM_TABLES=new Set(['cutroom_supply_items','cutroom_vendor_items','cutroom_vendors','cutroom_presentation_groups']);
const CUTROOM_BOOL_FIELDS=new Set(['count_monthly_flag','active_flag','preferred_flag']);
let cutroomCache={items:[],vendorItems:[],vendors:[],groups:[],prices:[]};

const REQUIRED={HeadDB:['HeadID','OEM','Model','ReleaseYear','CurrentFlag','RecordStatus','ClubType'],ClubSpecsDB:['SpecID','HeadID','Club'],ShaftDB:['ShaftID','FamilyID','OEM','Model','ClubType','Material','Weight_g','CurrentFlag','RecordStatus'],ShaftFamilyDB:['ShaftFamilyID','OEM','FamilyName','HasDetailedShaftDBRecord','ShaftDBRecordCount','ReferenceOnlyFlag'],OEM_Shaft_XRef:['XRefID','HeadID','ShaftFamilyID'],cutroom_supply_items:['supply_item_id','item_description','unit','count_monthly_flag','active_flag'],cutroom_vendor_items:['vendor_item_id','supply_item_id','vendor_id','preferred_flag','active_flag'],cutroom_vendors:['vendor_id','vendor_name','sort_order','active_flag'],cutroom_presentation_groups:['presentation_group_id','group_name','sort_order','count_monthly_flag','active_flag']};
function fieldsFor(t){return t==='HeadDB'?HEAD_FIELDS:t==='ClubSpecsDB'?SPEC_FIELDS:t==='ShaftDB'?SHAFT_FIELDS:t==='ShaftFamilyDB'?FAMILY_FIELDS:t==='OEM_Shaft_XRef'?XREF_FIELDS:t==='cutroom_supply_items'?CUTROOM_ITEM_FIELDS:t==='cutroom_vendor_items'?CUTROOM_VENDOR_ITEM_FIELDS:t==='cutroom_vendors'?CUTROOM_VENDOR_FIELDS:t==='cutroom_presentation_groups'?CUTROOM_GROUP_FIELDS:[];}
function idFor(t){return t==='HeadDB'?'HeadID':t==='ClubSpecsDB'?'SpecID':t==='ShaftDB'?'ShaftID':t==='ShaftFamilyDB'?'ShaftFamilyID':t==='OEM_Shaft_XRef'?'XRefID':t==='cutroom_supply_items'?'supply_item_id':t==='cutroom_vendor_items'?'vendor_item_id':t==='cutroom_vendors'?'vendor_id':t==='cutroom_presentation_groups'?'presentation_group_id':'';}
const NUMERIC = new Set(['minimum_quantity','maximum_quantity','presentation_sort_order','current_price','sort_order','ReleaseYear','EndYear','CurrentFlag','DataCompletenessScore','HistoricalSourceRowCount','ClubSort','Loft','HoselSize','HoselSizeDefault','YearStart','YearEnd','Weight_g','FlexNum','LaunchNum','SpinNum','TipSize','RetailCount','ManufacturerMSRP','RetailCount2','Price_PGATSS','Price_GolfWorks','TorqueMin','TorqueMax','HasDetailedShaftDBRecord','ShaftDBRecordCount','ReferenceOnlyFlag','DisplayOrder','SourceRowCount']);
const INTEGER = new Set(['presentation_sort_order','sort_order','ReleaseYear','EndYear','CurrentFlag','DataCompletenessScore','HistoricalSourceRowCount','YearStart','YearEnd','RetailCount','RetailCount2','HasDetailedShaftDBRecord','ShaftDBRecordCount','ReferenceOnlyFlag','DisplayOrder','SourceRowCount']);
const MULTILINE = new Set(['notes','Construction','FaceTech','CoreTech','BendNotes','TargetPlayer','Notes','AvailabilityMatrixNotes','IntelligenceSummary','AvailabilityText','EnrichmentNote','SpinInferenceNote','AvailabilityNote','ComparableModernProfiles']);
const CLUB_TYPES = ['Driver','Fairway','Hybrid','Iron','Wedge','Putter'];
const SHAFT_CLUB_TYPES = ['Driver','Fairway','Hybrid','Iron','Wedge','Putter','Utility','Wood'];
const SHAFT_MATERIALS = ['Graphite','Steel'];
const SHAFT_STATUSES = ['Active','Current','Legacy','Discontinued','Limited','Active-Historical','Inactive'];
const PAGE_SIZE = 100;
const LAST_HEAD_KEY = 'fisDataManager.lastHeadID';

const OEM_OPTIONS = [
  ['Adams','ADM'],['Ben Hogan','HOG'],['Bettinardi','BET'],['Bridgestone','BSG'],['Callaway','CAL'],['Cleveland','CLE'],['Cobra','COB'],['Evnroll','EVN'],['Honma','HON'],['Kirkland','KIR'],['L.A.B. Golf','LAB'],['Macgregor','MAC'],['Maxfli','MAX'],['Miura','MIU'],['Mizuno','MIZ'],['Nicklaus','NIC'],['Nike','NIK'],['Odyssey','ODY'],['Ping','PNG'],['PXG','PXG'],['Scotty Cameron','SC'],['Sonartec','SON'],['Srixon','SRX'],['Takomo','TAK'],['TaylorMade','TM'],['Titleist','TIT'],['Tommy Armour','TOM'],['Tour Edge','TOU'],['Toulon Golf','TOU'],['Wilson','WIL'],['XXIO','XXIO'],['Yamaha','YAM']
];
const OEM_CODE = Object.fromEntries(OEM_OPTIONS);
const CONTROLLED_HEAD_FIELDS = {
  RecordStatus:['Active','Active-Historical','Inactive','Current','Legacy'],
  Gender:['Mens','Womens','Ladies','Mens/Womens','Unisex'],
  BendRisk:['Low','Low-Medium','Medium','Moderate','High','Do Not Bend','No Bend','Standard Bend'],
  SourceStatus:['3P/Verified','Archive/Review','GolfWorks/Archive','Inferred','MFG','MFG/Archive','MFG/Current','MFG/FIS-Inferred','MFG/Partial','MFG/Retail','MFG/Review','OEM Shaft Reference','Published/Archive','Published/MFG','Retail/Archive','Retail/MFG','Retail/Review'],
  IdentificationConfidence:['Low','Medium','Medium-High','High'],
  HoselEvidenceStatus:['Single source value','No hosel value','Conflicting values: 0.355, 0.37'],
  VisibleByDefaultFlag:['0','1']
};
function normalizeHeadIdToken(value,{variant=false}={}){
  let s=String(value??'').trim();
  if(variant && ['','STANDARD','STD'].includes(s.toUpperCase())) return '';
  return s.toUpperCase()
    .replace(/&/g,' AND ')
    .replace(/[®™]/g,'')
    .replace(/[()]/g,' ')
    .replace(/[’']/g,'')
    .replace(/\s+/g,' ')
    .trim();
}
function generateHeadID(row){
  if(!row) return '';
  const code=row.OEMCode || OEM_CODE[row.OEM] || '';
  const year=row.ReleaseYear || '';
  const model=normalizeHeadIdToken(row.Model);
  const variant=normalizeHeadIdToken(row.Variant,{variant:true});
  const type=String(row.ClubType||'').toUpperCase();
  if(!code || !year || !model || !type) return '';
  return `${code}|${year}|${model}|${variant}||${type}`;
}

function generateSpecID(row){
  const headId=String(row?.HeadID??'').trim();
  const club=String(row?.Club??'').trim();
  return headId && club ? `${headId}|${club}` : '';
}
function rememberHeadID(headId){
  const id=String(headId??'').trim();
  if(id) localStorage.setItem(LAST_HEAD_KEY,id);
}
async function mostRecentHeadID(){
  const filtered=String($('specHeadFilter')?.value??'').trim();
  if(filtered) return filtered;
  const remembered=localStorage.getItem(LAST_HEAD_KEY);
  if(remembered){
    const {data}=await db.from('HeadDB').select('HeadID').eq('HeadID',remembered).maybeSingle();
    if(data?.HeadID) return data.HeadID;
    localStorage.removeItem(LAST_HEAD_KEY);
  }
  const {data,error}=await db.from('HeadDB').select('HeadID').order('UpdatedAt',{ascending:false}).limit(1);
  if(error) return '';
  return data?.[0]?.HeadID||'';
}


let db = null;
let session = null;
let editState = null;
let importState = null;
const pages={HeadDB:0,ClubSpecsDB:0,ShaftDB:0,ShaftFamilyDB:0,OEM_Shaft_XRef:0};

const $ = id => document.getElementById(id);

function configured(){
  const c=window.FIS_CONFIG||{};
  return c.supabaseUrl && c.supabasePublishableKey && !c.supabaseUrl.includes('YOUR_PROJECT') && !c.supabasePublishableKey.includes('YOUR_');
}

function initializeClient(){
  if(!configured()){
    $('configStatus').textContent='Not configured. Copy your Supabase Project URL and Publishable Key into config.js.';
    return;
  }
  db = window.supabase.createClient(window.FIS_CONFIG.supabaseUrl, window.FIS_CONFIG.supabasePublishableKey, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  $('configStatus').textContent='Supabase configured. Sign in with the administrator account.';
  db.auth.getSession().then(({data})=>setSession(data.session));
  db.auth.onAuthStateChange((_event,newSession)=>setSession(newSession));
}

function setSession(s){
  session=s;
  $('authState').textContent=s ? `Signed in: ${s.user.email||s.user.id}` : 'Signed out';
  $('signInBtn').disabled=!!s;
  $('signOutBtn').disabled=!s;
  document.querySelectorAll('main .tab-panel button, .toolbar input, .toolbar select').forEach(el=>{ if(!el.classList.contains('tab')) el.disabled=!s; });
  document.querySelectorAll('.tab').forEach(el=>el.disabled=false);
  if(s){loadHeads();loadSpecs();loadShafts();loadFamilies();loadXrefs();loadCutroom();}
}

async function signIn(){
  if(!db) return alert('Configure config.js first.');
  const email=$('email').value.trim(), password=$('password').value;
  const {error}=await db.auth.signInWithPassword({email,password});
  if(error) alert(error.message);
}
async function signOut(){ if(db) await db.auth.signOut(); }

function escapeLike(s){return s.replace(/[,%()]/g,' ').trim();}

async function loadHeads(){
  if(!session) return;
  const p=pages.HeadDB, from=p*PAGE_SIZE, to=from+PAGE_SIZE-1;
  let q=db.from('HeadDB').select('*',{count:'exact'}).order('OEM').order('ReleaseYear',{ascending:false}).order('Model').range(from,to);
  const search=escapeLike($('headSearch').value||'');
  if(search) q=q.or(`HeadID.ilike.%${search}%,OEM.ilike.%${search}%,Model.ilike.%${search}%,Variant.ilike.%${search}%`);
  if($('headClubType').value) q=q.eq('ClubType',$('headClubType').value);
  if($('headStatus').value!=='') q=q.eq('CurrentFlag',Number($('headStatus').value));
  const {data,error,count}=await q;
  if(error) return showError('headSummary',error);
  renderTable('headTable',data||[],['HeadID','OEM','Model','Variant','ReleaseYear','ClubType','HoselSizeDefault','CurrentFlag','RecordStatus'], 'HeadDB');
  $('headSummary').textContent=`${count??0} matching head records`;
  $('headPage').textContent=`Page ${p+1} of ${Math.max(1,Math.ceil((count||0)/PAGE_SIZE))}`;
  $('headPrev').disabled=p===0; $('headNext').disabled=to+1 >= (count||0);
}

async function loadSpecs(){
  if(!session) return;
  const p=pages.ClubSpecsDB, from=p*PAGE_SIZE, to=from+PAGE_SIZE-1;
  let q=db.from('ClubSpecsDB').select('*',{count:'exact'}).order('HeadID').order('ClubSort').order('GrindSort').range(from,to);
  const exact=$('specHeadFilter').value.trim();
  const search=escapeLike($('specSearch').value||'');
  if(exact) q=q.eq('HeadID',exact);
  if(search) q=q.or(`SpecID.ilike.%${search}%,HeadID.ilike.%${search}%,Club.ilike.%${search}%`);
  const {data,error,count}=await q;
  if(error) return showError('specSummary',error);
  renderTable('specTable',data||[],['SpecID','HeadID','Club','Loft','Lie','Length','SwingWeight','Bounce','HoselSize','Dexterity'], 'ClubSpecsDB');
  $('specSummary').textContent=`${count??0} matching specification records`;
  $('specPage').textContent=`Page ${p+1} of ${Math.max(1,Math.ceil((count||0)/PAGE_SIZE))}`;
  $('specPrev').disabled=p===0; $('specNext').disabled=to+1 >= (count||0);
}


async function loadShafts(){
  if(!session) return;
  const p=pages.ShaftDB, from=p*PAGE_SIZE, to=from+PAGE_SIZE-1;
  let q=db.from('ShaftDB').select('*',{count:'exact'}).order('OEM').order('Series').order('Model').order('Weight_g').range(from,to);
  const search=escapeLike($('shaftSearch').value||'');
  if(search) q=q.or(`ShaftID.ilike.%${search}%,FamilyID.ilike.%${search}%,OEM.ilike.%${search}%,Series.ilike.%${search}%,Model.ilike.%${search}%,Variant.ilike.%${search}%,DisplayName.ilike.%${search}%`);
  if($('shaftClubType').value) q=q.eq('ClubType',$('shaftClubType').value);
  if($('shaftMaterial').value) q=q.eq('Material',$('shaftMaterial').value);
  if($('shaftStatus').value!=='') q=q.eq('CurrentFlag',Number($('shaftStatus').value));
  const {data,error,count}=await q;
  if(error) return showError('shaftSummary',error);
  renderTable('shaftTable',data||[],['ShaftID','OEM','Series','Model','Variant','ClubType','Material','Weight_g','Flex','Torque','TipSize','CurrentFlag','RecordStatus'],'ShaftDB');
  $('shaftSummary').textContent=`${count??0} matching shaft records`;
  $('shaftPage').textContent=`Page ${p+1} of ${Math.max(1,Math.ceil((count||0)/PAGE_SIZE))}`;
  $('shaftPrev').disabled=p===0; $('shaftNext').disabled=to+1 >= (count||0);
}

async function loadFamilies(){if(!session)return;const p=pages.ShaftFamilyDB,from=p*PAGE_SIZE,to=from+PAGE_SIZE-1;let q=db.from('ShaftFamilyDB').select('*',{count:'exact'}).order('OEM').order('Series').order('FamilyName').range(from,to);const search=escapeLike($('familySearch').value||'');if(search)q=q.or(`ShaftFamilyID.ilike.%${search}%,OEM.ilike.%${search}%,Series.ilike.%${search}%,FamilyName.ilike.%${search}%`);if($('familyMaterial').value)q=q.eq('Material',$('familyMaterial').value);if($('familyReference').value!=='')q=q.eq('ReferenceOnlyFlag',Number($('familyReference').value));const {data,error,count}=await q;if(error)return showError('familySummary',error);renderTable('familyTable',data||[],['ShaftFamilyID','OEM','Series','FamilyName','Material','ShaftDBRecordCount','ReferenceOnlyFlag','SourceStatus'],'ShaftFamilyDB');$('familySummary').textContent=`${count??0} matching shaft family records`;$('familyPage').textContent=`Page ${p+1} of ${Math.max(1,Math.ceil((count||0)/PAGE_SIZE))}`;$('familyPrev').disabled=p===0;$('familyNext').disabled=to+1>=(count||0);}
async function loadXrefs(){if(!session)return;const p=pages.OEM_Shaft_XRef,from=p*PAGE_SIZE,to=from+PAGE_SIZE-1;let q=db.from('OEM_Shaft_XRef').select('*',{count:'exact'}).order('HeadID').order('DisplayOrder').order('XRefID').range(from,to);const exact=$('xrefHeadFilter').value.trim(),search=escapeLike($('xrefSearch').value||'');if(exact)q=q.eq('HeadID',exact);if(search)q=q.or(`XRefID.ilike.%${search}%,HeadID.ilike.%${search}%,ShaftFamilyID.ilike.%${search}%,SourceDocument.ilike.%${search}%`);const {data,error,count}=await q;if(error)return showError('xrefSummary',error);renderTable('xrefTable',data||[],['XRefID','HeadID','ShaftFamilyID','Material','OfferingType','DisplayOrder','MPFCode','SourceDocument','Confidence'],'OEM_Shaft_XRef');$('xrefSummary').textContent=`${count??0} matching OEM shaft relationships`;$('xrefPage').textContent=`Page ${p+1} of ${Math.max(1,Math.ceil((count||0)/PAGE_SIZE))}`;$('xrefPrev').disabled=p===0;$('xrefNext').disabled=to+1>=(count||0);}


function cutroomLabel(field,value){
  if(value==null) return '';
  if(field==='vendor_id') return cutroomCache.vendors.find(x=>x.vendor_id===value)?.vendor_name||value;
  if(field==='presentation_group_id') return cutroomCache.groups.find(x=>x.presentation_group_id===value)?.group_name||value;
  if(field==='supply_item_id') return cutroomCache.items.find(x=>x.supply_item_id===value)?.item_description||value;
  return value;
}
async function loadCutroom(){
  if(!session)return;
  const [i,vi,v,g,ph]=await Promise.all([
    db.from('cutroom_supply_items').select('*').order('presentation_sort_order',{ascending:true,nullsFirst:false}).order('item_description'),
    db.from('cutroom_vendor_items').select('*').order('vendor_id').order('vendor_item_id'),
    db.from('cutroom_vendors').select('*').order('sort_order').order('vendor_name'),
    db.from('cutroom_presentation_groups').select('*').order('sort_order').order('group_name'),
    db.from('cutroom_price_history').select('*').order('effective_date',{ascending:false}).limit(500)
  ]);
  const err=i.error||vi.error||v.error||g.error||ph.error;
  if(err){showError('cutroomItemSummary',err);return}
  cutroomCache={items:i.data||[],vendorItems:vi.data||[],vendors:v.data||[],groups:g.data||[],prices:ph.data||[]};
  fillCutroomFilters(); renderCutroomItems(); renderCutroomVendorItems(); renderCutroomVendors(); renderCutroomGroups(); renderCutroomPrices();
}
function refillSelect(id,first,rows,valueKey,labelKey){
  const el=$(id),keep=el.value;el.innerHTML='';el.append(new Option(first,''));
  rows.forEach(r=>el.append(new Option(r[labelKey],r[valueKey])));if([...el.options].some(o=>o.value===keep))el.value=keep;
}
function fillCutroomFilters(){
  refillSelect('cutroomItemGroup','All presentation groups',cutroomCache.groups,'presentation_group_id','group_name');
  refillSelect('cutroomVendorFilter','All vendors',cutroomCache.vendors,'vendor_id','vendor_name');
}
function renderCutroomItems(){
  const q=($('cutroomItemSearch').value||'').trim().toLowerCase(),grp=$('cutroomItemGroup').value,act=$('cutroomItemActive').value;
  const rows=cutroomCache.items.filter(r=>(!q||[r.supply_item_id,r.item_description,r.category].join(' ').toLowerCase().includes(q))&&(!grp||r.presentation_group_id===grp)&&(act===''||String(r.active_flag)===act));
  renderTable('cutroomItemTable',rows,['supply_item_id','item_description','category','unit','minimum_quantity','maximum_quantity','presentation_group_id','presentation_sort_order','count_monthly_flag','active_flag'],'cutroom_supply_items');
  $('cutroomItemSummary').textContent=`${rows.length} supply item${rows.length===1?'':'s'}`;
}
function renderCutroomVendorItems(){
  const q=($('cutroomVendorItemSearch').value||'').trim().toLowerCase(),ven=$('cutroomVendorFilter').value;
  const rows=cutroomCache.vendorItems.filter(r=>(!q||[r.vendor_item_id,r.supply_item_id,r.sku,r.vendor_part_number].join(' ').toLowerCase().includes(q))&&(!ven||r.vendor_id===ven));
  renderTable('cutroomVendorItemTable',rows,['vendor_item_id','supply_item_id','vendor_id','sku','vendor_part_number','current_price','preferred_flag','active_flag'],'cutroom_vendor_items');
  $('cutroomVendorItemSummary').textContent=`${rows.length} vendor item${rows.length===1?'':'s'}`;
}
function renderCutroomVendors(){renderTable('cutroomVendorTable',cutroomCache.vendors,['vendor_id','vendor_name','sort_order','active_flag'],'cutroom_vendors');$('cutroomVendorSummary').textContent=`${cutroomCache.vendors.length} vendors`}
function renderCutroomGroups(){renderTable('cutroomGroupTable',cutroomCache.groups,['presentation_group_id','group_name','sort_order','count_monthly_flag','active_flag'],'cutroom_presentation_groups');$('cutroomGroupSummary').textContent=`${cutroomCache.groups.length} presentation groups`}
function renderCutroomPrices(){
  const q=($('cutroomPriceSearch').value||'').trim().toLowerCase();
  const rows=cutroomCache.prices.filter(r=>!q||[r.vendor_item_id,r.source,r.notes].join(' ').toLowerCase().includes(q));
  renderReadOnlyTable('cutroomPriceTable',rows,CUTROOM_PRICE_FIELDS);$('cutroomPriceSummary').textContent=`${rows.length} price-history rows shown (latest 500 loaded) · read-only`;
}
function renderReadOnlyTable(id,rows,cols){
  const el=$(id);el.innerHTML='';const h=document.createElement('thead'),tr=document.createElement('tr');cols.forEach(c=>{const th=document.createElement('th');th.textContent=c;tr.appendChild(th)});h.appendChild(tr);el.appendChild(h);
  const b=document.createElement('tbody');rows.forEach(row=>{const r=document.createElement('tr');cols.forEach(c=>{const td=document.createElement('td');const v=CUTROOM_TABLES.has(table)?cutroomLabel(c,row[c]):row[c];td.textContent=formatValue(c,v);r.appendChild(td)});b.appendChild(r)});el.appendChild(b);
}
async function nextCutroomId(table,field,prefix,width=4){
  const {data,error}=await db.from(table).select(field);
  if(error) throw error;
  let max=0;
  const pattern=new RegExp('^'+prefix.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')+'(\\d+)$');
  (data||[]).forEach(r=>{
    const m=String(r[field]||'').match(pattern);
    if(m) max=Math.max(max,Number(m[1]));
  });
  return prefix+String(max+1).padStart(width,'0');
}
async function newCutroomRecord(table){
  try{
    let row={};
    if(table==='cutroom_supply_items') row={supply_item_id:await nextCutroomId(table,'supply_item_id','SUP-'),unit:'Each',count_monthly_flag:true,active_flag:true};
    else if(table==='cutroom_vendor_items') row={vendor_item_id:await nextCutroomId(table,'vendor_item_id','VIT-'),preferred_flag:true,active_flag:true};
    else if(table==='cutroom_vendors') row={vendor_id:'VEN-',sort_order:999,active_flag:true};
    else if(table==='cutroom_presentation_groups') row={presentation_group_id:'GRP-',sort_order:999,count_monthly_flag:true,active_flag:true};
    openEditor(table,row,true);
  }catch(e){alert(e.message||e)}
}
async function deactivateCutroom(table,row){
  const id=idFor(table),label=row[id];
  if(!confirm(`Deactivate ${label}?\\n\\nThe record is preserved for history.`))return;
  const {error}=await db.from(table).update({active_flag:false}).eq(id,label);
  if(error)alert(error.message);else loadCutroom();
}

function renderTable(id,rows,cols,table){
  const el=$(id); el.innerHTML='';
  const thead=document.createElement('thead'), tr=document.createElement('tr');
  ['Actions',...cols].forEach(c=>{const th=document.createElement('th');th.textContent=c;tr.appendChild(th)}); thead.appendChild(tr);el.appendChild(thead);
  const tb=document.createElement('tbody');
  rows.forEach(row=>{
    const r=document.createElement('tr');
    const td=document.createElement('td'), a=document.createElement('div');a.className='actions';
    const edit=document.createElement('button');edit.textContent='Edit';edit.onclick=()=>openEditor(table,row,false);a.appendChild(edit);
    if(table==='HeadDB'){
      const specs=document.createElement('button'); specs.textContent='Specs'; specs.className='secondary'; specs.onclick=()=>openSpecsFor(row.HeadID); a.appendChild(specs);
      const xrefs=document.createElement('button'); xrefs.textContent='OEM Shafts'; xrefs.className='secondary'; xrefs.onclick=()=>openXrefsForHead(row.HeadID); a.appendChild(xrefs);
      if(Number(row.CurrentFlag)!==0){const deact=document.createElement('button');deact.textContent='Deactivate';deact.className='danger';deact.onclick=()=>deactivateHead(row);a.appendChild(deact);}
      const del=document.createElement('button');del.textContent='Delete';del.className='danger';del.title='Permanently delete only when no ClubSpecs rows reference this head';del.onclick=()=>deleteHead(row);a.appendChild(del);
    } else if(table==='ShaftDB'){
      const fam=document.createElement('button');fam.textContent='Family';fam.className='secondary';fam.onclick=()=>openFamily(row.FamilyID);a.appendChild(fam);
      if(Number(row.CurrentFlag)!==0){const deact=document.createElement('button');deact.textContent='Deactivate';deact.className='danger';deact.onclick=()=>deactivateShaft(row);a.appendChild(deact);}
    } else if(table==='ShaftFamilyDB'){
      const details=document.createElement('button');details.textContent='Shafts';details.className='secondary';details.onclick=()=>openShaftsForFamily(row.ShaftFamilyID);a.appendChild(details);
      const heads=document.createElement('button');heads.textContent='Heads';heads.className='secondary';heads.onclick=()=>openXrefsForFamily(row.ShaftFamilyID);a.appendChild(heads);
    } else if(table==='OEM_Shaft_XRef'){
      const head=document.createElement('button');head.textContent='Head';head.className='secondary';head.onclick=()=>openHead(row.HeadID);a.appendChild(head);
      const fam=document.createElement('button');fam.textContent='Family';fam.className='secondary';fam.onclick=()=>openFamily(row.ShaftFamilyID);a.appendChild(fam);
    }
    else if(CUTROOM_TABLES.has(table)){
      if(row.active_flag!==false && (table==='cutroom_supply_items'||table==='cutroom_vendor_items'||table==='cutroom_vendors')){
        const deact=document.createElement('button');deact.textContent='Deactivate';deact.className='danger';deact.onclick=()=>deactivateCutroom(table,row);a.appendChild(deact);
      }
    }
    td.appendChild(a);r.appendChild(td);
    cols.forEach(c=>{const cell=document.createElement('td');cell.textContent=formatValue(c,row[c]);r.appendChild(cell)});
    tb.appendChild(r);
  }); el.appendChild(tb);
}
function formatValue(field,v){if(v==null)return '';if((field==='HoselSize'||field==='HoselSizeDefault')&&v!=='')return Number(v).toFixed(3);if(CUTROOM_BOOL_FIELDS.has(field))return v===true||String(v)==='true'?'Yes':'No';if(field==='current_price'||field==='unit_price')return Number(v).toLocaleString(undefined,{style:'currency',currency:'USD'});return String(v);}

function openSpecsFor(headId){
  rememberHeadID(headId);
  document.querySelector('[data-tab="specs"]').click(); $('specHeadFilter').value=headId; pages.ClubSpecsDB=0; loadSpecs();
}

function activateTab(name){document.querySelector(`[data-tab="${name}"]`).click();}
function openXrefsForHead(headId){activateTab('xref');$('xrefHeadFilter').value=headId;$('xrefSearch').value='';pages.OEM_Shaft_XRef=0;loadXrefs();}
function openXrefsForFamily(familyId){activateTab('xref');$('xrefHeadFilter').value='';$('xrefSearch').value=familyId;pages.OEM_Shaft_XRef=0;loadXrefs();}
function openShaftsForFamily(familyId){activateTab('shafts');$('shaftSearch').value=familyId;pages.ShaftDB=0;loadShafts();}
function openFamily(familyId){activateTab('families');$('familySearch').value=familyId;pages.ShaftFamilyDB=0;loadFamilies();}
function openHead(headId){activateTab('heads');$('headSearch').value=headId;pages.HeadDB=0;loadHeads();}

function fieldInput(field,value,isNew,table){
  const label=document.createElement('label'); label.textContent=field;
  let input;
  if(CUTROOM_TABLES.has(table) && CUTROOM_BOOL_FIELDS.has(field)){
    input=document.createElement('select');input.append(new Option('Yes','true'),new Option('No','false'));
  } else if(table==='cutroom_supply_items' && field==='category'){
    input=document.createElement('select');input.append(new Option('',''));
    const categories=[...new Set(cutroomCache.items.map(i=>String(i.category||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    categories.forEach(x=>input.append(new Option(x,x)));
    if(value && !categories.includes(String(value))) input.append(new Option(`${value} (existing)`,value));
  } else if(table==='cutroom_supply_items' && field==='presentation_group_id'){
    input=document.createElement('select');input.append(new Option('',''));cutroomCache.groups.forEach(g=>input.append(new Option(g.group_name,g.presentation_group_id)));
  } else if(table==='cutroom_vendor_items' && field==='vendor_id'){
    input=document.createElement('select');input.append(new Option('',''));cutroomCache.vendors.filter(v=>v.active_flag!==false).forEach(v=>input.append(new Option(v.vendor_name,v.vendor_id)));
  } else if(table==='cutroom_vendor_items' && field==='supply_item_id'){
    input=document.createElement('select');input.append(new Option('',''));cutroomCache.items.filter(i=>i.active_flag!==false).sort((a,b)=>String(a.item_description).localeCompare(String(b.item_description))).forEach(i=>input.append(new Option(`${i.item_description} (${i.supply_item_id})`,i.supply_item_id)));
  } else   if(table==='HeadDB' && field==='OEM'){
    input=document.createElement('select'); input.append(new Option('','')); OEM_OPTIONS.forEach(([name])=>input.append(new Option(name,name)));
    if(value && !OEM_CODE[value]) input.append(new Option(`${value} (legacy)`,value));
  } else if(table==='HeadDB' && field==='OEMCode'){
    input=document.createElement('input'); input.type='text'; input.readOnly=true; input.title='Generated from OEM';
  } else if(table==='HeadDB' && field==='HeadID'){
    input=document.createElement('input'); input.type='text'; input.readOnly=true; input.title=isNew?'Generated from OEM, ReleaseYear, Model, Variant and ClubType':'HeadID is immutable after creation'; label.classList.add('wide');
  } else if(table==='ClubSpecsDB' && field==='SpecID'){
    input=document.createElement('input'); input.type='text'; input.readOnly=true; input.title=isNew?'Generated from HeadID and Club':'SpecID is immutable after creation'; label.classList.add('wide');
  } else if(table==='ShaftDB' && field==='ShaftID'){
    input=document.createElement('input'); input.type='text'; input.readOnly=!isNew; input.title=isNew?'Enter the canonical ShaftID; it becomes immutable after creation':'ShaftID is immutable after creation'; label.classList.add('wide');
  } else if(table==='ShaftDB' && field==='ClubType'){
    input=document.createElement('select'); input.append(new Option('','')); SHAFT_CLUB_TYPES.forEach(x=>input.append(new Option(x,x)));
  } else if(table==='ShaftDB' && field==='Material'){
    input=document.createElement('select'); input.append(new Option('','')); SHAFT_MATERIALS.forEach(x=>input.append(new Option(x,x)));
  } else if(table==='ShaftDB' && field==='RecordStatus'){
    input=document.createElement('select'); input.append(new Option('','')); SHAFT_STATUSES.forEach(x=>input.append(new Option(x,x))); if(value && !SHAFT_STATUSES.includes(String(value))) input.append(new Option(`${value} (legacy)`,value));
  } else if(field==='ClubType'){
    input=document.createElement('select'); input.append(new Option('','')); CLUB_TYPES.forEach(x=>input.append(new Option(x,x)));
  } else if(table==='HeadDB' && CONTROLLED_HEAD_FIELDS[field]){
    input=document.createElement('select'); input.append(new Option('','')); CONTROLLED_HEAD_FIELDS[field].forEach(x=>input.append(new Option(x,x)));
    if(value && !CONTROLLED_HEAD_FIELDS[field].includes(String(value))) input.append(new Option(`${value} (legacy)`,value));
  } else if(field==='CurrentFlag'){
    input=document.createElement('select'); input.append(new Option('1 - Current','1'),new Option('0 - Historical / inactive','0'));
  } else if(field==='SpecMatrixCompleteFlag'){
    input=document.createElement('select'); input.append(new Option('',''),new Option('Y','Y'),new Option('N','N'));
  } else if(table==='ShaftDB' && field==='TipSize'){
    input=document.createElement('input'); input.type='number'; input.step='0.001'; input.min='0'; input.title='Shaft tip size; legacy and putter values are allowed';
  } else if(field==='HoselSize'||field==='HoselSizeDefault'){
    input=document.createElement('select'); input.append(new Option('','')); ['0.335','0.350','0.355','0.370'].forEach(x=>input.append(new Option(x,x)));
  } else if(MULTILINE.has(field)) { input=document.createElement('textarea'); label.classList.add('wide'); }
  else { input=document.createElement('input'); input.type=NUMERIC.has(field)?'number':'text'; if(NUMERIC.has(field)) input.step=INTEGER.has(field)?'1':'0.001'; }
  input.name=field; input.value=value??'';
  if(!isNew && (field==='HeadID'||field==='SpecID'||field==='ShaftID'||field==='ShaftFamilyID'||field==='XRefID'||field==='supply_item_id'||field==='vendor_item_id'||field==='vendor_id'||field==='presentation_group_id')){input.disabled=true;input.title='IDs are immutable after creation';}
  label.appendChild(input); return label;
}

function updateGeneratedHeadFields(){
  if(!editState || editState.table!=='HeadDB' || !editState.isNew) return;
  const get=n=>$('formFields').querySelector(`[name="${n}"]`);
  const oem=get('OEM'), code=get('OEMCode'), id=get('HeadID');
  if(oem && code) code.value=OEM_CODE[oem.value]||'';
  if(id) id.value=generateHeadID({OEM:oem?.value,OEMCode:code?.value,ReleaseYear:get('ReleaseYear')?.value,Model:get('Model')?.value,Variant:get('Variant')?.value,ClubType:get('ClubType')?.value});
}
function updateGeneratedSpecFields(){
  if(!editState || editState.table!=='ClubSpecsDB' || !editState.isNew) return;
  const get=n=>$('formFields').querySelector(`[name="${n}"]`);
  const id=get('SpecID');
  if(id) id.value=generateSpecID({HeadID:get('HeadID')?.value,Club:get('Club')?.value});
}

async function openEditor(table,row={},isNew=false){
  if(isNew && table==='ClubSpecsDB' && !row.HeadID){
    row={...row,HeadID:await mostRecentHeadID()};
  }
  editState={table,row,isNew}; const fields=fieldsFor(table);
  $('dialogTitle').textContent=`${isNew?'Add':'Edit'} ${table}`; $('formFields').innerHTML=''; $('formErrors').textContent='';
  fields.forEach(f=>$('formFields').appendChild(fieldInput(f,row[f],isNew,table)));
  if(isNew && table==='HeadDB'){
    $('formFields').querySelector('[name="CurrentFlag"]').value='1';
    $('formFields').querySelector('[name="RecordStatus"]').value='Active';
    ['OEM','ReleaseYear','Model','Variant','ClubType'].forEach(n=>{const el=$('formFields').querySelector(`[name="${n}"]`); if(el){el.addEventListener('input',updateGeneratedHeadFields);el.addEventListener('change',updateGeneratedHeadFields);}});
    updateGeneratedHeadFields();
  } else if(isNew && table==='ClubSpecsDB'){
    ['HeadID','Club'].forEach(n=>{const el=$('formFields').querySelector(`[name="${n}"]`); if(el){el.addEventListener('input',updateGeneratedSpecFields);el.addEventListener('change',updateGeneratedSpecFields);}});
    updateGeneratedSpecFields();
  } else if(isNew && table==='ShaftDB'){
    const cf=$('formFields').querySelector('[name="CurrentFlag"]'); if(cf) cf.value='1';
    const rs=$('formFields').querySelector('[name="RecordStatus"]'); if(rs) rs.value='Active';
  }
  $('editDialog').showModal();
}

function normalizeRecord(table,raw){
  const fields=fieldsFor(table); const out={};
  fields.forEach(f=>{
    let v=raw[f];
    if(typeof v==='string') v=v.trim();
    if(v===undefined || v===null || v==='') v=null;
    if(v!==null && NUMERIC.has(f)){const n=Number(v); v=Number.isFinite(n)?n:v;}
    if(v!==null && CUTROOM_BOOL_FIELDS.has(f)) v=(v===true||String(v)==='true'||String(v)==='1');
    out[f]=v;
  }); return out;
}

function collectForm(){
  const fields=fieldsFor(editState.table), raw={...editState.row};
  fields.forEach(f=>{const el=$('formFields').querySelector(`[name="${CSS.escape(f)}"]`); if(el&&!el.disabled) raw[f]=el.value;});
  if(editState.table==='HeadDB' && editState.isNew){
    raw.OEMCode=OEM_CODE[raw.OEM]||raw.OEMCode||'';
    raw.HeadID=generateHeadID(raw);
  } else if(editState.table==='ClubSpecsDB' && editState.isNew){
    raw.SpecID=generateSpecID(raw);
  }
  return normalizeRecord(editState.table,raw);
}

async function validateRecord(table,row,{checkParent=true}={}){
  const errs=[];
  for(const f of REQUIRED[table]) if(row[f]===null||row[f]===undefined||row[f]==='') errs.push(`${f} is required.`);
  if(table==='HeadDB'){
    if(row.ClubType && !CLUB_TYPES.includes(row.ClubType)) errs.push(`ClubType must be ${CLUB_TYPES.join(', ')}.`);
    if(row.CurrentFlag!=null && ![0,1].includes(Number(row.CurrentFlag))) errs.push('CurrentFlag must be 0 or 1.');
    if(row.EndYear && row.ReleaseYear && Number(row.EndYear)<Number(row.ReleaseYear)) errs.push('EndYear cannot be earlier than ReleaseYear.');
    if(row.OEM && OEM_CODE[row.OEM] && row.OEMCode!==OEM_CODE[row.OEM]) errs.push(`OEMCode must be ${OEM_CODE[row.OEM]} for ${row.OEM}.`);
    for(const [field,choices] of Object.entries(CONTROLLED_HEAD_FIELDS)){
      if(row[field]!=null && row[field]!=='' && !choices.includes(String(row[field]))){
        const unchanged=!editState?.isNew && editState?.table==='HeadDB' && String(editState?.row?.[field]??'')===String(row[field]);
        if(!unchanged) errs.push(`${field} must be selected from the approved choices.`);
      }
    }
    if(editState?.isNew && editState?.table==='HeadDB'){
      if(!OEM_CODE[row.OEM]) errs.push('OEM must be selected from the approved OEM list.');
      const generated=generateHeadID(row);
      if(!generated) errs.push('HeadID cannot be generated until OEM, ReleaseYear, Model and ClubType are complete.');
      else if(row.HeadID!==generated) errs.push(`HeadID must be ${generated}.`);
    }
  } else if(table==='ClubSpecsDB') {
    if(row.SpecID && row.HeadID && !row.SpecID.startsWith(row.HeadID+'|')) errs.push('SpecID must begin with HeadID followed by |.');
    if(checkParent && row.HeadID){ const {data,error}=await db.from('HeadDB').select('HeadID').eq('HeadID',row.HeadID).maybeSingle(); if(error) errs.push(error.message); else if(!data) errs.push(`HeadID does not exist: ${row.HeadID}`); }
  } else if(table==='ShaftDB'){
    if(row.ClubType && !SHAFT_CLUB_TYPES.includes(row.ClubType)) errs.push(`ClubType must be ${SHAFT_CLUB_TYPES.join(', ')}.`);
    if(row.Material && !SHAFT_MATERIALS.includes(row.Material)) errs.push(`Material must be ${SHAFT_MATERIALS.join(' or ')}.`);
    if(row.CurrentFlag!=null && ![0,1].includes(Number(row.CurrentFlag))) errs.push('CurrentFlag must be 0 or 1.');
    if(row.YearEnd && row.YearStart && Number(row.YearEnd)<Number(row.YearStart)) errs.push('YearEnd cannot be earlier than YearStart.');
  } else if(table==='ShaftFamilyDB'){
    for(const f of ['HasDetailedShaftDBRecord','ReferenceOnlyFlag']) if(row[f]!=null && ![0,1].includes(Number(row[f]))) errs.push(`${f} must be 0 or 1.`);
  } else if(table==='OEM_Shaft_XRef' && checkParent){
    if(row.HeadID){const {data,error}=await db.from('HeadDB').select('HeadID').eq('HeadID',row.HeadID).maybeSingle();if(error)errs.push(error.message);else if(!data)errs.push(`HeadID does not exist: ${row.HeadID}`);}
    if(row.ShaftFamilyID){const {data,error}=await db.from('ShaftFamilyDB').select('ShaftFamilyID').eq('ShaftFamilyID',row.ShaftFamilyID).maybeSingle();if(error)errs.push(error.message);else if(!data)errs.push(`ShaftFamilyID does not exist: ${row.ShaftFamilyID}`);}
  } else if(table==='cutroom_supply_items'){
    if(row.minimum_quantity!=null && Number(row.minimum_quantity)<0)errs.push('minimum_quantity cannot be negative.');
    if(row.maximum_quantity!=null && Number(row.maximum_quantity)<0)errs.push('maximum_quantity cannot be negative.');
    if(row.minimum_quantity!=null&&row.maximum_quantity!=null&&Number(row.minimum_quantity)>Number(row.maximum_quantity))errs.push('minimum_quantity cannot exceed maximum_quantity.');
    if(row.presentation_group_id && !cutroomCache.groups.some(g=>g.presentation_group_id===row.presentation_group_id))errs.push('presentation_group_id does not exist.');
  } else if(table==='cutroom_vendor_items'){
    if(row.current_price!=null&&Number(row.current_price)<0)errs.push('current_price cannot be negative.');
    if(row.supply_item_id&&!cutroomCache.items.some(i=>i.supply_item_id===row.supply_item_id))errs.push('supply_item_id does not exist.');
    if(row.vendor_id&&!cutroomCache.vendors.some(v=>v.vendor_id===row.vendor_id))errs.push('vendor_id does not exist.');
    if(row.preferred_flag===true){
      const conflict=cutroomCache.vendorItems.find(v=>v.supply_item_id===row.supply_item_id&&v.preferred_flag===true&&v.active_flag!==false&&v.vendor_item_id!==row.vendor_item_id);
      if(conflict)errs.push(`Preferred vendor already exists for this supply item: ${conflict.vendor_item_id}.`);
    }
  }
  for(const f of NUMERIC){
    const v=row[f];
    if(v!==null && v!==undefined && v!=='' && !Number.isFinite(Number(v))) errs.push(`${f} must be numeric.`);
  }
  for(const f of ['HoselSize','HoselSizeDefault']) if(row[f]!=null && ![.335,.350,.355,.370].includes(Number(row[f]))) errs.push(`${f} must be 0.335, 0.350, 0.355, or 0.370.`);
  if(table==='ShaftDB' && row.TipSize!=null && Number(row.TipSize)<=0) errs.push('TipSize must be greater than zero when provided.');
  if(row.DataCompletenessScore!=null && Number.isFinite(Number(row.DataCompletenessScore)) && (Number(row.DataCompletenessScore)<0||Number(row.DataCompletenessScore)>100)) errs.push('DataCompletenessScore must be 0–100.');
  return errs;
}

async function saveRecord(){
  const row=collectForm(), errs=await validateRecord(editState.table,row);
  if(errs.length){$('formErrors').textContent=errs.join('\n');return;}
  let result;
  if(editState.isNew){
    const idField=idFor(editState.table);
    const {data:existing,error:lookupError}=await db.from(editState.table).select(idField).eq(idField,row[idField]).maybeSingle();
    if(lookupError){$('formErrors').textContent=lookupError.message;return;}
    if(existing){$('formErrors').textContent=`${idField} already exists: ${row[idField]}`;return;}
    result=await db.from(editState.table).insert(row);
  } else {
    const idField=idFor(editState.table);
    result=await db.from(editState.table).update(row).eq(idField,editState.row[idField]);
  }
  if(result.error){$('formErrors').textContent=result.error.message;return;}
  const savedTable=editState.table;
  const wasNew=editState.isNew;
  const savedRow={...row};
  if(savedTable==='HeadDB') rememberHeadID(row.HeadID);
  else if(savedTable==='ClubSpecsDB') rememberHeadID(row.HeadID);
  $('editDialog').close(); editState=null;
  await loadHeads(); await loadSpecs(); await loadShafts(); await loadFamilies(); await loadXrefs();
  if(CUTROOM_TABLES.has(savedTable)) await loadCutroom();
  if(wasNew && savedTable==='cutroom_supply_items'){
    const addVendor=confirm(`${savedRow.supply_item_id} saved successfully.\n\nAdd a vendor item for this supply item now?`);
    if(addVendor){
      try{
        const vendorItemId=await nextCutroomId('cutroom_vendor_items','vendor_item_id','VIT-');
        openEditor('cutroom_vendor_items',{
          vendor_item_id:vendorItemId,
          supply_item_id:savedRow.supply_item_id,
          preferred_flag:true,
          active_flag:true
        },true);
      }catch(e){alert(e.message||e)}
    }
  }
}

async function deactivateHead(row){
  if(!confirm(`Deactivate ${row.HeadID}?\n\nThis preserves the record and related ClubSpecs.`)) return;
  const status=(row.RecordStatus||'').startsWith('Active-Historical')?'Active-Historical':'Inactive';
  const {error}=await db.from('HeadDB').update({CurrentFlag:0,RecordStatus:status}).eq('HeadID',row.HeadID);
  if(error) alert(error.message); else loadHeads();
}

async function deleteHead(row){
  const {count,error:countError}=await db.from('ClubSpecsDB').select('SpecID',{count:'exact',head:true}).eq('HeadID',row.HeadID);
  if(countError) return alert(`Delete check failed: ${countError.message}`);
  if((count||0)>0){
    alert(`Cannot delete ${row.HeadID}.\n\n${count} ClubSpecsDB record${count===1?'':'s'} still reference this head. Remove or reassign those specs first.`);
    return;
  }
  if(!confirm(`PERMANENTLY DELETE ${row.HeadID}?\n\nNo ClubSpecsDB rows reference this head.\n\nThis is intended for erroneous, duplicate, or test records. This action cannot be undone from Data Manager.`)) return;
  const {error}=await db.from('HeadDB').delete().eq('HeadID',row.HeadID);
  if(error) alert(error.message);
  else{
    if(localStorage.getItem(LAST_HEAD_KEY)===row.HeadID) localStorage.removeItem(LAST_HEAD_KEY);
    await loadHeads();
  }
}

async function deactivateShaft(row){
  if(!confirm(`Deactivate ${row.ShaftID}?\n\nThis preserves the shaft record.`)) return;
  const status=['Active','Current'].includes(String(row.RecordStatus||''))?'Legacy':(row.RecordStatus||'Legacy');
  const {error}=await db.from('ShaftDB').update({CurrentFlag:0,RecordStatus:status}).eq('ShaftID',row.ShaftID);
  if(error) alert(error.message); else loadShafts();
}

function parseCSV(text){
  const rows=[]; let row=[],field='',q=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(q){ if(ch==='"'&&text[i+1]==='"'){field+='"';i++;} else if(ch==='"') q=false; else field+=ch; }
    else { if(ch==='"')q=true; else if(ch===','){row.push(field);field='';} else if(ch==='\n'){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field='';} else field+=ch; }
  }
  if(field.length||row.length){row.push(field.replace(/\r$/,''));rows.push(row)}
  if(!rows.length) return {headers:[],records:[]};
  const headers=rows.shift().map((h,i)=>i===0?h.replace(/^\ufeff/,'').trim():h.trim());
  const records=rows.filter(r=>r.some(v=>String(v).trim()!=='')).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])));
  return {headers,records};
}

function detectTable(headers){
  if(headers.includes('HeadID')&&headers.includes('OEM')&&headers.includes('Model')&&!headers.includes('SpecID')) return 'HeadDB';
  if(headers.includes('SpecID')&&headers.includes('HeadID')&&headers.includes('Club')) return 'ClubSpecsDB';
  if(headers.includes('ShaftID')&&headers.includes('FamilyID')&&headers.includes('OEM')&&headers.includes('Model')) return 'ShaftDB';
  if(headers.includes('ShaftFamilyID')&&headers.includes('FamilyName')&&!headers.includes('XRefID')) return 'ShaftFamilyDB';
  if(headers.includes('XRefID')&&headers.includes('HeadID')&&headers.includes('ShaftFamilyID')) return 'OEM_Shaft_XRef';
  return null;
}

async function fetchExistingIds(table,idField,ids){
  const found=new Set(); const unique=[...new Set(ids.filter(Boolean))];
  for(let i=0;i<unique.length;i+=100){
    const batch=unique.slice(i,i+100); const {data,error}=await db.from(table).select(idField).in(idField,batch);
    if(error) throw error; (data||[]).forEach(r=>found.add(r[idField]));
  } return found;
}

async function validateImport(){
  if(!session) return;
  const file=$('csvFile').files[0]; if(!file) return alert('Choose a CSV file.');
  $('importSummary').textContent='Validating…'; $('importErrors').textContent=''; $('commitImportBtn').disabled=true; $('importPreview').innerHTML='';
  const parsed=parseCSV(await file.text()), table=detectTable(parsed.headers);
  if(!table){$('importSummary').textContent='Could not identify CSV as a supported FIS table.';return;}
  const expected=fieldsFor(table), missingHeaders=expected.filter(h=>!parsed.headers.includes(h));
  if(missingHeaders.length){$('importSummary').textContent=`${table}: missing required schema columns.`;$('importErrors').textContent=missingHeaders.join(', ');return;}
  const idField=idFor(table);
  const rows=parsed.records.map(r=>normalizeRecord(table,r));
  const ids=rows.map(r=>r[idField]); const dupeCounts=new Map(); ids.forEach(id=>dupeCounts.set(id,(dupeCounts.get(id)||0)+1));
  let existing; try{existing=await fetchExistingIds(table,idField,ids);}catch(e){$('importSummary').textContent='Database validation failed.';$('importErrors').textContent=e.message;return;}
  let parentSet=new Set();
  if(table==='ClubSpecsDB'){
    try{parentSet=await fetchExistingIds('HeadDB','HeadID',rows.map(r=>r.HeadID));}catch(e){$('importErrors').textContent=e.message;return;}
  }
  let xrefHeads=new Set(),xrefFamilies=new Set(); if(table==='OEM_Shaft_XRef'){try{xrefHeads=await fetchExistingIds('HeadDB','HeadID',rows.map(r=>r.HeadID));xrefFamilies=await fetchExistingIds('ShaftFamilyDB','ShaftFamilyID',rows.map(r=>r.ShaftFamilyID));}catch(e){$('importErrors').textContent=e.message;return;}}
  const rowErrors=[];
  for(let i=0;i<rows.length;i++){
    const r=rows[i], errs=await validateRecord(table,r,{checkParent:false});
    if(dupeCounts.get(r[idField])>1) errs.push(`Duplicate ${idField} within CSV.`);
    if(table==='ClubSpecsDB' && r.HeadID && !parentSet.has(r.HeadID)) errs.push(`Parent HeadID not found in database: ${r.HeadID}`);
    if(table==='OEM_Shaft_XRef' && r.HeadID && !xrefHeads.has(r.HeadID)) errs.push(`Parent HeadID not found: ${r.HeadID}`);
    if(table==='OEM_Shaft_XRef' && r.ShaftFamilyID && !xrefFamilies.has(r.ShaftFamilyID)) errs.push(`ShaftFamilyID not found: ${r.ShaftFamilyID}`);
    if($('importMode').value==='insert' && existing.has(r[idField])) errs.push(`${idField} already exists; choose Upsert to update it.`);
    rowErrors.push(errs);
  }
  const invalid=rowErrors.filter(x=>x.length).length;
  importState={table,rows,rowErrors,mode:$('importMode').value};
  $('importSummary').textContent=`${table}: ${rows.length} rows · ${rows.length-invalid} valid · ${invalid} invalid · ${existing.size} IDs already in database.`;
  $('importErrors').textContent=invalid ? rowErrors.map((e,i)=>e.length?`Row ${i+2}: ${e.join(' ')}`:'').filter(Boolean).slice(0,100).join('\n') : 'Validation passed. No database changes have been made.';
  renderPreview(rows,rowErrors,expected.slice(0,10));
  $('commitImportBtn').disabled=invalid>0||rows.length===0;
}

function renderPreview(rows,errors,cols){
  const el=$('importPreview');el.innerHTML=''; const h=document.createElement('tr'); ['Status',...cols].forEach(c=>{const th=document.createElement('th');th.textContent=c;h.appendChild(th)});el.appendChild(document.createElement('thead')).appendChild(h);
  const tb=document.createElement('tbody'); rows.slice(0,50).forEach((r,i)=>{const tr=document.createElement('tr');const s=document.createElement('td');s.textContent=errors[i].length?'ERROR':'OK';tr.appendChild(s);cols.forEach(c=>{const td=document.createElement('td');td.textContent=formatValue(c,r[c]);tr.appendChild(td)});tb.appendChild(tr)});el.appendChild(tb);
}

async function commitImport(){
  if(!importState||importState.rowErrors.some(e=>e.length)) return;
  if(!confirm(`Commit ${importState.rows.length} ${importState.table} rows using ${importState.mode} mode?`))return;
  $('commitImportBtn').disabled=true; let done=0;
  try{
    for(let i=0;i<importState.rows.length;i+=200){
      const batch=importState.rows.slice(i,i+200); let res;
      if(importState.mode==='upsert') res=await db.from(importState.table).upsert(batch,{onConflict:idFor(importState.table)});
      else res=await db.from(importState.table).insert(batch);
      if(res.error) throw res.error; done+=batch.length; $('importSummary').textContent=`Committed ${done} / ${importState.rows.length}…`;
    }
    $('importSummary').textContent=`Committed ${done} ${importState.table} rows successfully.`; importState=null; await loadHeads();await loadSpecs();await loadShafts();await loadFamilies();await loadXrefs();
  }catch(e){$('importErrors').textContent=`Import stopped after ${done} rows: ${e.message}\nRestore from a backup if you need an all-or-nothing rollback.`;}
}

function qualityCard(label,value){const issue=Number(value)>0?' issue':'';return `<div class="quality-card${issue}"><strong>${value}</strong><span>${label}</span></div>`;}
function esc(v){return String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
function qualityTable(title,description,rows,cols){
  if(!rows.length)return `<div class="quality-section"><h3>${title}</h3><p>${description} <strong>None found.</strong></p></div>`;
  const body=rows.slice(0,100).map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('');
  return `<div class="quality-section"><h3>${title} (${rows.length})</h3><p>${description}${rows.length>100?' Showing first 100.':''}</p><div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div>`;
}

let completenessReview = new Map();
let specMatrixReview = new Map();

function present(v){return !(v===null||v===undefined||String(v).trim()==='');}
function normType(head){return String(head.ClubType||'').trim().toLowerCase();}
function adapterApplicable(head){
  if(present(head.AdapterFamily)) return true;
  const t=normType(head);
  if(!['driver','fairway','hybrid'].includes(t)) return false;
  const hosel=String(head.HoselType||'').toLowerCase();
  return /(adjust|adapter|sleeve|surefit|trajectory|flight|loft sleeve)/i.test(hosel);
}
function bendApplicable(head){return ['iron','wedge'].includes(normType(head));}
function applicableSpecKeys(head){
  const keys=['Loft','Lie','Length','SwingWeight','HoselSize'];
  if(normType(head)==='wedge') keys.push('Bounce');
  return keys;
}
function specAssessment(head,specRows){
  const specs=specRows||[];
  const keys=applicableSpecKeys(head);
  let hit=0,total=specs.length*keys.length;
  const missingByField={};
  specs.forEach(r=>keys.forEach(k=>{
    if(present(r[k])) hit++;
    else missingByField[k]=(missingByField[k]||0)+1;
  }));
  const coverage=total?hit/total:0;
  const missingFields=Object.entries(missingByField).map(([k,n])=>`${k}: ${n}/${specs.length} row(s) blank`);
  // Conservative: only recommend Y when every applicable field on every existing row is populated.
  // This validates field completeness of the rows we have; it does not claim we know every OEM club/loft row exists.
  const recommendY=specs.length>0 && coverage===1;
  return {keys,coverage,recommendY,missingFields,specCount:specs.length};
}
function completenessScore(head,specRows){
  let earned=0, possible=0;
  const deductions=[], excluded=[];
  const add=(pts,ok,label,applicable=true)=>{
    if(!applicable){excluded.push(label);return;}
    possible+=pts;
    if(ok) earned+=pts;
    else deductions.push(`${label} (-${pts})`);
  };

  // Core identity/lifecycle: 25 available points.
  add(5,present(head.OEM),'OEM');
  add(5,present(head.Model),'Model');
  add(5,present(head.ReleaseYear),'ReleaseYear');
  add(5,present(head.ClubType),'ClubType');
  add(5,present(head.CurrentFlag)&&present(head.RecordStatus),'Current/Record status');

  // Service/repair data. Adapter and bend guidance are conditional.
  add(12,present(head.HoselSizeDefault),'HoselSizeDefault');
  add(6,present(head.HoselType),'HoselType');
  add(6,present(head.AdapterFamily),'AdapterFamily',adapterApplicable(head));
  add(6,present(head.BendRisk)||present(head.BendNotes),'Bend guidance',bendApplicable(head));
  add(4,present(head.SourceStatus),'SourceStatus');

  // Actual ClubSpecs row/field coverage: 35 available points.
  const specs=specRows||[];
  add(10,specs.length>0,'ClubSpecs rows');
  if(specs.length){
    const a=specAssessment(head,specs);
    possible+=25;
    const pts=Math.round(25*a.coverage);
    earned+=pts;
    if(pts<25) deductions.push(`Applicable ClubSpecs field coverage (-${25-pts})`);
  }else{
    possible+=25;
    deductions.push('Applicable ClubSpecs field coverage (-25)');
  }

  // Stable reference metadata. Notes and SpecMatrixCompleteFlag are intentionally not scored:
  // Notes are optional; SpecMatrixCompleteFlag is derived/maintenance metadata.
  add(3,present(head.ReferenceTier),'ReferenceTier');
  add(3,present(head.VisibleByDefaultFlag),'VisibleByDefaultFlag');

  // IdentificationConfidence matters primarily for historical/archive/reference identification.
  const refRelevant = Number(head.CurrentFlag||0)===0 ||
    /archive|reference/i.test(String(head.ReferenceTier||'')) ||
    /reference|historical/i.test(String(head.SourceStatus||''));
  add(3,present(head.IdentificationConfidence),'IdentificationConfidence',refRelevant);

  const score=possible ? Math.round((earned/possible)*100) : 0;
  return {
    score:Math.max(0,Math.min(100,score)),
    missing:deductions.join('; ')||'No applicable-data deductions',
    excluded:excluded.join(', ')||'None',
    specCount:specs.length
  };
}
function completenessTable(rows){
  if(!rows.length)return `<div class="quality-section"><h3>Heads missing DataCompletenessScore</h3><p>All heads currently have a score.</p></div>`;
  const scores=rows.map(r=>Number(r.SuggestedScore||0));
  const minScore=Math.min(...scores), maxScore=Math.max(...scores);
  const body=rows.slice(0,150).map(r=>`<tr><td>${esc(r.HeadID)}</td><td>${esc(r.OEM)}</td><td>${esc(r.Model)}</td><td>${esc(r.ReleaseYear)}</td><td>${r.CurrentFlag==1?'Current':'Historical'}</td><td>${r.SpecCount}</td><td><strong>${r.SuggestedScore}</strong></td><td>${esc(r.Deductions)}</td><td>${esc(r.NotApplicable)}</td><td><button class="apply-score" data-headid="${esc(r.HeadID)}">Apply</button></td></tr>`).join('');
  return `<div class="quality-section"><h3>Heads missing DataCompletenessScore (${rows.length})</h3><p>Scores use the reviewed v0.4.2 applicability-aware rules. Only <code>HeadDB.DataCompletenessScore</code> is written; no technical/spec data is changed.</p><div class="toolbar" style="margin:10px 0"><button id="applyAllScores">Apply all ${rows.length} reviewed scores</button><span style="margin-left:10px">Range: ${minScore}–${maxScore}</span></div><div class="table-wrap"><table><thead><tr><th>HeadID</th><th>OEM</th><th>Model</th><th>Year</th><th>Status</th><th>Spec rows</th><th>Score</th><th>Actual data gaps</th><th>Not applicable / excluded</th><th>Action</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
}

async function applyCompletenessScore(headId){
  const item=completenessReview.get(headId);
  if(!item||!session)return;
  if(!confirm(`Apply DataCompletenessScore = ${item.SuggestedScore} to ${headId}?\n\nOnly the score field will be changed.`))return;
  const res=await db.from('HeadDB').update({DataCompletenessScore:item.SuggestedScore}).eq('HeadID',headId);
  if(res.error)return alert(`Score update failed: ${res.error.message}`);
  await runQualityAudit();
}

async function applyAllCompletenessScores(){
  const rows=[...completenessReview.values()];
  if(!rows.length)return;
  const scores=rows.map(r=>Number(r.SuggestedScore||0));
  const minScore=Math.min(...scores), maxScore=Math.max(...scores);
  const currentCount=rows.filter(r=>Number(r.CurrentFlag||0)===1).length;
  const historicalCount=rows.length-currentCount;
  const ok=confirm(
    `Apply reviewed v0.4.2 completeness scores to ${rows.length} HeadDB record(s)?\n\n`+
    `Score range: ${minScore}–${maxScore}\nCurrent: ${currentCount}\nHistorical: ${historicalCount}\n\n`+
    `This writes ONLY DataCompletenessScore. No HeadDB technical fields or ClubSpecs data will be changed.\n\n`+
    `Continue?`
  );
  if(!ok)return;

  const btn=$('applyAllScores');
  if(btn){btn.disabled=true;btn.textContent='Applying scores…';}
  let applied=0;
  try{
    // Deliberately update one keyed record at a time. This is slower than a bulk upsert,
    // but avoids replacing any fields other than DataCompletenessScore.
    for(const item of rows){
      const res=await db.from('HeadDB').update({DataCompletenessScore:item.SuggestedScore}).eq('HeadID',item.HeadID);
      if(res.error)throw new Error(`${item.HeadID}: ${res.error.message}`);
      applied++;
    }
    alert(`Applied ${applied} completeness score(s). Running a fresh audit now.`);
    await runQualityAudit();
  }catch(e){
    alert(`Stopped after ${applied} successful update(s).\n\n${e.message}\n\nRun the audit again to see which records still need scores.`);
    await runQualityAudit();
  }
}

function specMatrixTable(rows){
  if(!rows.length)return `<div class="quality-section"><h3>SpecMatrixCompleteFlag recommendations</h3><p>No blank HeadDB flags currently meet the conservative field-completeness rule.</p></div>`;
  const body=rows.slice(0,150).map(r=>`<tr><td>${esc(r.HeadID)}</td><td>${esc(r.OEM)}</td><td>${esc(r.Model)}</td><td>${esc(r.ReleaseYear)}</td><td>${r.SpecCount}</td><td>${esc(r.FieldsChecked)}</td><td>${r.CoveragePct}%</td><td><strong>Recommend Y</strong></td><td><button class="apply-matrix" data-headid="${esc(r.HeadID)}">Set flag to Y</button></td></tr>`).join('');
  return `<div class="quality-section"><h3>SpecMatrixCompleteFlag recommendations (${rows.length})</h3><p>These HeadDB flags are blank, but every applicable field is populated on every ClubSpecs row currently stored. You have reviewed this rule manually; v0.4.4 adds a controlled batch action. Approved repairs update only <code>SpecMatrixCompleteFlag</code> on HeadDB and the existing ClubSpecs rows.</p><div class="toolbar" style="margin:10px 0"><button id="applyAllMatrixFlags">Apply all ${rows.length} reviewed matrix flags</button></div><div class="table-wrap"><table><thead><tr><th>HeadID</th><th>OEM</th><th>Model</th><th>Year</th><th>Spec rows</th><th>Fields checked</th><th>Coverage</th><th>Recommendation</th><th>Action</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
}

async function applyAllSpecMatrixFlags(){
  const rows=[...specMatrixReview.values()];
  if(!rows.length)return;
  const totalSpecs=rows.reduce((n,r)=>n+Number(r.SpecCount||0),0);
  const ok=confirm(
    `Apply SpecMatrixCompleteFlag = Y to ${rows.length} reviewed HeadDB record(s)?\n\n`+
    `Existing ClubSpecs rows to synchronize: ${totalSpecs}\n\n`+
    `Only SpecMatrixCompleteFlag will be changed in HeadDB and ClubSpecsDB.\n\nContinue?`
  );
  if(!ok)return;

  const btn=$('applyAllMatrixFlags');
  if(btn){btn.disabled=true;btn.textContent='Applying matrix flags…';}
  let applied=0;
  try{
    for(const item of rows){
      const specRes=await db.from('ClubSpecsDB').update({SpecMatrixCompleteFlag:'Y'}).eq('HeadID',item.HeadID);
      if(specRes.error)throw new Error(`${item.HeadID} ClubSpecsDB: ${specRes.error.message}`);
      const headRes=await db.from('HeadDB').update({SpecMatrixCompleteFlag:'Y'}).eq('HeadID',item.HeadID);
      if(headRes.error)throw new Error(`${item.HeadID} HeadDB: ${headRes.error.message}`);
      applied++;
    }
    alert(`Applied ${applied} matrix flag repair(s). Running a fresh audit now.`);
    await runQualityAudit();
  }catch(e){
    alert(`Stopped after ${applied} successful head repair(s).\n\n${e.message}\n\nRun the audit again to review any remaining recommendations.`);
    await runQualityAudit();
  }
}

async function applySpecMatrixFlag(headId){
  const item=specMatrixReview.get(headId); if(!item||!session)return;
  if(!confirm(`Set SpecMatrixCompleteFlag = Y for ${headId} and its ${item.SpecCount} existing ClubSpecs row(s)?`))return;
  // Keep the duplicated summary flag synchronized between HeadDB and existing ClubSpecs rows.
  const specRes=await db.from('ClubSpecsDB').update({SpecMatrixCompleteFlag:'Y'}).eq('HeadID',headId);
  if(specRes.error)return alert(`ClubSpecs update failed: ${specRes.error.message}`);
  const headRes=await db.from('HeadDB').update({SpecMatrixCompleteFlag:'Y'}).eq('HeadID',headId);
  if(headRes.error)return alert(`HeadDB update failed after ClubSpecs update: ${headRes.error.message}`);
  await runQualityAudit();
}

// Explicit, preview-first family reconciliation. Never changes family identities or XRefs.
let familyRepairReview = new Map();
let familyRepairBusy = false;
function familyRepairTable(rows){
  if(!rows.length)return '<div class="quality-section"><h3>Shaft family count / flag reconciliation</h3><p>All family counts and flags agree with the live ShaftDB records. No repair needed.</p></div>';
  const body=rows.map(r=>`<tr><td>${esc(r.ShaftFamilyID)}</td><td>${r.StoredCount} → ${r.ActualCount}</td><td>${r.StoredDetailed} → ${r.ExpectedDetailed}</td><td>${r.StoredReference} → ${r.ExpectedReference}</td></tr>`).join('');
  return `<div class="quality-section"><h3>Shaft family count / flag reconciliation (${rows.length})</h3><p>Preview only. Counts come from live ShaftDB rows; flags are 1/0 when the actual count is positive, otherwise 0/1. Reference-only families with zero shafts are preserved. Only these three metadata fields will change. No ShaftIDs, family IDs, or OEM XRefs will be modified.</p><div class="toolbar" style="margin:10px 0"><button id="repairFamilyCounts">Apply ${rows.length} reviewed family repair(s)</button></div><div class="table-wrap"><table><thead><tr><th>ShaftFamilyID</th><th>Count: stored → actual</th><th>Detailed: stored → expected</th><th>Reference-only: stored → expected</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
}
async function repairFamilyCounts(){
  if(!session||familyRepairBusy||!familyRepairReview.size)return;
  const proposed=[...familyRepairReview.values()];
  if(!confirm(`Apply ${proposed.length} family count/flag repair(s)?\n\nThe app will recheck every affected family against live ShaftDB before writing. No other fields will change.`))return;
  familyRepairBusy=true;
  const btn=$('repairFamilyCounts');if(btn)btn.disabled=true;
  let updated=0;
  try{
    // Recompute from fresh production data, not the cached audit preview.
    const [families,shafts]=await Promise.all([
      fetchAll('ShaftFamilyDB','ShaftFamilyID,ShaftDBRecordCount,HasDetailedShaftDBRecord,ReferenceOnlyFlag'),
      fetchAll('ShaftDB','ShaftID,FamilyID')]);
    const counts=new Map();shafts.forEach(x=>{if(x.FamilyID)counts.set(x.FamilyID,(counts.get(x.FamilyID)||0)+1)});
    const current=new Map(families.map(f=>[f.ShaftFamilyID,f]));
    const repairs=[];
    for(const original of proposed){
      const f=current.get(original.ShaftFamilyID);
      if(!f)throw new Error(`Family no longer exists: ${original.ShaftFamilyID}`);
      const n=counts.get(f.ShaftFamilyID)||0, d=n>0?1:0, r=n>0?0:1;
      if(n!==original.ActualCount||d!==original.ExpectedDetailed||r!==original.ExpectedReference)
        throw new Error(`Shaft data changed since preview for ${f.ShaftFamilyID}. Run the audit again.`);
      if(Number(f.ShaftDBRecordCount)!==n||Number(f.HasDetailedShaftDBRecord)!==d||Number(f.ReferenceOnlyFlag)!==r)
        repairs.push({id:f.ShaftFamilyID,count:n,detailed:d,reference:r,previous:f});
    }
    for(const item of repairs){
      // Optimistic field guards prevent overwriting metadata changed after the fresh read.
      const {data,error}=await db.from('ShaftFamilyDB').update({
        ShaftDBRecordCount:item.count,HasDetailedShaftDBRecord:item.detailed,ReferenceOnlyFlag:item.reference
      }).eq('ShaftFamilyID',item.id)
        .eq('ShaftDBRecordCount',item.previous.ShaftDBRecordCount)
        .eq('HasDetailedShaftDBRecord',item.previous.HasDetailedShaftDBRecord)
        .eq('ReferenceOnlyFlag',item.previous.ReferenceOnlyFlag)
        .select('ShaftFamilyID');
      if(error)throw error;
      if(!data||data.length!==1)throw new Error(`Family metadata changed during repair: ${item.id}`);
      updated++;
    }
    alert(`Reconciled ${updated} family record(s). Running a fresh audit.`);
  }catch(e){alert(`Reconciliation stopped after ${updated} update(s): ${e.message}\n\nRun the audit again before retrying.`)}
  finally{familyRepairBusy=false;await runQualityAudit();}
}

async function runQualityAudit(){
  if(!session)return;
  familyRepairReview=new Map();
  $('qualitySummary').textContent='Reading relational and completeness data…';$('qualityCards').innerHTML='';$('qualityDetails').innerHTML='';
  try{
    const [heads,specs,families,shafts,xrefs]=await Promise.all([
      fetchAll('HeadDB',HEAD_FIELDS.join(',')),
      fetchAll('ClubSpecsDB','SpecID,HeadID,Loft,Lie,Length,SwingWeight,Bounce,Offset,HoselSize,SpecMatrixCompleteFlag'),
      fetchAll('ShaftFamilyDB','ShaftFamilyID,ShaftDBRecordCount,HasDetailedShaftDBRecord,ReferenceOnlyFlag'),
      fetchAll('ShaftDB','ShaftID,FamilyID'),
      fetchAll('OEM_Shaft_XRef','XRefID,HeadID,ShaftFamilyID')]);
    const headIds=new Set(heads.map(x=>x.HeadID)), familyIds=new Set(families.map(x=>x.ShaftFamilyID));
    const orphanHead=xrefs.filter(x=>!headIds.has(x.HeadID));
    const orphanFamily=xrefs.filter(x=>!familyIds.has(x.ShaftFamilyID));
    const shaftOrphans=shafts.filter(x=>x.FamilyID && !familyIds.has(x.FamilyID));
    const actual=new Map();shafts.forEach(x=>{if(x.FamilyID)actual.set(x.FamilyID,(actual.get(x.FamilyID)||0)+1)});
    const mismatches=families.filter(f=>Number(f.ShaftDBRecordCount||0)!==(actual.get(f.ShaftFamilyID)||0)).map(f=>({ShaftFamilyID:f.ShaftFamilyID,StoredCount:f.ShaftDBRecordCount,ActualCount:actual.get(f.ShaftFamilyID)||0}));
    const familyRepairs=families.map(f=>{
      const n=actual.get(f.ShaftFamilyID)||0,d=n>0?1:0,r=n>0?0:1;
      return {ShaftFamilyID:f.ShaftFamilyID,StoredCount:f.ShaftDBRecordCount,ActualCount:n,StoredDetailed:f.HasDetailedShaftDBRecord,ExpectedDetailed:d,StoredReference:f.ReferenceOnlyFlag,ExpectedReference:r};
    }).filter(x=>Number(x.StoredCount)!==x.ActualCount||Number(x.StoredDetailed)!==x.ExpectedDetailed||Number(x.StoredReference)!==x.ExpectedReference);
    familyRepairReview=new Map(familyRepairs.map(x=>[x.ShaftFamilyID,x]));
    const dupMap=new Map();xrefs.forEach(x=>{const k=`${x.HeadID}\u0001${x.ShaftFamilyID}`;const a=dupMap.get(k)||[];a.push(x.XRefID);dupMap.set(k,a)});
    const duplicates=[...dupMap.entries()].filter(([,a])=>a.length>1).map(([k,a])=>{const [HeadID,ShaftFamilyID]=k.split('\u0001');return {HeadID,ShaftFamilyID,Count:a.length,XRefIDs:a.join(', ')};});
    const specsByHead=new Map(); specs.forEach(s=>{const a=specsByHead.get(s.HeadID)||[];a.push(s);specsByHead.set(s.HeadID,a)});

    const missingScore=heads.filter(h=>h.DataCompletenessScore===null||h.DataCompletenessScore===''||h.DataCompletenessScore===undefined).map(h=>{
      const q=completenessScore(h,specsByHead.get(h.HeadID)||[]);
      return {...h,SuggestedScore:q.score,Deductions:q.missing,NotApplicable:q.excluded,SpecCount:q.specCount};
    }).sort((a,b)=>Number(b.CurrentFlag||0)-Number(a.CurrentFlag||0)||a.SuggestedScore-b.SuggestedScore||Number(b.ReleaseYear||0)-Number(a.ReleaseYear||0)||String(a.HeadID).localeCompare(String(b.HeadID)));
    completenessReview=new Map(missingScore.map(r=>[r.HeadID,r]));

    const matrixRecommendations=heads.filter(h=>!present(h.SpecMatrixCompleteFlag)).map(h=>{
      const a=specAssessment(h,specsByHead.get(h.HeadID)||[]);
      return {...h,SpecCount:a.specCount,FieldsChecked:a.keys.join(', '),CoveragePct:Math.round(a.coverage*100),RecommendY:a.recommendY};
    }).filter(x=>x.RecommendY).sort((a,b)=>Number(b.CurrentFlag||0)-Number(a.CurrentFlag||0)||Number(b.ReleaseYear||0)-Number(a.ReleaseYear||0)||String(a.HeadID).localeCompare(String(b.HeadID)));
    specMatrixReview=new Map(matrixRecommendations.map(r=>[r.HeadID,r]));

    const issueTotal=orphanHead.length+orphanFamily.length+shaftOrphans.length+mismatches.length+duplicates.length;
    $('qualityCards').innerHTML=[
      qualityCard('XRef → missing Head',orphanHead.length),
      qualityCard('XRef → missing Family',orphanFamily.length),
      qualityCard('Shaft → missing Family',shaftOrphans.length),
      qualityCard('Family count mismatches',mismatches.length),
      qualityCard('Duplicate Head + Family XRefs',duplicates.length),
      qualityCard('Heads missing completeness score',missingScore.length),
      qualityCard('Blank matrix flags repairable',matrixRecommendations.length)
    ].join('');
    $('qualityDetails').innerHTML=
      qualityTable('Orphaned XRef heads','OEM shaft relationships whose HeadID is absent from HeadDB.',orphanHead,['XRefID','HeadID','ShaftFamilyID'])+
      qualityTable('Orphaned XRef families','OEM shaft relationships whose ShaftFamilyID is absent from ShaftFamilyDB.',orphanFamily,['XRefID','HeadID','ShaftFamilyID'])+
      qualityTable('Orphaned ShaftDB families','Detailed shaft rows whose FamilyID is absent from ShaftFamilyDB.',shaftOrphans,['ShaftID','FamilyID'])+
      qualityTable('Shaft family count mismatches','Stored ShaftDBRecordCount compared with the live detailed-shaft count.',mismatches,['ShaftFamilyID','StoredCount','ActualCount'])+
      familyRepairTable(familyRepairs)+
      qualityTable('Duplicate Head + Shaft Family relationships','Multiple XRef rows for the same HeadID and ShaftFamilyID; review rather than auto-delete.',duplicates,['HeadID','ShaftFamilyID','Count','XRefIDs'])+
      specMatrixTable(matrixRecommendations)+
      completenessTable(missingScore);
    if($('repairFamilyCounts'))$('repairFamilyCounts').addEventListener('click',repairFamilyCounts);
    $('qualityDetails').querySelectorAll('.apply-matrix').forEach(b=>b.addEventListener('click',()=>applySpecMatrixFlag(b.dataset.headid)));
    $('qualityDetails').querySelectorAll('.apply-score').forEach(b=>b.addEventListener('click',()=>applyCompletenessScore(b.dataset.headid)));
    if($('applyAllScores')) $('applyAllScores').addEventListener('click',applyAllCompletenessScores);
    if($('applyAllMatrixFlags')) $('applyAllMatrixFlags').addEventListener('click',applyAllSpecMatrixFlags);
    $('qualitySummary').textContent=issueTotal===0
      ?`Audit complete: relational integrity is clean. ${matrixRecommendations.length} blank SpecMatrixCompleteFlag value(s) have conservative repair recommendations; ${missingScore.length} completeness score(s) remain to be applied.`
      :`Audit complete: ${issueTotal} relational review item(s) found. ${matrixRecommendations.length} matrix-flag repair recommendation(s); ${missingScore.length} completeness score(s) remain to be applied.`;
  }catch(e){showError('qualitySummary',e)}
}

async function fetchAll(table,fields='*'){
  const out=[]; const idField=idFor(table); for(let from=0;;from+=1000){const {data,error}=await db.from(table).select(fields).order(idField).range(from,from+999);if(error)throw error;out.push(...(data||[]));if(!data||data.length<1000)break;}return out;
}
function csvCell(v){if(v==null)return '';const s=String(v);return /[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;}
function download(name,text,type){const b=new Blob([text],{type});const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function timestamp(){return new Date().toISOString().replace(/[:.]/g,'-');}
async function exportCSV(table){
  $('backupStatus').textContent=`Reading ${table}…`;try{const rows=await fetchAll(table),fields=fieldsFor(table);const text='\ufeff'+[fields.join(','),...rows.map(r=>fields.map(f=>csvCell(r[f])).join(','))].join('\r\n');download(`${table}_${timestamp()}.csv`,text,'text/csv;charset=utf-8');$('backupStatus').textContent=`Exported ${rows.length} ${table} rows.`;}catch(e){showError('backupStatus',e)}
}
async function fullBackup(){
  $('backupStatus').textContent='Reading full database backup…';try{const tables=['HeadDB','ClubSpecsDB','ShaftDB','ShaftFamilyDB','OEM_Shaft_XRef'];const data=await Promise.all(tables.map(t=>fetchAll(t)));const payload=Object.fromEntries(tables.map((t,i)=>[t,data[i]]));const backup={format:'FIS-Phase2C-Backup',version:3,exportedAt:new Date().toISOString(),tables:payload};download(`FIS_Database_Backup_${timestamp()}.json`,JSON.stringify(backup,null,2),'application/json');$('backupStatus').textContent=`Backup exported: ${data.map((r,i)=>`${r.length} ${tables[i]}`).join(' + ')}.`;}catch(e){showError('backupStatus',e)}
}


const CRG_REFERENCE_FIELDS = ['HeadID','OEM','Model','Variant','ReleaseYear','ClubType','ModelCategory','ReferenceTier','VisibleByDefaultFlag','IdentificationConfidence'];

function sortCrgHeads(rows){
  return [...rows].sort((a,b)=>
    String(a.OEM||'').localeCompare(String(b.OEM||''),undefined,{numeric:true}) ||
    Number(a.ReleaseYear||0)-Number(b.ReleaseYear||0) ||
    String(a.Model||'').localeCompare(String(b.Model||''),undefined,{numeric:true}) ||
    String(a.Variant||'').localeCompare(String(b.Variant||''),undefined,{numeric:true}) ||
    String(a.ClubType||'').localeCompare(String(b.ClubType||''),undefined,{numeric:true}) ||
    String(a.HeadID||'').localeCompare(String(b.HeadID||''),undefined,{numeric:true})
  );
}
function sortCrgSpecs(rows){
  const num=v=>{const n=Number(v);return Number.isFinite(n)?n:999999;};
  return [...rows].sort((a,b)=>
    String(a.HeadID||'').localeCompare(String(b.HeadID||''),undefined,{numeric:true}) ||
    num(a.ClubSort)-num(b.ClubSort) ||
    num(a.GrindSort)-num(b.GrindSort) ||
    String(a.Club||'').localeCompare(String(b.Club||''),undefined,{numeric:true}) ||
    String(a.SpecID||'').localeCompare(String(b.SpecID||''),undefined,{numeric:true})
  );
}
function crgReferenceObject(heads){
  const out={};
  for(const h of sortCrgHeads(heads)){
    out[h.HeadID]=Object.fromEntries(CRG_REFERENCE_FIELDS.map(f=>[f,h[f]??null]));
  }
  return out;
}
function projectStringFields(row,fields){ return Object.fromEntries(fields.map(f=>[f,String(row?.[f]??'')])); }
function jsonText(value){ return JSON.stringify(value,null,2)+'\n'; }
function downloadBlob(name,blob){
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
}
function crc32(bytes){
  if(!crc32.table){
    crc32.table=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);return c>>>0;});
  }
  let c=0xFFFFFFFF; for(const b of bytes)c=crc32.table[(c^b)&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0;
}
function dosDateTime(date=new Date()){
  const year=Math.max(1980,date.getFullYear());
  return {time:(date.getHours()<<11)|(date.getMinutes()<<5)|(date.getSeconds()>>1),date:((year-1980)<<9)|((date.getMonth()+1)<<5)|date.getDate()};
}
function buildZipBlob(files){
  const enc=new TextEncoder(), parts=[], central=[]; let offset=0;
  const dt=dosDateTime();
  const u16=(view,o,v)=>view.setUint16(o,v,true), u32=(view,o,v)=>view.setUint32(o,v>>>0,true);
  for(const [name,text] of Object.entries(files)){
    const n=enc.encode(name), data=enc.encode(text), crc=crc32(data);
    const local=new Uint8Array(30+n.length), lv=new DataView(local.buffer);
    u32(lv,0,0x04034b50);u16(lv,4,20);u16(lv,6,0x0800);u16(lv,8,0);u16(lv,10,dt.time);u16(lv,12,dt.date);u32(lv,14,crc);u32(lv,18,data.length);u32(lv,22,data.length);u16(lv,26,n.length);u16(lv,28,0);local.set(n,30);
    parts.push(local,data);
    const cd=new Uint8Array(46+n.length), cv=new DataView(cd.buffer);
    u32(cv,0,0x02014b50);u16(cv,4,20);u16(cv,6,20);u16(cv,8,0x0800);u16(cv,10,0);u16(cv,12,dt.time);u16(cv,14,dt.date);u32(cv,16,crc);u32(cv,20,data.length);u32(cv,24,data.length);u16(cv,28,n.length);u16(cv,30,0);u16(cv,32,0);u16(cv,34,0);u16(cv,36,0);u32(cv,38,0);u32(cv,42,offset);cd.set(n,46);
    central.push(cd); offset+=local.length+data.length;
  }
  const centralSize=central.reduce((n,p)=>n+p.length,0), centralOffset=offset;
  const end=new Uint8Array(22), ev=new DataView(end.buffer);
  u32(ev,0,0x06054b50);u16(ev,4,0);u16(ev,6,0);u16(ev,8,central.length);u16(ev,10,central.length);u32(ev,12,centralSize);u32(ev,16,centralOffset);u16(ev,20,0);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
async function publishCrgSnapshot(){
  if(!session) return;
  $('publishCrgBtn').disabled=true;
  $('backupStatus').textContent='Building CRG snapshot from live database…';
  try{
    const [rawHeads,rawSpecs]=await Promise.all([fetchAll('HeadDB'),fetchAll('ClubSpecsDB')]);
    // CRG snapshots intentionally preserve the existing CSV-derived contract: schema fields only, all values serialized as strings.
    const allHeads=rawHeads.map(r=>projectStringFields(r,HEAD_FIELDS));
    const allSpecs=rawSpecs.map(r=>projectStringFields(r,SPEC_FIELDS));
    const headById=new Map(allHeads.map(h=>[h.HeadID,h]));
    const orphanSpecs=allSpecs.filter(s=>!headById.has(s.HeadID));
    if(orphanSpecs.length) throw new Error(`Snapshot stopped: ${orphanSpecs.length} ClubSpecs rows have no matching HeadDB parent.`);

    // Existing CRG contract: heads.json contains every head represented in ClubSpecsDB.
    // Reference-only heads remain available in head_reference.json but do not enter CRG selectors.
    const operationalIds=new Set(allSpecs.map(s=>s.HeadID));
    const heads=sortCrgHeads(allHeads.filter(h=>operationalIds.has(h.HeadID)));
    const specs=sortCrgSpecs(allSpecs);
    const headReference=crgReferenceObject(allHeads);
    const referenceOnlyCount=allHeads.length-heads.length;
    const now=new Date();
    const version={
      version:'Phase 2C DB Snapshot',
      headRows:heads.length,
      referenceHeadRows:referenceOnlyCount,
      clubSpecRows:specs.length,
      sourceWorkbook:'Supabase FIS Data Manager',
      generatedAt:now.toISOString().slice(0,10),
      generatedAtUtc:now.toISOString(),
      phase:'2C Database Snapshot',
      totalHeadRows:allHeads.length
    };

    const readme=[
      'FIS CRG Snapshot',
      `Generated: ${now.toISOString()}`,
      '',
      'Replace these four files in pwa-crg/data/:',
      '  heads.json',
      '  club_specs.json',
      '  head_reference.json',
      '  data_version.json',
      '',
      `Operational heads: ${heads.length}`,
      `Reference-only heads: ${referenceOnlyCount}`,
      `Total HeadDB rows: ${allHeads.length}`,
      `ClubSpecs rows: ${specs.length}`,
      '',
      'Publishing rule: heads.json contains HeadDB records that have at least one ClubSpecsDB row.',
      'head_reference.json contains every HeadDB record in compact reference form.',
      'No CRG application code changes are required.'
    ].join('\r\n');
    const blob=buildZipBlob({
      'heads.json':jsonText(heads),
      'club_specs.json':jsonText(specs),
      'head_reference.json':jsonText(headReference),
      'data_version.json':jsonText(version),
      'README_PUBLISH.txt':readme
    });
    downloadBlob(`FIS_CRG_Snapshot_${timestamp()}.zip`,blob);
    $('backupStatus').textContent=`CRG snapshot ready: ${heads.length} operational heads + ${referenceOnlyCount} reference-only heads (${allHeads.length} total) + ${specs.length} specs.`;
  }catch(e){showError('backupStatus',e)}
  finally{$('publishCrgBtn').disabled=!session;}
}

function shaftJsonScalar(v){
  if(v==null) return '';
  return String(v);
}
function shaftSortUnique(values,{numeric=false}={}){
  const out=[...new Set(values.filter(v=>v!==''&&v!=null).map(v=>String(v).trim()).filter(Boolean))];
  return out.sort((a,b)=>numeric?(Number(a)-Number(b)):a.localeCompare(b,undefined,{numeric:true}));
}
function currentShaftRecord(r){
  return String(r.CurrentFlag??'').trim()==='1' &&
    !['INACTIVE','DISCONTINUED','LEGACY'].includes(String(r.RecordStatus||'').trim().toUpperCase());
}
function shaftAvailability(r){
  // AvailabilityText is the established PWA display contract when populated.
  const direct=String(r.AvailabilityText||'').trim();
  if(direct) return direct;
  const labels=[];
  const truthy=v=>['1','Y','YES','TRUE','CURRENT','AVAILABLE'].includes(String(v??'').trim().toUpperCase());
  if(truthy(r.GolfWorks)||truthy(r.GolfWorks_Web)) labels.push('GolfWorks current catalog');
  if(truthy(r.PGATSS)||truthy(r.PGA_TS_Web)||truthy(r.PGA_TS_Custom)||truthy(r.PGA_TS_FitGo)||truthy(r.PGA_TS_ServiceDeskOrderable)) labels.push('PGATSS');
  if(truthy(r.OEM_Direct)) labels.push('Mfr');
  if(truthy(r.VendorSpecialOrder)) labels.push('Special Order');
  if(!labels.length && !currentShaftRecord(r)) labels.push('Secondary market / Archive');
  return labels.join(' / ');
}
function shaftFamilyDetails(shafts){
  const groups=new Map();
  for(const r of shafts){
    const id=String(r.FamilyID||'').trim();
    if(!id) continue;
    if(!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(r);
  }
  const out={};
  for(const id of [...groups.keys()].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))){
    const rows=groups.get(id);
    const torqueVals=[];
    for(const r of rows){
      for(const v of [r.Torque,r.TorqueMin,r.TorqueMax]){
        const n=Number(v);
        if(v!==''&&v!=null&&Number.isFinite(n)) torqueVals.push(n);
      }
    }
    const availability=shaftSortUnique(rows.map(shaftAvailability));
    out[id]={
      weights:shaftSortUnique(rows.map(r=>shaftJsonScalar(r.Weight_g)),{numeric:true}),
      weightClasses:shaftSortUnique(rows.map(r=>shaftJsonScalar(r.WeightClass))),
      flexes:shaftSortUnique(rows.map(r=>shaftJsonScalar(r.Flex))),
      torqueMin:torqueVals.length?Math.min(...torqueVals):'',
      torqueMax:torqueVals.length?Math.max(...torqueVals):'',
      launch:shaftSortUnique(rows.map(r=>shaftJsonScalar(r.Launch))),
      spin:shaftSortUnique(rows.map(r=>shaftJsonScalar(r.Spin))),
      tipSizes:shaftSortUnique(rows.map(r=>shaftJsonScalar(r.TipSize)),{numeric:true}),
      availability,
      currentRecordCount:rows.filter(currentShaftRecord).length,
      recordCount:rows.length
    };
  }
  return out;
}
function shaftFamiliesObject(rows){
  const out={};
  for(const r of [...rows].sort((a,b)=>String(a.ShaftFamilyID||'').localeCompare(String(b.ShaftFamilyID||''),undefined,{numeric:true}))){
    const id=String(r.ShaftFamilyID||'').trim();
    if(id) out[id]=projectStringFields(r,FAMILY_FIELDS);
  }
  return out;
}
function sortShaftXref(rows){
  return [...rows].sort((a,b)=>
    String(a.HeadID||'').localeCompare(String(b.HeadID||''),undefined,{numeric:true}) ||
    Number(a.DisplayOrder||999999)-Number(b.DisplayOrder||999999) ||
    String(a.ShaftFamilyID||'').localeCompare(String(b.ShaftFamilyID||''),undefined,{numeric:true}) ||
    String(a.XRefID||'').localeCompare(String(b.XRefID||''),undefined,{numeric:true})
  );
}
async function publishShaftSnapshot(){
  if(!session) return;
  $('publishShaftBtn').disabled=true;
  $('backupStatus').textContent='Building shaft PWA snapshot from live database…';
  try{
    const [rawShafts,rawFamilies,rawXref,rawHeads]=await Promise.all([
      fetchAll('ShaftDB'),fetchAll('ShaftFamilyDB'),fetchAll('OEM_Shaft_XRef'),fetchAll('HeadDB')
    ]);
    const familyIds=new Set(rawFamilies.map(r=>String(r.ShaftFamilyID||'').trim()));
    const headIds=new Set(rawHeads.map(r=>String(r.HeadID||'').trim()));
    const shaftOrphans=rawShafts.filter(r=>String(r.FamilyID||'').trim()&&!familyIds.has(String(r.FamilyID||'').trim()));
    const xrefFamilyOrphans=rawXref.filter(r=>!familyIds.has(String(r.ShaftFamilyID||'').trim()));
    const xrefHeadOrphans=rawXref.filter(r=>!headIds.has(String(r.HeadID||'').trim()));
    if(shaftOrphans.length||xrefFamilyOrphans.length||xrefHeadOrphans.length){
      throw new Error(`Publish stopped: ${shaftOrphans.length} Shaft→Family orphan(s), ${xrefFamilyOrphans.length} XRef→Family orphan(s), ${xrefHeadOrphans.length} XRef→Head orphan(s). Run Data Quality first.`);
    }

    const families=shaftFamiliesObject(rawFamilies);
    const details=shaftFamilyDetails(rawShafts);
    const xref=sortShaftXref(rawXref).map(r=>projectStringFields(r,XREF_FIELDS));
    const now=new Date();
    const referenceOnly=rawFamilies.filter(r=>String(r.ReferenceOnlyFlag??'')==='1').length;
    const readme=[
      'FIS Shaft PWA Snapshot',
      `Generated: ${now.toISOString()}`,
      '',
      'Replace these three files in pwa-crg/data/:',
      '  shaft_families.json',
      '  shaft_family_details.json',
      '  oem_shaft_xref.json',
      '',
      `Shaft families: ${rawFamilies.length}`,
      `Detailed shaft families: ${Object.keys(details).length}`,
      `Reference-only families: ${referenceOnly}`,
      `ShaftDB rows summarized: ${rawShafts.length}`,
      `OEM shaft XRef rows: ${xref.length}`,
      '',
      'The JSON structures match the existing OEM Shaft Reference PWA contract.',
      'Publishing is stopped automatically if a Shaft/XRef relational orphan is detected.',
      'No CRG application code changes are required.'
    ].join('\r\n');

    const blob=buildZipBlob({
      'shaft_families.json':jsonText(families),
      'shaft_family_details.json':jsonText(details),
      'oem_shaft_xref.json':jsonText(xref),
      'README_PUBLISH_SHAFTS.txt':readme
    });
    downloadBlob(`FIS_Shaft_PWA_Snapshot_${timestamp()}.zip`,blob);
    $('backupStatus').textContent=`Shaft snapshot ready: ${rawFamilies.length} families + ${Object.keys(details).length} detailed families + ${xref.length} OEM XRefs from ${rawShafts.length} ShaftDB rows.`;
  }catch(e){showError('backupStatus',e)}
  finally{$('publishShaftBtn').disabled=!session;}
}

function srtJsonValue(field,v){
  if(v==null) return '';
  // Match the existing SRT contract: numeric database fields remain JSON numbers
  // when populated; text remains text; blanks stay "".
  if(NUMERIC.has(field)){
    if(v==='') return '';
    const n=Number(v);
    return Number.isFinite(n)?n:'';
  }
  return String(v);
}
function projectSrtFields(row,fields){
  const o={};
  for(const f of fields) o[f]=srtJsonValue(f,row?.[f]);
  return o;
}
function sortSrtShafts(rows){
  return [...rows].sort((a,b)=>
    String(a.OEM||'').localeCompare(String(b.OEM||''),undefined,{numeric:true}) ||
    String(a.Series||'').localeCompare(String(b.Series||''),undefined,{numeric:true}) ||
    String(a.Model||'').localeCompare(String(b.Model||''),undefined,{numeric:true}) ||
    Number(a.Weight_g||0)-Number(b.Weight_g||0) ||
    String(a.Flex||'').localeCompare(String(b.Flex||''),undefined,{numeric:true}) ||
    Number(a.TipSize||0)-Number(b.TipSize||0) ||
    String(a.ShaftID||'').localeCompare(String(b.ShaftID||''),undefined,{numeric:true})
  );
}
function sortSrtHeads(rows){
  return [...rows].sort((a,b)=>
    String(a.OEM||'').localeCompare(String(b.OEM||''),undefined,{numeric:true}) ||
    String(a.Model||'').localeCompare(String(b.Model||''),undefined,{numeric:true}) ||
    String(a.Variant||'').localeCompare(String(b.Variant||''),undefined,{numeric:true}) ||
    Number(a.ReleaseYear||0)-Number(b.ReleaseYear||0) ||
    String(a.ClubType||'').localeCompare(String(b.ClubType||''),undefined,{numeric:true}) ||
    String(a.HeadID||'').localeCompare(String(b.HeadID||''),undefined,{numeric:true})
  );
}
async function publishSrtSnapshot(){
  if(!session) return;
  $('publishSrtBtn').disabled=true;
  $('backupStatus').textContent='Building SRT snapshot from live database…';
  try{
    const [rawShafts,rawHeads,rawSpecs,rawFamilies]=await Promise.all([
      fetchAll('ShaftDB'),fetchAll('HeadDB'),fetchAll('ClubSpecsDB'),fetchAll('ShaftFamilyDB')
    ]);

    const familyIds=new Set(rawFamilies.map(r=>String(r.ShaftFamilyID||'').trim()));
    const shaftOrphans=rawShafts.filter(r=>String(r.FamilyID||'').trim()&&!familyIds.has(String(r.FamilyID||'').trim()));
    if(shaftOrphans.length) throw new Error(`SRT publish stopped: ${shaftOrphans.length} ShaftDB row(s) reference a missing ShaftFamilyDB parent.`);

    const allHeadIds=new Set(rawHeads.map(r=>String(r.HeadID||'').trim()));
    const orphanSpecs=rawSpecs.filter(r=>!allHeadIds.has(String(r.HeadID||'').trim()));
    if(orphanSpecs.length) throw new Error(`SRT publish stopped: ${orphanSpecs.length} ClubSpecsDB row(s) reference a missing HeadDB parent.`);

    // Keep SRT head selectors aligned to the CRG operational-head rule:
    // publish HeadDB records represented by at least one ClubSpecsDB row.
    const operationalIds=new Set(rawSpecs.map(r=>String(r.HeadID||'').trim()));
    const shafts=sortSrtShafts(rawShafts.map(r=>projectSrtFields(r,SHAFT_FIELDS)));
    const heads=sortSrtHeads(rawHeads.filter(r=>operationalIds.has(String(r.HeadID||'').trim())).map(r=>projectSrtFields(r,HEAD_FIELDS)));

    const defaults={
      shaftType:'Iron',
      headClubType:'Iron',
      weightIntent:'Same',
      flexIntent:'Same',
      torqueIntent:'Same',
      launchIntent:'Same',
      spinIntent:'Same'
    };

    const payload={shafts,heads,dashboardDefaults:defaults};
    const now=new Date();
    const version={
      version:'Phase 2C DB Snapshot',
      sourceWorkbook:'Supabase FIS Data Manager',
      sourceHeadWorkbook:'Supabase FIS Data Manager',
      shaftRows:shafts.length,
      headRows:heads.length,
      generatedAt:now.toISOString().slice(0,10),
      generatedAtUtc:now.toISOString(),
      phase:'2C SRT Database Snapshot'
    };

    const dataJs=`window.FIS_DATA = ${JSON.stringify(payload,null,2)};\n`;
    const readme=[
      'FIS SRT Snapshot',
      `Generated: ${now.toISOString()}`,
      '',
      'IMPORTANT: The deployed SRT currently loads data.js at runtime.',
      'Replacing shaft_data.json by itself will NOT update the SRT.',
      '',
      'Deploy these files:',
      '  data.js                         -> SRT repository root',
      '  data/shaft_data.json            -> SRT data folder',
      '  data/head_data.json             -> SRT data folder',
      '  data/data_version.json          -> SRT data folder',
      '',
      `Shaft rows: ${shafts.length}`,
      `Operational head rows: ${heads.length}`,
      '',
      'The JSON files mirror the embedded arrays in data.js.',
      'The root-level duplicate shaft_data.json/head_data.json/data_version.json files in the old SRT repository are not used by index.html and can be removed to avoid confusion.',
      'No SRT scoring code change is required.'
    ].join('\r\n');

    // Preserve deployment paths inside the ZIP so it is obvious where each file belongs.
    const blob=buildZipBlob({
      'data.js':dataJs,
      'data/shaft_data.json':JSON.stringify(shafts,null,2)+'\n',
      'data/head_data.json':JSON.stringify(heads,null,2)+'\n',
      'data/data_version.json':JSON.stringify(version,null,2)+'\n',
      'README_PUBLISH_SRT.txt':readme
    });
    downloadBlob(`FIS_SRT_Snapshot_${timestamp()}.zip`,blob);
    $('backupStatus').textContent=`SRT snapshot ready: ${shafts.length} shaft rows + ${heads.length} operational heads. Runtime data.js included.`;
  }catch(e){showError('backupStatus',e)}
  finally{$('publishSrtBtn').disabled=!session;}
}

function showError(id,e){$(id).textContent=`Error: ${e.message||e}`;}

function wire(){
  CLUB_TYPES.forEach(x=>$('headClubType').append(new Option(x,x)));
  SHAFT_CLUB_TYPES.forEach(x=>$('shaftClubType').append(new Option(x,x)));
  SHAFT_MATERIALS.forEach(x=>$('shaftMaterial').append(new Option(x,x))); SHAFT_MATERIALS.forEach(x=>$('familyMaterial').append(new Option(x,x)));
  document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab,.tab-panel').forEach(x=>x.classList.remove('active'));btn.classList.add('active');$(btn.dataset.tab).classList.add('active')}));
  $('signInBtn').onclick=signIn;$('signOutBtn').onclick=signOut;
  $('headSearchBtn').onclick=()=>{pages.HeadDB=0;loadHeads()}; $('headSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){$('headSearchBtn').click()}});
  $('specSearchBtn').onclick=()=>{pages.ClubSpecsDB=0;loadSpecs()}; $('specSearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('specSearchBtn').click()});
  $('shaftSearchBtn').onclick=()=>{pages.ShaftDB=0;loadShafts()}; $('shaftSearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('shaftSearchBtn').click()});
  $('runQualityBtn').onclick=runQualityAudit;
  document.querySelectorAll('#cutroomSubtabs [data-cutroom-view]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('#cutroomSubtabs button,.cutroom-view').forEach(x=>x.classList.remove('active'));btn.classList.add('active');$('cutroom-'+btn.dataset.cutroomView).classList.add('active')}));
  $('cutroomItemSearchBtn').onclick=renderCutroomItems;$('cutroomItemSearch').addEventListener('keydown',e=>{if(e.key==='Enter')renderCutroomItems()});$('cutroomItemGroup').onchange=renderCutroomItems;$('cutroomItemActive').onchange=renderCutroomItems;
  $('cutroomVendorItemSearchBtn').onclick=renderCutroomVendorItems;$('cutroomVendorItemSearch').addEventListener('keydown',e=>{if(e.key==='Enter')renderCutroomVendorItems()});$('cutroomVendorFilter').onchange=renderCutroomVendorItems;
  $('cutroomPriceSearchBtn').onclick=renderCutroomPrices;$('cutroomPriceSearch').addEventListener('keydown',e=>{if(e.key==='Enter')renderCutroomPrices()});
  $('newCutroomItemBtn').onclick=()=>newCutroomRecord('cutroom_supply_items');$('newCutroomVendorItemBtn').onclick=()=>newCutroomRecord('cutroom_vendor_items');$('newCutroomVendorBtn').onclick=()=>newCutroomRecord('cutroom_vendors');$('newCutroomGroupBtn').onclick=()=>newCutroomRecord('cutroom_presentation_groups');
  $('familySearchBtn').onclick=()=>{pages.ShaftFamilyDB=0;loadFamilies()};$('familySearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('familySearchBtn').click()});$('xrefSearchBtn').onclick=()=>{pages.OEM_Shaft_XRef=0;loadXrefs()};$('xrefSearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('xrefSearchBtn').click()});
  $('newHeadBtn').onclick=()=>openEditor('HeadDB',{},true); $('newSpecBtn').onclick=()=>openEditor('ClubSpecsDB',{},true); $('newShaftBtn').onclick=()=>openEditor('ShaftDB',{},true); $('newFamilyBtn').onclick=()=>openEditor('ShaftFamilyDB',{},true); $('newXrefBtn').onclick=()=>openEditor('OEM_Shaft_XRef',{},true); $('saveRecordBtn').onclick=saveRecord;
  $('headPrev').onclick=()=>{pages.HeadDB=Math.max(0,pages.HeadDB-1);loadHeads()};$('headNext').onclick=()=>{pages.HeadDB++;loadHeads()};
  $('specPrev').onclick=()=>{pages.ClubSpecsDB=Math.max(0,pages.ClubSpecsDB-1);loadSpecs()};$('specNext').onclick=()=>{pages.ClubSpecsDB++;loadSpecs()};
  $('shaftPrev').onclick=()=>{pages.ShaftDB=Math.max(0,pages.ShaftDB-1);loadShafts()};$('shaftNext').onclick=()=>{pages.ShaftDB++;loadShafts()};$('familyPrev').onclick=()=>{pages.ShaftFamilyDB=Math.max(0,pages.ShaftFamilyDB-1);loadFamilies()};$('familyNext').onclick=()=>{pages.ShaftFamilyDB++;loadFamilies()};$('xrefPrev').onclick=()=>{pages.OEM_Shaft_XRef=Math.max(0,pages.OEM_Shaft_XRef-1);loadXrefs()};$('xrefNext').onclick=()=>{pages.OEM_Shaft_XRef++;loadXrefs()};
  $('validateImportBtn').onclick=validateImport;$('commitImportBtn').onclick=commitImport;
  $('exportHeadsBtn').onclick=()=>exportCSV('HeadDB');$('exportSpecsBtn').onclick=()=>exportCSV('ClubSpecsDB');$('exportShaftsBtn').onclick=()=>exportCSV('ShaftDB');$('exportFamiliesBtn').onclick=()=>exportCSV('ShaftFamilyDB');$('exportXrefBtn').onclick=()=>exportCSV('OEM_Shaft_XRef');$('fullBackupBtn').onclick=fullBackup;$('publishCrgBtn').onclick=publishCrgSnapshot;$('publishShaftBtn').onclick=publishShaftSnapshot;$('publishSrtBtn').onclick=publishSrtSnapshot;
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js').catch(console.warn);
}
wire();initializeClient();
