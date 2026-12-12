import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
let firebaseConfig = null;
try { ({ firebaseConfig } = await import("./firebase-config.js")); } catch { /* Local/private config is not present yet. */ }

const loginPanel=document.querySelector("#login-panel");
const dashboard=document.querySelector("#dashboard");
const loginForm=document.querySelector("#login-form");
const loginMessage=document.querySelector("#login-message");
const dashboardMessage=document.querySelector("#dashboard-message");
const configReady=Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId && firebaseConfig.apiKey!=="YOUR_FIREBASE_API_KEY");
let auth,db;
if(configReady){
  try{
    const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
    onAuthStateChanged(auth,async user=>{
      if(!user){loginPanel.hidden=false;dashboard.hidden=true;return;}
      const token=await user.getIdTokenResult(true);
      if(token.claims.admin!==true){await signOut(auth);loginMessage.textContent="관리자 권한이 확인되지 않았습니다.";return;}
      loginPanel.hidden=true;dashboard.hidden=false;
      document.querySelector("#admin-email").textContent=user.email||"관리자";
      document.querySelector("#connection-status").textContent="Firebase 연결됨";
      await loadOverview();
    });
  }catch(error){loginMessage.textContent="Firebase 초기화 오류: "+error.message;}
}else{loginMessage.textContent="Firebase 설정이 필요합니다. docs/admin-setup.md를 참고해 firebase-config.js를 설정해 주세요.";}
loginForm?.addEventListener("submit",async event=>{
  event.preventDefault();if(!auth){loginMessage.textContent="Firebase 설정이 완료되지 않았습니다.";return;}
  loginMessage.textContent="로그인 확인 중…";
  try{await signInWithEmailAndPassword(auth,document.querySelector("#email").value,document.querySelector("#password").value);}
  catch(error){loginMessage.textContent="로그인에 실패했습니다. 계정 정보를 확인해 주세요.";}
});
document.querySelector("#logout-button")?.addEventListener("click",()=>auth&&signOut(auth));
async function loadOverview(){
  const collections=["products","banners","archive","inquiries"];
  for(const name of collections){
    try{const snap=await getDocs(collection(db,name));document.querySelector("#"+(name==="archive"?"archive":name)+"-count").textContent=snap.size;}
    catch{document.querySelector("#"+(name==="archive"?"archive":name)+"-count").textContent="—";}
  }
  await loadList("products","products-list","제품 데이터가 없습니다.");
  await loadList("inquiries","inquiries-list","접수된 문의가 없습니다.","createdAt");
}
async function loadList(name,target,empty,sortField){
  const el=document.getElementById(target);
  try{
    const ref=collection(db,name);const snap=await getDocs(sortField?query(ref,orderBy(sortField,"desc"),limit(8)):query(ref,limit(8)));
    if(snap.empty){el.textContent=empty;return;}
    const list=document.createElement("ul");
    snap.forEach(doc=>{const li=document.createElement("li");const data=doc.data();li.textContent=data.name||data.subject||doc.id;list.append(li);});
    el.replaceChildren(list);
  }catch{el.textContent="데이터를 불러오지 못했습니다. Firestore 규칙과 컬렉션 구성을 확인해 주세요.";}
}