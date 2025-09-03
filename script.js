// script.js — Starter code to work with Firebase Auth + Firestore.
// IMPORTANT: Replace the firebaseConfig object below with your project's config.
// Then enable Email/Password Auth and Firestore in your Firebase Console.

const firebaseConfig = {
  apiKey: "REPLACE_ME",
  authDomain: "REPLACE_ME",
  projectId: "REPLACE_ME",
  storageBucket: "REPLACE_ME",
  messagingSenderId: "REPLACE_ME",
  appId: "REPLACE_ME"
};

// Minimal lazy-load of Firebase SDK to keep this repo static-friendly.
async function loadFirebase(){
  if(window.firebaseLoaded) return;
  // load Firebase apps & services from CDN
  const base = "https://www.gstatic.com/firebasejs/9.22.0";
  await import(base + "/firebase-app.js");
  await import(base + "/firebase-auth.js");
  await import(base + "/firebase-firestore.js");
  window.firebaseLoaded = true;
}

async function initFirebase(){
  await loadFirebase();
  const { initializeApp } = window.firebase;
  const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } = window.firebase.auth;
  const { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } = window.firebase.firestore;

  // initialize
  if(!window._fbApp){
    window._fbApp = initializeApp(firebaseConfig);
    window._auth = getAuth(window._fbApp);
    window._db = getFirestore(window._fbApp);
  }

  // auth UI
  const emailEl = document.getElementById('email');
  const passEl = document.getElementById('password');
  const signupBtn = document.getElementById('signup');
  const signinBtn = document.getElementById('signin');
  const signoutBtn = document.getElementById('signout');
  const status = document.getElementById('authStatus');
  const adminPanel = document.getElementById('adminPanel');

  if(signupBtn){
    signupBtn.onclick = async ()=> {
      try{
        const res = await createUserWithEmailAndPassword(window._auth, emailEl.value, passEl.value);
        status.textContent = "Registered: " + res.user.email;
      }catch(e){ status.textContent = e.message; }
    };
  }
  if(signinBtn){
    signinBtn.onclick = async ()=> {
      try{
        const res = await signInWithEmailAndPassword(window._auth, emailEl.value, passEl.value);
        status.textContent = "Signed in: " + res.user.email;
      }catch(e){ status.textContent = e.message; }
    };
  }
  if(signoutBtn){
    signoutBtn.onclick = async ()=> {
      await signOut(window._auth);
    };
  }

  onAuthStateChanged(window._auth, async (user)=>{
    if(user){
      status.textContent = "Logged in: " + user.email;
      if(signoutBtn) signoutBtn.style.display = '';
      if(signinBtn) signinBtn.style.display = 'none';
      if(signupBtn) signupBtn.style.display = 'none';
      if(adminPanel) adminPanel.style.display = '';
      loadAdminProducts(); // show products for admin
    } else {
      status.textContent = "Not signed in";
      if(signoutBtn) signoutBtn.style.display = 'none';
      if(signinBtn) signinBtn.style.display = '';
      if(signupBtn) signupBtn.style.display = '';
      if(adminPanel) adminPanel.style.display = 'none';
    }
  });

  // admin add product
  const addBtn = document.getElementById('addProduct');
  if(addBtn){
    addBtn.onclick = async ()=>{
      const name = document.getElementById('p_name').value || 'Unnamed';
      const price = parseFloat(document.getElementById('p_price').value) || 0;
      const image = document.getElementById('p_image').value || 'placeholder.jpg';
      try{
        await addDoc(collection(window._db, 'products'), { name, price, image, created: new Date() });
        alert('Product added — refresh the shop to see it.');
        loadAdminProducts();
      }catch(e){
        alert('Error: ' + e.message);
      }
    };
  }

  // load admin products list
  async function loadAdminProducts(){
    const container = document.getElementById('adminProducts');
    if(!container) return;
    container.innerHTML = '<p class="muted">Loading…</p>';
    try{
      const snap = await getDocs(collection(window._db,'products'));
      container.innerHTML = '';
      for(const d of snap.docs){
        const item = d.data();
        const el = document.createElement('div');
        el.className = 'card';
        el.innerHTML = `<strong>${item.name}</strong><div>₹ ${item.price}</div><div>${item.image}</div><div><button data-id="${d.id}" class="del">Delete</button></div>`;
        container.appendChild(el);
      }
      // attach delete handlers
      container.querySelectorAll('.del').forEach(btn=>{
        btn.onclick = async (e)=>{
          const id = e.target.dataset.id;
          if(!confirm('Delete product?')) return;
          await deleteDoc(doc(window._db, 'products', id));
          loadAdminProducts();
        };
      });
    }catch(e){
      container.innerHTML = '<p class="muted">Could not load products: ' + e.message + '</p>';
    }
  }

  // public shop: render products on shop page
  async function renderShopProducts(){
    const container = document.getElementById('products');
    if(!container) return;
    container.innerHTML = '<p class="muted">Loading products…</p>';
    try{
      const snap = await getDocs(collection(window._db,'products'));
      container.innerHTML = '';
      for(const d of snap.docs){
        const p = d.data();
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `<img src="images/${p.image}" alt="${p.name}" style="width:100%;height:140px;object-fit:cover"/><h4>${p.name}</h4><div>₹ ${p.price}</div>`;
        container.appendChild(card);
      }
      if(snap.empty) container.innerHTML = '<p class="muted">No products yet. Add some from Admin.</p>';
    }catch(e){
      container.innerHTML = '<p class="muted">Could not load products: ' + e.message + '</p>';
    }
  }

  // init both views
  loadAdminProducts().catch(()=>{});
  renderShopProducts().catch(()=>{});
}

// try to init firebase on load but don't block the page if user doesn't want firebase
window.addEventListener('DOMContentLoaded', ()=>{
  // attempt to init; keeps site functional even without Firebase setup
  initFirebase().catch((e)=>{
    console.warn('Firebase not initialized (replace firebaseConfig)', e && e.message);
  });
});
