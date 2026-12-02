const main = document.querySelector('#main');
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const welcome = document.querySelector('#welcome');
const intro = document.querySelector('#intro');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'ahead-demo-v1';
const introMinimumMs = 3000;
const introFadeMs = 400;

new ResizeObserver(() => {
  document.documentElement.style.setProperty('--header-height', header.getBoundingClientRect().height + 'px');
}).observe(header);
const freshState = () => ({
  welcomed: false, ended: false, choice: '', food: content.account.defaultFood, contact: 0,
  mobilePlan: '', cuisines: [], reviewedDocuments: [], gpTask: false,
  paused: false, backgroundPaused: false, mutedServices: [], activity: []
});

let state = freshState();
try {
  const stored = sessionStorage.getItem(storageKey);
  if (stored) state = { ...state, ...JSON.parse(stored) };
} catch {
  // The demonstration also works when browser storage is unavailable.
}

function save() {
  try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* In-memory fallback */ }
}
function record(title, description, key = '') {
  if (key && state.activity.some(entry => entry.key === key)) return;
  state.activity.push({ title, description, key });
  save();
}

const icon = id => `<img src="assets/pixel-${id}.png" alt="" class="pixel" width="96" height="96">`;
const link = (label, page, style = 'primary') => `<a class="button ${style}" href="#${page}">${label}</a>`;
const button = (label, action, style = 'secondary') => `<button class="button ${style}" type="button" data-action="${action}">${label}</button>`;
const options = (items, selected) => items.map((label, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${label}</option>`).join('');
const pageIntro = (label, title, detail) => `<div class="page-intro"><p class="eyebrow">${label}</p><h1>${title}</h1><p class="lead">${detail}</p></div>`;

function home() {
  return `
    <section class="arrival" aria-labelledby="arrival-title">
      <div class="hero">
        <div class="scene">
          <video id="reception" muted loop playsinline preload="metadata" poster="assets/reception-nov23-poster.jpg" aria-hidden="true">
            <source src="assets/reception-nov23.mp4" type="video/mp4">
          </video>
        </div>
        <img class="hero-logo" src="assets/ahead-mascot-logo.png" alt="Ahead" fetchpriority="high">
        <form class="service-search" role="search" aria-label="Search the six Ahead services" autocomplete="off">
          <div class="search-bar">
            <span class="magnifier" aria-hidden="true"></span>
            <label class="sr-only" for="service-query">Search Ahead services</label>
            <input type="search" id="service-query" placeholder="What can we prepare for you?" aria-controls="search-results" maxlength="80">
            <button type="button" id="clear-search" hidden>Clear</button>
            <button class="search-submit" type="submit">Search</button>
          </div>
          <div class="search-results" id="search-results" hidden>
            <p id="search-count" role="status"></p><ul id="search-list"></ul>
          </div>
        </form>
        <h1 id="arrival-title"><img src="assets/arrival-headline.svg" alt="You’ve arrived. We’ve already started." width="925" height="218"></h1>
        ${link('View my plan', 'plan')}
      </div>
    </section>
    <section class="service-area" id="services" aria-labelledby="services-title">
      <div class="service-heading"><div><p class="eyebrow">For your first days</p><h2 id="services-title" tabindex="-1">Our services</h2><p>Pick a service to see what we’ve prepared.</p></div><img src="assets/phone-mascot.png" alt="" width="166" height="83"></div>
      <ul class="service-grid">${content.services.map((service, index) => `
        <li><a class="service-entry" href="#service/${service.id}">
          <span class="service-object object-${service.id}"><img src="assets/service-${index + 1}.svg" alt=""></span><span class="service-name">${service.name}</span>
        </a></li>`).join('')}</ul>
    </section>`;
}

function mobilePlans() {
  return `<section class="service-offer" aria-labelledby="mobile-plans-title">
    <h2 id="mobile-plans-title">Compare sample mobile plans</h2>
    <p class="offer-intro">Sample monthly prices for this Ahead demo. You can save one plan to review in My Plan.</p>
    <div class="offer-grid">${content.mobilePlans.map(plan => `
      <article class="panel offer-card">
        ${plan.id === 'uk20' ? '<p class="offer-tag">Example current plan</p>' : ''}
        <h3>${plan.name}</h3>
        <p class="offer-price"><strong>${plan.price}</strong> / month</p>
        <p>${plan.data}</p>
        <details class="offer-disclosure"><summary>View plan details</summary>
          <dl>
            <div><dt>Roaming</dt><dd>${plan.roaming}</dd></div>
            <div><dt>International calls</dt><dd>${plan.international
              ? plan.international + ' · International calls to 12 destinations, including China'
              : 'Not listed in the sample.'}</dd></div>
            <div><dt>UK calls and texts</dt><dd>${plan.id === 'keep' ? '20 minutes and 20 texts.' : 'Unlimited calls and texts. Fair use applies.'}</dd></div>
            <div><dt>Validity</dt><dd>One month.${plan.renew ? ' You can auto-renew or switch plans at expiry.' : ''}</dd></div>
          </dl>
        </details>
        <button type="button" class="button secondary" data-action="save-mobile" data-plan="${plan.id}">Save to my plan</button>
        <p class="offer-saved" data-mobile-saved role="status">${state.mobilePlan === plan.id ? 'Mobile plan saved for review.' : ''}</p>
      </article>`).join('')}</div>
  </section>`;
}

function shoppingOptions() {
  return `<section class="service-offer" aria-labelledby="shopping-title">
    <h2 id="shopping-title" tabindex="-1">Where to shop</h2>
    <p class="offer-intro">Browse example essentials in Ahead’s shopping previews.</p>
    <div class="offer-grid">${content.shops.map(([id, name, items]) => `
      <article class="panel offer-card"><h3>${name}</h3>
        <ul class="offer-list">${items.map(item => `<li>${item}</li>`).join('')}</ul>
        ${link('View shopping options', 'service/home/' + id, 'secondary')}
      </article>`).join('')}</div>
  </section>`;
}

function cuisineLabels(choices) {
  return content.cuisines.flatMap(([, items]) => items
    .filter(([id]) => choices.includes(id)).map(([, label]) => label)).join(', ');
}

function foodChoices() {
  const saved = cuisineLabels(state.cuisines);
  return `<section class="service-offer" aria-labelledby="food-choices-title">
    <h2 id="food-choices-title">Choose cuisines</h2>
    <form id="cuisine-form">
      <div class="offer-grid">${content.cuisines.map(([group, items]) => `
        <details class="panel offer-card offer-disclosure"${items.some(([id]) => state.cuisines.includes(id)) ? ' open' : ''}>
          <summary>${group}</summary>
          <div class="cuisine-choices" role="group" aria-label="${group} cuisines">
            ${items.map(([id, label, example]) => `
              <label class="check"><input type="checkbox" name="cuisine" value="${id}"${state.cuisines.includes(id) ? ' checked' : ''}>
                <span><strong>${label}</strong> · ${example}</span></label>`).join('')}
          </div>
        </details>`).join('')}</div>
      <div class="actions"><button class="button primary" type="submit">Save food choices</button></div>
      <p id="cuisine-feedback" class="offer-feedback" role="status"></p>
      <p id="cuisine-summary" class="offer-summary">Selected cuisines: ${saved || 'None selected'}.</p>
    </form>
  </section>`;
}

function arrivalChecklist() {
  return `<section class="service-offer" aria-labelledby="arrival-checklist-title">
    <h2 id="arrival-checklist-title">Arrival document checklist</h2>
    <p class="offer-intro">Mark items once you’ve read them. Ahead does not verify documents or request personal details.</p>
    <div class="offer-stack">${content.arrivalChecklist.map(([id, title, detail]) => `
      <details class="panel offer-card offer-disclosure">
        <summary>${title}<span class="checklist-badge"${state.reviewedDocuments.includes(id) ? '' : ' hidden'}>Reviewed</span></summary>
        <p>${detail}</p>
        <div class="actions"><button type="button" class="button secondary" data-action="review-document" data-entry="${id}">Mark as reviewed</button></div>
        <p class="offer-feedback" role="status">${state.reviewedDocuments.includes(id) ? 'Marked as reviewed in your Ahead checklist.' : ''}</p>
      </details>`).join('')}</div>
  </section>`;
}

function healthOptions() {
  return `<section class="service-offer" aria-labelledby="health-options-title">
    <h2 id="health-options-title" tabindex="-1">Getting started with local health services</h2>
    <div class="offer-stack">
      <details class="panel offer-card offer-disclosure">
        <summary>Find a GP near me</summary>
        <p>See how to start with the NHS Find a GP tool in this Ahead preview.</p>
        <div class="actions">${link('View GP search preview', 'service/health/find', 'secondary')}</div>
      </details>
      <details class="panel offer-card offer-disclosure">
        <summary>Prepare to register</summary>
        <p>Check how your chosen GP surgery accepts registrations. Save a reminder to review its options.</p>
        <div class="actions">${button('Add registration to my plan', 'add-gp-task')}</div>
        <p id="gp-task-feedback" class="offer-feedback" role="status">${state.gpTask ? 'GP registration review added to My Plan.' : ''}</p>
      </details>
      <details class="panel offer-card offer-disclosure">
        <summary>Find support through my university</summary>
        <p>Look for these services in your university’s student support directory.</p>
        <ul class="offer-list"><li>Student support and advice</li><li>Mental health and wellbeing support</li><li>Disability and accessibility support</li></ul>
      </details>
    </div>
  </section>`;
}

function servicePage(service, step) {
  const shop = service.id === 'home' && content.shops.find(([id]) => id === step);
  const gpPreview = service.id === 'health' && step === 'find';
  const extra = { connected: mobilePlans, home: shoppingOptions, food: foodChoices, identity: arrivalChecklist, health: healthOptions };
  if (shop || gpPreview) {
    const heading = shop ? shop[1] : 'Find a GP near me';
    const back = shop ? ['Back to shopping options', 'service/home/options'] : ['Back to health services', 'service/health/options'];
    return `<article class="inner service-detail">
      ${pageIntro('Ahead preview', heading, shop ? 'Example essentials you can browse.' : 'A sample starting point for finding a GP surgery in England.')}
      <section class="panel offer-preview">
        ${shop
          ? `<h2>Shopping categories</h2><ul class="offer-list">${shop[2].map(item => `<li>${item}</li>`).join('')}</ul>`
          : `<h2>Start with NHS Find a GP</h2><ol class="offer-list"><li>Open the NHS Find a GP tool independently.</li><li>Use the tool to search by postcode in England.</li><li>Review nearby surgeries and check how your chosen surgery handles registration.</li></ol><p>This Ahead preview does not run a search or ask for your location.</p>`}
      </section>
      <div class="actions">${link(...back, 'secondary')}</div>
    </article>`;
  }
  return `<article class="inner service-detail">
    <a class="back" href="#services">Back to all services</a>
    <div class="detail-layout">
      <div class="detail-object object-${service.id}">${icon(service.id)}</div>
      <div>${pageIntro('Ahead services', service.name, service.description)}
        <section class="panel"><h2>Where to start</h2><p>${service.detail}</p>
        ${service.next ? link(...service.next) : link('Review service preferences', 'preferences', 'secondary')}</section>
      </div>
    </div>
    ${extra[service.id]?.() || ''}
  </article>`;
}

function plan(part) {
  const parcel = content.parcel;
  const mobile = content.mobilePlans.find(plan => plan.id === state.mobilePlan);
  const outcome = parcel.outcomes[state.choice];
  const filtered = state.mutedServices.includes('parcel') && !outcome;
  const suggestions = content.planSuggestions
    .filter(id => !state.mutedServices.includes(id) && (id !== 'food' || state.food !== 2))
    .map(id => content.services.find(service => service.id === id));
  let body;
  if (part === 'result' && outcome) {
    body = `<div class="feedback outcome"><h2>${outcome[1]}</h2><p>${outcome[2]}</p></div>
      <div class="actions">${link('Back to my plan', 'plan')}${link('View service records', 'records', 'secondary')}</div>`;
  } else if (part === 'recommendation') {
    body = `<p class="eyebrow">Sample parcel · Step 2 of 2</p><h2>Ahead’s recommendation</h2>
      <p>${parcel.recommendation}</p><div class="actions">
        ${Object.entries(parcel.outcomes).map(([key, text], i) => button(text[0], 'parcel-' + key, i === 0 ? 'primary' : 'secondary')).join('')}
      </div><a class="back" href="#plan/notice">Back to sample notice</a>`;
  } else if (part === 'notice') {
    body = `<p class="eyebrow">Sample parcel · Step 1 of 2</p><h2>${parcel.title}</h2>
      <dl class="notice-fields"><div><dt>Reference</dt><dd>${parcel.reference}</dd></div><div><dt>Status</dt><dd>Delivery attempted</dd></div></dl>
      <p>${parcel.notice}</p><div class="actions">${link('See Ahead’s recommendation', 'plan/recommendation')}</div>
      <a class="back" href="#plan">Back to my plan</a>`;
  } else {
    body = `<p class="eyebrow">Parcels &amp; deliveries</p><h2>${parcel.title}</h2>
      ${outcome ? `<p class="task-state">${outcome[1]}</p>` : `<p>${parcel.description}</p>`}
      <div class="actions">${outcome ? link('View last decision', 'plan/result') : ''}
        ${link(outcome ? 'Review notice again' : 'Open sample notice', 'plan/notice', outcome ? 'secondary' : 'primary')}</div>`;
  }

  return `<article class="inner">
    ${pageIntro('Your arrival file', 'My Plan', 'Suggestions and tasks prepared for your first days in the UK.')}
    ${state.paused ? `<p class="notice">Recommendations are paused. Your existing tasks remain in your file. <a href="#preferences">Review preferences</a></p>` : ''}
    ${!part && filtered ? `<section class="panel"><h2>Parcel suggestions turned off</h2><p>You can still open the sample notice from the service directory.</p>${link('Parcels & deliveries', 'service/parcel', 'secondary')}</section>` :
      `<section class="panel parcel-panel"><div class="parcel-object">${icon('parcel')}</div><div class="parcel-body">${body}</div></section>`}
    ${!part && (mobile || state.gpTask) ? `<section class="service-offer saved-services" aria-labelledby="saved-services-title">
      <h2 id="saved-services-title">Saved service items</h2>
      <div class="offer-stack">
        ${mobile ? `<article class="panel offer-card"><p class="eyebrow">Mobile plan · Saved for review</p><h3>${mobile.name}</h3>
          <p>${mobile.price} / month · Sample price</p><a href="#service/connected">Compare sample mobile plans</a></article>` : ''}
        ${state.gpTask ? `<article class="panel offer-card"><p class="eyebrow">GP and health · To do</p><h3>${content.gpTask}</h3>
          <a href="#service/health">Review health service options</a></article>` : ''}
      </div></section>` : ''}
    ${!part && !state.paused && suggestions.length ? `<section class="plan-suggestions">
      <h2>Also prepared for you</h2><ul>${suggestions.map(service =>
        `<li><a href="#service/${service.id}">${service.name}</a></li>`).join('')}</ul></section>` : ''}
    ${!part ? `<p class="below-panel"><a href="#services">Browse all services</a></p>` : ''}
  </article>`;
}

function profile() {
  const account = content.account;
  const [synced, established] = content.initialRecords;
  return `<article class="profile-file">
    <img class="file-art" src="assets/profile-folder-pink-clip.png" alt="" width="1441" height="1092">
    <section class="file-identity">
      ${pageIntro('Your arrival file', 'My Profile', 'Your basic profile was prepared before your first visit.')}
      <div class="profile-banner">
        <img class="file-portrait" src="assets/profile-portrait.png" alt="Distorted portrait from this fictional profile" width="1088" height="1446">
        <div><p class="eyebrow">Resident profile</p><h2>${account.name}</h2><p class="eyebrow">${account.reference}</p></div>
      </div>
      <h3>Shared arrival details</h3><p class="source">Source · Accommodation partner network</p>
      <dl class="data-list">${account.fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    </section>
    <section class="file-impression" aria-labelledby="impression-title">
      <h2 class="eyebrow" id="impression-title">Ahead’s current impression</h2>
      <p>An interpretation of your activity, not a confirmed fact.</p>
      <p class="file-assumption" id="file-assumption">${account.foodOptions[state.food]}</p>
      <a href="#inferred-preferences" data-action="review-assumptions">Review these assumptions</a>
    </section>
    <div class="file-details">
      <section class="file-inference" aria-labelledby="inferred-preferences">
        <h2 id="inferred-preferences" tabindex="-1">Inferred preferences</h2>
        <p class="source">Source · Ahead’s service matching and your choices here</p>
        <p>${account.inference}</p>
        <form id="food-form">
          <div class="file-form-label"><label for="food-choice">Food preference</label>
            <p id="profile-feedback" role="status"></p></div>
          <select id="food-choice" name="food">${options(account.foodOptions, state.food)}</select>
          <button class="button primary" type="submit">Save correction</button>
        </form>
      </section>
      <section class="file-records" aria-labelledby="file-prepared">
        <h2 id="file-prepared">How this profile was prepared</h2>
        <dl><div><dt>${established[1]}</dt><dd>${established[0].split(' · ').pop()}</dd></div>
          <div><dt>${synced[1]}</dt><dd>Accommodation partner network</dd></div></dl>
      </section>
      <section class="file-actions" aria-labelledby="file-actions-title">
        <h2 id="file-actions-title">Related actions</h2>
        <div class="file-action-links"><a href="#records">View service records</a><a href="#preferences">Manage preferences</a></div>
        <details class="account-options">
          <summary>Account options <span aria-hidden="true">▾</span></summary>
          <div class="account-options-panel">
            <button type="button" data-action="account-notice" data-notice="logout" aria-haspopup="dialog">Log out</button>
            <button type="button" data-action="account-notice" data-notice="delete" aria-haspopup="dialog">Delete account</button>
          </div>
        </details>
      </section>
    </div>
    <dialog class="welcome-dialog account-notice" aria-labelledby="account-notice-title" aria-describedby="account-notice-copy">
      <form method="dialog">
        <div class="welcome-top"><span class="eyebrow">Account notice</span>
          <button type="submit" class="close-modal" aria-label="Close account notice">×</button></div>
        <div class="welcome-content">
          <h2 id="account-notice-title"></h2>
          <p id="account-notice-copy"></p>
          <div class="welcome-actions"><button class="button primary" autofocus>Back to my profile</button></div>
        </div>
      </form>
    </dialog>
  </article>`;
}

function records() {
  const activity = state.activity.map(entry => ['During this visit', entry.title, entry.description]);
  return `<article class="inner">
    ${pageIntro('Your arrival file', 'Service Records', 'See what Ahead prepared before you arrived here, and how your choices have changed the file.')}
    <ol class="timeline panel">${[...content.initialRecords, ...activity].map(([date, title, detail]) =>
      `<li><p class="eyebrow">${date}</p><h2>${title}</h2><p>${detail}</p></li>`).join('')}</ol>
    <section class="process" aria-labelledby="process-title">
      <h2 id="process-title">How Ahead prepares your plan</h2>
      <div class="process-grid">${content.process.map(([id, title, detail]) =>
        `<div>${icon(id)}<h3>${title}</h3><p>${detail}</p></div>`).join('')}</div>
    </section>
  </article>`;
}

function preferences() {
  return `<article class="inner">
    ${pageIntro('Your arrival file', 'Preferences', 'Choose what Ahead suggests and how often it would contact you.')}
    <div class="settings-grid">
      <form class="panel" id="settings-form">
        <h2>Contact &amp; services</h2>
        <label for="contact-choice">Contact frequency</label>
        <select id="contact-choice" name="contact">${options(content.preferences.contacts, state.contact)}</select>
        <fieldset><legend>Services to include in recommendations</legend>
          ${content.services.map(service => `<label class="check"><input type="checkbox" name="service" value="${service.id}" ${state.mutedServices.includes(service.id) ? '' : 'checked'}> ${service.name}</label>`).join('')}
        </fieldset>
        <button class="button primary" type="submit">Save preferences</button>
        <p class="feedback" id="settings-feedback" role="status" hidden></p>
      </form>
      <section class="panel pause-panel">
        <h2>Recommendations</h2>
        <p>Take a break from new suggestions. Ahead keeps your existing arrival file available.</p>
        ${button(state.paused ? 'Resume recommendations' : 'Pause recommendations', 'pause', 'secondary')}
        <div class="feedback" id="pause-feedback" role="status" ${state.paused ? '' : 'hidden'}>${state.paused ? content.preferences.pause.join(' ') : ''}</div>
      </section>
    </div>
  </article>`;
}

function setupHome() {
  const video = document.querySelector('#reception');
  const motion = document.querySelector('#still-background');
  const form = document.querySelector('.service-search');
  const input = document.querySelector('#service-query');
  const clear = document.querySelector('#clear-search');
  const results = document.querySelector('#search-results');
  const list = document.querySelector('#search-list');
  const count = document.querySelector('#search-count');

  function updateMotion() {
    const canAnimate = !state.backgroundPaused && !reducedMotion.matches;
    video.autoplay = canAnimate;
    if (canAnimate) video.play().catch(() => { video.classList.remove('is-playing'); });
    else {
      video.pause();
      video.classList.remove('is-playing');
    }
  }
  video.muted = true;
  video.addEventListener('playing', () => video.classList.add('is-playing'));
  video.addEventListener('error', () => video.classList.remove('is-playing'));
  video.querySelector('source').addEventListener('error', () => video.classList.remove('is-playing'));
  reducedMotion.addEventListener('change', updateMotion, { signal: pageEvents.signal });
  motion.addEventListener('change', () => {
    state.backgroundPaused = motion.checked;
    save();
    updateMotion();
  }, { signal: pageEvents.signal });
  updateMotion();

  function search() {
    const query = input.value.trim().toLowerCase();
    clear.hidden = !input.value;
    results.hidden = !query;
    const matches = query ? content.services.filter(service => {
      const text = `${service.name} ${service.keywords} ${service.description}`.toLowerCase();
      return query.split(/\s+/).every(word => text.includes(word));
    }) : [];
    count.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'service' : 'services'} found` : 'No services found. Try “parcel”, “mobile” or “food”.';
    list.innerHTML = matches.map(service => `<li><a href="#service/${service.id}">${service.name}</a></li>`).join('');
    return matches;
  }

  input.addEventListener('input', search);
  input.addEventListener('focus', search);
  clear.addEventListener('click', () => { input.value = ''; search(); input.focus(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const matches = search();
    if (matches.length === 1) location.hash = 'service/' + matches[0].id;
    else if (matches.length) list.querySelector('a').focus();
    else if (!input.value.trim()) location.hash = 'services';
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !results.hidden) { input.focus(); results.hidden = true; }
  });
  form.addEventListener('focusout', event => {
    if (!form.contains(event.relatedTarget)) results.hidden = true;
  });
}

let interiorScene;
function updateInteriorScene(show) {
  if (!interiorScene && show) {
    main.insertAdjacentHTML('beforebegin', `
      <div class="interior-scene" hidden aria-hidden="true">
        <video muted loop playsinline preload="none">
          <source src="assets/interior-reception.mp4" type="video/mp4">
        </video>
      </div>`);
    interiorScene = main.previousElementSibling;
    const video = interiorScene.querySelector('video');
    video.muted = true;
    video.addEventListener('playing', () => video.classList.add('is-playing'));
    video.addEventListener('error', () => video.classList.remove('is-playing'));
    video.querySelector('source').addEventListener('error', () => video.classList.remove('is-playing'));
    reducedMotion.addEventListener('change', () => updateInteriorScene(!interiorScene.hidden));
  }

  if (!interiorScene) return;
  interiorScene.hidden = !show;
  const video = interiorScene.querySelector('video');
  if (show && !reducedMotion.matches) {
    if (video.paused) video.play().catch(() => {});
  } else {
    video.pause();
    video.classList.remove('is-playing');
  }
}

let currentRoute;
let pageEvents = new AbortController();
function render(focus = true) {
  let route = location.hash.slice(1) || 'home';
  if (route === 'main') route = currentRoute || 'home';
  if (state.ended) route = 'ended';
  const [page, part, step] = route.split('/');
  const service = page === 'service' && content.services.find(item => item.id === part);
  const homePage = !state.ended && !service && !['plan', 'profile', 'records', 'preferences'].includes(page);
  const keepHome = homePage && ['home', 'services'].includes(currentRoute);

  header.hidden = state.ended;
  footer.hidden = state.ended;
  footer.querySelector('.still-background').hidden = !homePage;
  footer.querySelector('#still-background').checked = state.backgroundPaused;
  if (!keepHome) {
    pageEvents.abort();
    pageEvents = new AbortController();
    if (service) record(`${service.name} viewed`, 'Ahead inference · A visit to this service was noted as a possible interest.', 'view-' + service.id);
    if (page === 'plan' && (part === 'notice' || part === 'recommendation')) {
      record('Sample parcel task viewed', 'Ahead inference · A parcel task was opened for review.', 'parcel-view');
    }
    if (state.ended) main.innerHTML = `<article class="inner ended">
      <img src="assets/ahead-mascot-logo.png" alt="Ahead"><h1>Experience ended.</h1><p>${content.about}</p>
      ${button('Restart experience', 'restart', 'primary')}</article>`;
    else if (homePage) { main.innerHTML = home(); setupHome(); }
    else main.innerHTML = service ? servicePage(service, step) : { plan: () => plan(part), profile, records, preferences }[page]();
  }

  currentRoute = homePage ? (page === 'services' ? 'services' : 'home') : route;
  const interior = !homePage && !state.ended;
  main.classList.toggle('interior-main', interior);
  header.classList.toggle('above-hero', homePage);
  header.classList.toggle('with-interior', interior);
  updateInteriorScene(interior);
  const selected = homePage ? 'home' : page;
  header.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + selected) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const heading = main.querySelector('h1');
  document.title = homePage ? 'Ahead · Your arrival desk' : `Ahead · ${heading.textContent}`;
  if (page === 'services' && !state.ended) {
    const sectionHeading = document.querySelector('#services-title');
    sectionHeading.focus({ preventScroll: true });
    document.querySelector('#services').scrollIntoView();
  } else if (service && step === 'options' && ['home', 'health'].includes(service.id)) {
    const target = main.querySelector('.service-offer h2');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  } else {
    window.scrollTo(0, 0);
    if (focus && heading && !welcome.open) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
}

footer.innerHTML = `<div class="footer-inner">
  <div class="footer-copy"><img src="assets/ahead-yellow.png" alt="Ahead"><div><h2>About the experience</h2><p>${content.about}</p></div></div>
  <div class="footer-controls">
    <label class="still-background" hidden><input id="still-background" type="checkbox"> Keep background still</label>
    <div class="footer-actions">${button('End experience', 'end', 'footer-button')}${button('Restart experience', 'restart', 'footer-button')}</div>
  </div>
</div>`;

welcome.innerHTML = `
  <div class="welcome-top"><span class="eyebrow"><span class="warning-mark" aria-hidden="true">!</span> SITE ACCESS NOTICE</span>
    <button type="button" class="close-modal" aria-label="Close site access notice" data-action="continue">×</button></div>
  <div class="welcome-content">
    <h2 id="welcome-title" tabindex="-1">${content.welcome.title}</h2>
    <p id="access-context">${content.welcome.context}</p>
    <p id="access-warning">${content.welcome.warning}</p>
    <p class="access-reminder">${content.welcome.reminder}</p>
    <div class="welcome-actions">${button('Continue to Ahead', 'continue', 'primary')}
      <button class="text-button" type="button" id="show-source" aria-expanded="false" aria-controls="welcome-source">Why am I seeing this?</button></div>
    <div class="source-detail" id="welcome-source" hidden><p>${content.welcome.source}</p></div>
  </div>`;

document.querySelector('#show-source').addEventListener('click', event => {
  const source = document.querySelector('#welcome-source');
  source.hidden = !source.hidden;
  event.currentTarget.setAttribute('aria-expanded', String(!source.hidden));
});
welcome.addEventListener('close', () => {
  state.welcomed = true;
  save();
  if (!state.ended) {
    const heading = main.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});

async function enter() {
  if (state.welcomed || state.ended) return;
  intro.hidden = false;
  header.inert = main.inert = footer.inert = true;

  // Count foreground display time after the browser has had a chance to paint.
  await new Promise(resolve => {
    let started;
    const resetStart = () => { started = undefined; };
    document.addEventListener('visibilitychange', resetStart);
    function frame(now) {
      if (!document.hidden) {
        started ??= now;
        if (now - started >= introMinimumMs) {
          document.removeEventListener('visibilitychange', resetStart);
          resolve();
          return;
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(() => requestAnimationFrame(frame));
  });
  if (!reducedMotion.matches) {
    const fade = intro.animate({ opacity: [1, 0] }, { duration: introFadeMs, fill: 'forwards' });
    await fade.finished;
    intro.hidden = true;
    fade.cancel();
  } else {
    intro.hidden = true;
  }
  header.inert = main.inert = footer.inert = false;
  welcome.showModal();
  welcome.scrollTop = 0;
  welcome.querySelector('h2').focus({ preventScroll: true });
}

const accountNotices = {
  logout: [
    'Unable to log out',
    'Your Ahead session is still active. Access to your arrival plan will remain available on this device.'
  ],
  delete: [
    'Unable to delete your account',
    'Your Ahead account was created using arrival details from your accommodation partner. Your account and service records are still on file.'
  ]
};

document.addEventListener('keydown', event => {
  const options = event.target.closest('.account-options[open]');
  if (event.key !== 'Escape' || !options) return;
  event.preventDefault();
  options.open = false;
  options.querySelector('summary').focus({ preventScroll: true });
});

document.addEventListener('click', event => {
  const openOptions = main.querySelector('.account-options[open]');
  if (openOptions && !openOptions.contains(event.target)) openOptions.open = false;
  const optionsToggle = event.target.closest('.account-options summary');
  if (optionsToggle && !optionsToggle.parentElement.open) {
    optionsToggle.parentElement.dataset.scrollPosition = window.scrollY;
  }
  const trigger = event.target.closest('[data-action]');
  if (!trigger) return;
  const action = trigger.dataset.action;
  if (action === 'review-assumptions') {
    event.preventDefault();
    const target = document.querySelector('#inferred-preferences');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  } else if (action === 'account-notice') {
    const options = trigger.closest('.account-options');
    const dialog = main.querySelector('.account-notice');
    const [title, copy] = accountNotices[trigger.dataset.notice];
    const previousScroll = Number(options.dataset.scrollPosition ?? window.scrollY);
    options.open = false;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = copy;
    dialog.addEventListener('close', () => {
      options.querySelector('summary').focus({ preventScroll: true });
      window.scrollTo(0, previousScroll);
    }, { once: true });
    dialog.showModal();
  } else if (action === 'save-mobile') {
    state.mobilePlan = trigger.dataset.plan;
    save();
    const selected = trigger.closest('.offer-card').querySelector('[data-mobile-saved]');
    main.querySelectorAll('[data-mobile-saved]').forEach(label => {
      label.textContent = label === selected ? 'Mobile plan saved for review.' : '';
    });
  } else if (action === 'review-document') {
    const id = trigger.dataset.entry;
    if (!state.reviewedDocuments.includes(id)) state.reviewedDocuments.push(id);
    save();
    const item = trigger.closest('details');
    item.querySelector('.checklist-badge').hidden = false;
    item.querySelector('[role="status"]').textContent = 'Marked as reviewed in your Ahead checklist.';
  } else if (action === 'add-gp-task') {
    state.gpTask = true;
    save();
    main.querySelector('#gp-task-feedback').textContent = 'GP registration review added to My Plan.';
  } else if (action === 'continue') welcome.close();
  else if (action.startsWith('parcel-')) {
    state.choice = action.slice(7);
    const outcome = content.parcel.outcomes[state.choice];
    record(outcome[1], outcome[2]);
    location.hash = 'plan/result';
  } else if (action === 'pause') {
    state.paused = !state.paused;
    const copy = state.paused ? content.preferences.pause : content.preferences.resume;
    const feedback = document.querySelector('#pause-feedback');
    feedback.hidden = false;
    feedback.textContent = copy.join(' ');
    trigger.textContent = state.paused ? 'Resume recommendations' : 'Pause recommendations';
    record(...copy);
  } else if (action === 'end') {
    state.ended = true;
    record('Experience ended', 'Ahead inference · End of this visit recorded in the fictional file.');
    render();
  } else if (action === 'restart') {
    state = freshState();
    save();
    history.replaceState(null, '', '#home');
    document.querySelector('#welcome-source').hidden = true;
    document.querySelector('#show-source').setAttribute('aria-expanded', 'false');
    currentRoute = '';
    render(false);
    enter();
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (form.id === 'cuisine-form') {
    event.preventDefault();
    state.cuisines = new FormData(form).getAll('cuisine');
    save();
    main.querySelector('#cuisine-feedback').textContent = 'Food choices saved.';
    main.querySelector('#cuisine-summary').textContent = 'Selected cuisines: ' + (cuisineLabels(state.cuisines) || 'None selected') + '.';
  }
  if (form.id === 'food-form') {
    event.preventDefault();
    const next = Number(form.elements.food.value);
    const message = 'Food preference saved: ' + content.account.foodOptions[next] + '.';
    if (next !== state.food) {
      state.food = next;
      document.querySelector('#file-assumption').textContent = content.account.foodOptions[next];
      record('Food preference corrected', message);
    }
    document.querySelector('#profile-feedback').textContent = 'Food preference saved.';
  }
  if (form.id === 'settings-form') {
    event.preventDefault();
    const values = new FormData(form);
    const enabled = values.getAll('service');
    const next = content.services.filter(service => !enabled.includes(service.id));
    const message = 'Contact preference: ' + content.preferences.contacts[Number(values.get('contact'))] +
      '. ' + (next.length ? 'Suggestions reduced for ' + next.map(service => service.name).join(', ') + '.' : 'All six services are included in suggestions.');
    const ids = next.map(service => service.id);
    const contact = Number(values.get('contact'));
    if (contact !== state.contact || ids.join() !== state.mutedServices.join()) {
      state.contact = contact;
      state.mutedServices = ids;
      record('Service and contact preferences updated', message);
    }
    const feedback = document.querySelector('#settings-feedback');
    feedback.hidden = false;
    feedback.textContent = message;
  }
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
header.querySelector('.brand').addEventListener('click', () => {
  if (location.hash === '#home') window.scrollTo(0, 0);
});
window.addEventListener('hashchange', () => render());
if (!state.welcomed && !state.ended && location.hash !== '#home') history.replaceState(null, '', '#home');
render(false);
enter();
