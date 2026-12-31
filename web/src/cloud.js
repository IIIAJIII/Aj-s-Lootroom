// Lets the site run outside Claude: gives app.js the same small database API it already uses, backed by Firebase (Firestore and email login).
// Prices are plain files that the update workflow refreshes, so visitors read them without touching the database.
// Writing is refused by firestore.rules for everyone but the owner; hiding the buttons here is only for looks.
import {initializeApp} from 'firebase/app';
import {getFirestore,connectFirestoreEmulator,doc,collection,onSnapshot,setDoc,deleteDoc,getDoc,writeBatch} from 'firebase/firestore';
import {getAuth,connectAuthEmulator,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
const C=window.LOOTROOM||{},on=!!C.firebase?.projectId;let db,auth,ready=Promise.resolve(null);
if(on){const a=initializeApp(C.firebase);db=getFirestore(a);auth=getAuth(a);
 if(C.emulator){connectFirestoreEmulator(db,'127.0.0.1',8180);connectAuthEmulator(auth,'http://127.0.0.1:9199',{disableWarnings:true})}
 ready=new Promise(r=>{const stop=onAuthStateChanged(auth,u=>{stop();r(u)})})}
const mine=u=>!!u&&u.uid===C.owner;
const file=id=>({onSnapshot(ok){fetch(`data/live/${id}.json`,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>ok({exists:!!d,data:()=>d||undefined,metadata:{fromCache:false}}))}});
const snap=n=>({id:n.id,exists:n.exists(),data:()=>n.data(),metadata:n.metadata}),live={includeMetadataChanges:true};
// update() must merge deep, as in Claude’s database: Firestore’s own updateDoc replaces a whole map, so one tick would wipe all others
const api={doc:p=>{if(p.startsWith('prices/'))return file(p.slice(7));const r=doc(db,p);return{onSnapshot:(ok,no)=>onSnapshot(r,live,n=>ok(snap(n)),no),get:async()=>snap(await getDoc(r)),set:(v,o)=>setDoc(r,v,o||{}),update:v=>setDoc(r,v,{merge:true}),delete:()=>deleteDoc(r)}},
 collection:p=>({onSnapshot:(ok,no)=>onSnapshot(collection(db,p),live,s=>ok({docs:s.docs.map(snap),metadata:s.metadata}),no)})};
// trade card photos: small enough to live in the database, so no paid file storage is needed
const got={};
const photo=id=>{if(got[id]===undefined&&on){got[id]='';getDoc(doc(db,'photos',id)).then(s=>{got[id]=s.data()?.d||'';if(got[id])dispatchEvent(new Event('lootphoto'))}).catch(()=>{delete got[id]})}return got[id]||''};
const assets={async upload(b){const d=await new Promise((r,x)=>{const f=new FileReader;f.onload=()=>r(f.result);f.onerror=x;f.readAsDataURL(b)});if(d.length>950000)throw Error('too big');const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await setDoc(doc(db,'photos',id),{d});got[id]=d;return{id}},delete:id=>deleteDoc(doc(db,'photos',id))};
if(on)window.claude={use:async w=>w==='db'?api:w==='user'?{isOwner:async()=>mine(await ready)}:w==='assets'?assets:null};
window.Cloud={on,photo,user:()=>ready,mine,
 login:async(e,p)=>{const u=(await signInWithEmailAndPassword(auth,e,p)).user;if(!mine(u)){await signOut(auth);throw Error('not the owner')}},logout:()=>signOut(auth),
 // brings my lists over from the Claude site on my first login; the marker stops deleted cards from coming back later
 move:async()=>{const m=doc(db,'owned','_moved');if((await getDoc(m)).exists())return null;const r=await fetch('data/start.json',{cache:'no-store'});if(!r.ok)return null;const o=await window.Cloud.restore(await r.json());await setDoc(m,{at:Date.now()});return o},
 // one-time move from the Claude site. Never touches a document that already exists.
 restore:async docs=>{let n=0,skip=0,b=writeBatch(db),k=0;for(const[p,v]of Object.entries(docs)){if(!/^(owned|singles|trade|plays|photos)\/[^/]+$/.test(p))continue;if((await getDoc(doc(db,p))).exists()){skip++;continue}b.set(doc(db,p),v);n++;if(++k===20){await b.commit();b=writeBatch(db);k=0}}if(k)await b.commit();return{n,skip}}};
