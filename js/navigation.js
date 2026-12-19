(function () {
  'use strict';
  const content = document.querySelector('.page-content');
  if (!content) return;
  const welcome = content.querySelector('.welcome-section');
  const stats = content.querySelector('.quick-stats');
  const calculator = content.querySelector('#calculator');
  const formulas = content.querySelector('#formulas');
  const history = content.querySelector('#history');
  const footer = content.querySelector('.page-footer');
  const chat = document.querySelector('#chatPanel');

  const makePage = (id, title) => {
    const section = document.createElement('section');
    section.className = 'app-page';
    section.id = `page-${id}`;
    section.dataset.pageView = id;
    section.setAttribute('aria-label', title);
    return section;
  };
  const home = makePage('home', 'Home dashboard');
  const calc = makePage('calculator', 'Matrix calculator');
  const ask = makePage('ask-mati', 'Ask Mati AI tutor');
  const hist = makePage('history', 'Calculation history');
  const settings = makePage('settings', 'Settings');

  const homeIntro = document.createElement('div');
  homeIntro.className = 'dashboard-intro';
  homeIntro.innerHTML = `<div class="dashboard-copy"><span class="section-kicker">YOUR PERSONAL MATH STUDIO</span><h2>Welcome back, <span class="gradient-text">Mathematician.</span></h2><p>Your ideas, your matrices, your pace. What would you like to explore today?</p><div class="dashboard-actions"><button class="button button-primary" type="button" data-go="calculator">Open calculator <span>→</span></button><button class="button button-secondary" type="button" data-go="ask-mati">Ask Mati ✦</button></div></div><div class="dashboard-mascot"><div class="mascot-glow"></div><img src="assets/mascot/mati.svg" alt="Mati mascot"><span class="mascot-caption">Hi, I'm Mati!</span><span class="float-chip chip-one">A + B</span><span class="float-chip chip-two">∑ xᵢ</span></div>`;
  home.append(homeIntro);
  if (welcome) home.append(welcome);
  if (stats) home.append(stats);
  const quick = document.createElement('div');
  quick.className = 'dashboard-quick';
  quick.innerHTML = `<div class="section-heading compact-heading"><div><div class="section-kicker">JUMP RIGHT IN</div><h2>Your workspace</h2><p>Everything you need, one tap away.</p></div></div><div class="quick-link-grid"><button class="quick-link-card" data-go="calculator"><span class="quick-link-icon">▦</span><strong>Matrix calculator</strong><small>Six essential operations</small><span class="quick-link-arrow">↗</span></button><button class="quick-link-card" data-go="ask-mati"><span class="quick-link-icon">✦</span><strong>Ask Mati</strong><small>Learn with your AI companion</small><span class="quick-link-arrow">↗</span></button><button class="quick-link-card" data-go="history"><span class="quick-link-icon">◷</span><strong>Recent work</strong><small>Pick up where you left off</small><span class="quick-link-arrow">↗</span></button></div>`;
  home.append(quick);
  const total = document.createElement('div');
  total.className = 'dashboard-total';
  total.innerHTML = `<span class="total-icon">∑</span><div><strong id="totalCalculations">0</strong><small>Saved calculations on this device</small></div>`;
  home.append(total);
  const recent = document.createElement('section');
  recent.className = 'dashboard-recent';
  recent.innerHTML = `<div class="section-heading compact-heading"><div><div class="section-kicker">PICK UP WHERE YOU LEFT OFF</div><h2>Recent calculations</h2></div><button class="text-action" type="button" data-go="history">View all →</button></div><div class="recent-preview" id="homeRecent"><p>Your latest calculations will appear here.</p></div>`;
  home.append(recent);
  if (calculator) calc.append(calculator);
  if (formulas) calc.append(formulas);
  if (history) hist.append(history);
  if (chat) {
    const intro = document.createElement('div');
    intro.className = 'page-lead';
    intro.innerHTML = `<span class="section-kicker">YOUR FRIENDLY AI STUDY PARTNER</span><h2>Let's make math <span class="gradient-text">click.</span></h2><p>Ask questions, explore concepts, and work through tricky matrix problems with Mati.</p><div class="mati-hero"><img src="assets/mascot/mati.svg" alt="Mati, your math companion"><div><strong>Hey there! I'm Mati.</strong><span>Curious minds welcome. No question is too small.</span></div><button class="button button-secondary clear-chat" id="clearChatBtn" type="button">Clear chat</button></div>`;
    ask.append(intro, chat);
    chat.classList.add('chat-page-mode','open');
    chat.setAttribute('aria-hidden','false');
  }
  settings.innerHTML = `<div class="section-heading"><div><div class="section-kicker">MAKE IT YOURS</div><h2>Settings</h2><p>Fine-tune your MatrixMate experience.</p></div></div><div class="settings-grid"><article class="settings-card"><span class="settings-icon">◐</span><div><strong>Appearance</strong><p>Choose the look that feels right.</p></div><div class="settings-control"><button id="settingsTheme" class="button button-secondary" type="button">Toggle theme</button></div></article><article class="settings-card"><span class="settings-icon">♫</span><div><strong>Sound effects</strong><p>Subtle audio feedback for interactions.</p></div><div class="settings-control"><button id="settingsSound" class="button button-secondary" type="button">Toggle sounds</button></div></article><article class="settings-card"><span class="settings-icon">✧</span><div><strong>Motion & animation</strong><p>Use your device's reduced-motion preference for calmer transitions.</p></div><div class="settings-control"><button id="settingsMotion" class="button button-secondary" type="button">Toggle animations</button></div></article><article class="settings-card about-card"><span class="settings-icon">M</span><div><strong>About MatrixMate</strong><p>A friendly Linear Algebra workspace for learning by doing.</p><small>MatrixMate · v1.0 · MATH 018</small></div></article></div>`;
  [home,calc,ask,hist,settings].forEach(page => content.insertBefore(page, footer));
  if (footer) content.append(footer);

  function showPage(id, updateHash) {
    if (!document.querySelector(`[data-page-view="${id}"]`)) id='home';
    document.querySelectorAll('[data-page-view]').forEach(page => {
      page.hidden = page.dataset.pageView !== id;
      page.classList.toggle('page-enter', !page.hidden);
    });
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
      const active = link.dataset.page === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    });
    const labels={home:'Home',calculator:'Calculator', 'ask-mati':'Ask Mati',history:'History',settings:'Settings'};
    const crumb=document.getElementById('breadcrumbCurrent');
    if(crumb) crumb.textContent=labels[id];
    if(updateHash && location.hash !== '#'+id) historyReplace('#'+id);
    if(id==='ask-mati') { const m=document.getElementById('chatMessages'); if(m) m.scrollTop=m.scrollHeight; }
  }
  function historyReplace(hash){ try{ window.history.replaceState(null,'',hash); }catch(_){} }
  document.addEventListener('click', event => {
    const nav=event.target.closest('.nav-link[data-page], [data-go]');
    if(!nav) return;
    event.preventDefault();
    showPage(nav.dataset.page || nav.dataset.go, true);
  }, true);
  window.addEventListener('hashchange',()=>showPage(location.hash.slice(1),false));
  document.getElementById('settingsTheme').addEventListener('click',()=>window.MatrixTheme && MatrixTheme.toggle());
  document.getElementById('settingsSound').addEventListener('click',()=>window.MatrixSounds && MatrixSounds.toggle());
  const motionButton=document.getElementById('settingsMotion');
  const motionKey='matrixmate-motion';
  function syncMotion(){ const reduced=localStorage.getItem(motionKey)==='reduced'; document.documentElement.classList.toggle('user-reduced-motion',reduced); if(motionButton) motionButton.textContent=reduced?'Animations off':'Animations on'; }
  if(motionButton) motionButton.addEventListener('click',()=>{ localStorage.setItem(motionKey,document.documentElement.classList.contains('user-reduced-motion')?'full':'reduced'); syncMotion(); });
  try{syncMotion()}catch(_){}
  const clearChat=document.getElementById('clearChatBtn');
  if(clearChat) clearChat.addEventListener('click',()=>{ if(window.MatrixChat) MatrixChat.clearConversation(); });
  document.getElementById('matiLauncher').addEventListener('click',()=>showPage('ask-mati',true), {capture:true});
  if (window.matchMedia && window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', event => {
      const card=event.target.closest('.surface-card,.quick-link-card,.stat-card');
      if(!card) return;
      const rect=card.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5;
      const y=(event.clientY-rect.top)/rect.height-.5;
      card.style.setProperty('--tilt-x',`${-y*2.8}deg`);
      card.style.setProperty('--tilt-y',`${x*3.2}deg`);
      card.classList.add('tilt-active');
    });
    document.addEventListener('pointerout',event=>{const card=event.target.closest('.surface-card,.quick-link-card,.stat-card');if(card&&!card.contains(event.relatedTarget)){card.classList.remove('tilt-active');card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y');}});
  }
  showPage(location.hash.slice(1) || 'home',false);
  window.MatrixNavigation={go:showPage};
})();