let lang = 'en', currentMode = 'free', currentTplIndex = 0, photoShape = 'square', aiPhotoEnhance = false;
let userPhoto = null, userPhotoDataUrl = null, savedCustomerMobile = '', isPaidUnlocked = false, drawTimer = null;
const ADMIN_PIN = '8434';

const i18n = {
  en: { lblName: "Full Name", lblSub: "Subtitle / Father's Name / Gotra", lblContact: "Mobile & Email", lblAddress: "Full Address", lblExp: "Work Experience / Occupation", lblExpPlace: "Work Place / Company / Posting City", lblPhoto: "Upload Photo & AI HD Clear / Shape" },
  hi: { lblName: "पूरा नाम (Full Name)", lblSub: "पिता का नाम / पद / गोत्र", lblContact: "मोबाइल नंबर और ईमेल", lblAddress: "पूरा पता (गाँव/मोहल्ला, जिला, राज्य)", lblExp: "कार्य अनुभव / नौकरी या व्यवसाय", lblExpPlace: "कार्य स्थल / ऑफिस / शहर का नाम", lblPhoto: "फोटो अपलोड करें व AI से साफ़ (HD) करें" }
};

function setLang(l, btn) {
  lang = l;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const t = i18n[l];
  ['lblName','lblSub','lblContact','lblAddress','lblExp','lblExpPlace','lblPhoto'].forEach(k => document.getElementById(k).innerText = t[k]);
  drawPreview(!isPaidUnlocked && currentMode !== 'free');
}

function buildTemplates(count, palettes, layouts, prices, motif) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const p = palettes[i % palettes.length], layout = layouts[i % layouts.length], price = prices[i % prices.length];
    out.push({ name: `#${i + 1} ${p.label}`, primary: p.primary, bg: p.bg, layout, price, motif, border: price >= 30 ? 9 : price >= 20 ? 6 : price > 0 ? 3 : 1 });
  }
  return out;
}

const jobPalettes = [
  { label: "Royal Blue", primary: "#1d4ed8", bg: "#ffffff" }, { label: "Emerald", primary: "#047857", bg: "#ffffff" },
  { label: "Deep Violet", primary: "#6d28d9", bg: "#faf5ff" }, { label: "Crimson", primary: "#be123c", bg: "#ffffff" },
  { label: "Teal Pro", primary: "#0f766e", bg: "#f0fdfa" }, { label: "Navy Gold", primary: "#1e3a8a", bg: "#ffffff" },
  { label: "Sunset", primary: "#c2410c", bg: "#fff7ed" }, { label: "Indigo", primary: "#4338ca", bg: "#eef2ff" },
  { label: "Slate", primary: "#334155", bg: "#f8fafc" }
];
const hinduBoyPalettes = [
  { label: "Shubh Maroon", primary: "#9f1239", bg: "#fffbeb" }, { label: "Kesari Saffron", primary: "#c2410c", bg: "#fff7ed" },
  { label: "Haldi Gold", primary: "#b45309", bg: "#fef3c7" }, { label: "Kumkum Red", primary: "#b91c1c", bg: "#fff1f2" },
  { label: "Royal Sandal", primary: "#78350f", bg: "#fefce8" }
];
const hinduGirlPalettes = [
  { label: "Lotus Pink", primary: "#be185d", bg: "#fdf2f8" }, { label: "Bridal Maroon", primary: "#881337", bg: "#fffbeb" },
  { label: "Rani Magenta", primary: "#86198f", bg: "#fdf4ff" }, { label: "Rose Red", primary: "#e11d48", bg: "#fff1f2" },
  { label: "Champa Gold", primary: "#a16207", bg: "#fef9c3" }
];
const muslimBoyPalettes = [
  { label: "Makkah Emerald", primary: "#065f46", bg: "#ecfdf5" }, { label: "Royal Teal", primary: "#115e59", bg: "#f0fdfa" },
  { label: "Nizam Navy", primary: "#1e3a8a", bg: "#eff6ff" }, { label: "Golden Crescent", primary: "#92400e", bg: "#fffbeb" },
  { label: "Olive Heritage", primary: "#3f6212", bg: "#f7fee7" }
];
const muslimGirlPalettes = [
  { label: "Mehndi Green", primary: "#047857", bg: "#ecfdf5" }, { label: "Zardozi Maroon", primary: "#9f1239", bg: "#fff1f2" },
  { label: "Peacock Teal", primary: "#0f766e", bg: "#f0fdfa" }, { label: "Gulabi Rose", primary: "#be185d", bg: "#fdf2f8" },
  { label: "Saffron Pearl", primary: "#b45309", bg: "#fffbeb" }
];

const templatesByMode = {
  free: buildTemplates(4, [{ label: "Plain B&W", primary: "#111827", bg: "#ffffff" }, { label: "Clean Slate", primary: "#334155", bg: "#ffffff" }, { label: "Simple Line", primary: "#1f2937", bg: "#f8fafc" }, { label: "Classic Box", primary: "#0f172a", bg: "#ffffff" }], ["plain"], [0], "none"),
  job: buildTemplates(45, jobPalettes, ["sidebar", "banner", "double", "classic"], [10, 15, 15, 20, 20], "none"),
  cv: buildTemplates(40, jobPalettes, ["classic", "double", "banner", "sidebar"], [15, 15, 20, 25], "none"),
  hboy: buildTemplates(25, hinduBoyPalettes, ["royal", "double"], [20, 25, 30, 35], "hindu"),
  hgirl: buildTemplates(25, hinduGirlPalettes, ["royal", "double"], [20, 25, 30, 35], "hindu"),
  mboy: buildTemplates(15, muslimBoyPalettes, ["royal", "double"], [20, 25, 30, 35], "muslim"),
  mgirl: buildTemplates(15, muslimGirlPalettes, ["royal", "double"], [20, 25, 30, 35], "muslim"),
  photo: buildTemplates(6, [{ label: "Studio Blue BG", primary: "#1d4ed8", bg: "#dbeafe" }, { label: "Royal Maroon Frame", primary: "#9f1239", bg: "#fffbeb" }, { label: "Emerald Nikah Frame", primary: "#065f46", bg: "#ecfdf5" }, { label: "Golden Floral Frame", primary: "#b45309", bg: "#fef3c7" }, { label: "Soft Cream Portrait", primary: "#78350f", bg: "#fefce8" }, { label: "Clean White Passport", primary: "#334155", bg: "#ffffff" }], ["portrait"], [15], "portrait")
};

const modeConfigs = {
  free: {
    enHeader: "RESUME / CURRICULUM VITAE", hiHeader: "बायोडाटा / रिज्यूमे (RESUME)",
    sample: { name: "Sunil Kumar", sub: "Father: Shri Ramashankar Prasad | DOB: 10-04-2002", contact: "+91 9876543210 | sunil.kumar@email.com", address: "Patna, Bihar - 800001", exp: "Fresher / 6 Months Computer Operator", exp_place: "Patna, Bihar", f_1: "10th BSEB (68%), 12th BSEB (65%), B.A. Graduation (2024)", f_2: "Basic Computer, MS Word, MS Excel, Hindi & English Typing", f_3: "Gender: Male | Category: OBC | Languages: Hindi, English", f_4: "I hereby declare that all details given above are true." },
    fields: [{ id: "f_1", label: "Education (शिक्षा)", placeholder: "10th, 12th, Graduation" }, { id: "f_2", label: "Skills (कौशल / कंप्यूटर ज्ञान)", placeholder: "MS Office, Tally, Typing" }, { id: "f_3", label: "Personal Details (व्यक्तिगत विवरण)", placeholder: "DOB, Gender, Category, Languages" }, { id: "f_4", label: "Declaration (घोषणा)", placeholder: "I hereby declare all information is true." }]
  },
  job: {
    enHeader: "CURRICULUM VITAE / JOB RESUME", hiHeader: "जॉब रिज्यूमे (CURRICULUM VITAE)",
    sample: { name: "Ankit Kumar Verma", sub: "Senior Computer & Accounts Executive", contact: "+91 9876543210 | ankit.verma@email.com", address: "Kankarbagh, Patna, Bihar", exp: "2 Years Accounts & Billing Executive", exp_place: "Patna & Muzaffarpur", f_1: "Seeking a responsible role in a progressive company to apply my accounting and computer skills.", f_2: "B.Com (Accounts Hons.) - Patliputra University (2023) - 72% | 12th BSEB (75%)", f_3: "Tally Prime with GST, Advanced MS Excel, Hindi/English Typing (40 WPM), Email & Billing", f_4: "DOB: 12-08-2000 | Languages: Hindi, English | Strength: Punctual & Hardworking" },
    fields: [{ id: "f_1", label: "Career Objective (उद्देश्य)", placeholder: "Seeking a challenging role..." }, { id: "f_2", label: "Academic Qualification (शैक्षणिक योग्यता)", placeholder: "Degree, University, Year, %" }, { id: "f_3", label: "Technical & Computer Skills (कंप्यूटर कौशल)", placeholder: "MS Excel, Tally, Typing" }, { id: "f_4", label: "Personal Profile & Strengths", placeholder: "DOB, Languages, Strengths" }]
  },
  cv: {
    enHeader: "OFFICIAL CV / SARKARI & BANK BIO-DATA", hiHeader: "सरकारी व बैंक बायोडाटा (OFFICIAL CV)",
    sample: { name: "Priya Kumari", sub: "Father: Shri Manoj Kumar | DOB: 14-06-2001", contact: "+91 9123456789 | priya.kumari@email.com", address: "Station Road, Muzaffarpur, Bihar", exp: "1 Year Data Entry & Back-Office Clerk", exp_place: "District Office, Muzaffarpur", f_1: "10th BSEB (78%), 12th BSEB (75%), B.A. History Hons. BRABU (69%), ADCA 1-Year Diploma", f_2: "Gender: Female | Category: OBC | Marital Status: Unmarried | Nationality: Indian", f_3: "Hindi, English, Bhojpuri & Maithili | Document Verification & Office Filing", f_4: "I solemnly declare that the statements made above are true and correct to the best of my knowledge." },
    fields: [{ id: "f_1", label: "Educational & Diploma Qualification", placeholder: "10th, 12th, Graduation, ADCA" }, { id: "f_2", label: "Category, Gender & Marital Status", placeholder: "Female | OBC | Unmarried" }, { id: "f_3", label: "Languages & Office Skills", placeholder: "Hindi, English | Office Management" }, { id: "f_4", label: "Formal Declaration (घोषणा)", placeholder: "I hereby declare all details are true." }]
  },
  hboy: {
    enHeader: "॥ श्री गणेशाय नमः • HINDU MARRIAGE BIODATA (GROOM) ॥", hiHeader: "॥ श्री गणेशाय नमः • शुभ विवाह बायोडाटा (वर) ॥",
    sample: { name: "Rohan Kumar Singh", sub: "DOB: 18-09-1998 | Height: 5'9\" | Gotra: Kashyap", contact: "Father Mobile: +91 9988776655", address: "Bailey Road, Patna, Bihar", exp: "Software Engineer (12 LPA)", exp_place: "Bengaluru / Patna", f_1: "Complexion: Fair | Rashi: Singh | Manglik: No | Diet: Vegetarian", f_2: "B.Tech (Computer Science) from NIT Patna", f_3: "Father: Govt. Teacher | Mother: Homemaker | 1 Younger Brother (B.Tech), 1 Sister (Married)", f_4: "Nanihal: Hajipur (Vaishali) | Partner Preference: Educated & cultured family" },
    fields: [{ id: "f_1", label: "Janam Kundali, Height, Complexion & Diet", placeholder: "Fair | Manglik: No | Veg" }, { id: "f_2", label: "Higher Education (उच्च शिक्षा)", placeholder: "B.Tech / M.Com / Govt. Exam" }, { id: "f_3", label: "Parivarik Vivaran (Father, Mother, Siblings)", placeholder: "Father, Mother & Siblings" }, { id: "f_4", label: "Nanihal (मामा पक्ष) & Expectations", placeholder: "Nanihal & expectations" }]
  },
  hgirl: {
    enHeader: "॥ श्री गणेशाय नमः • HINDU MARRIAGE BIODATA (BRIDE) ॥", hiHeader: "॥ श्री गणेशाय नमः • शुभ विवाह बायोडाटा (वधू) ॥",
    sample: { name: "Ananya Kumari Sharma", sub: "DOB: 22-11-2000 | Height: 5'4\" | Gotra: Bhardwaj", contact: "Father Mobile: +91 9876501234", address: "Boring Road, Patna, Bihar", exp: "Bank Officer (PO) / Teacher", exp_place: "Patna, Bihar", f_1: "Complexion: Fair | Rashi: Kanya | Manglik: No | Hobbies: Cooking, Music & Reading", f_2: "M.Com & B.Ed from Patna University", f_3: "Father: Businessman | Mother: Homemaker | 1 Elder Brother (Engineer), 1 Younger Sister", f_4: "Nanihal: Samastipur | Seeking well-settled, respected family" },
    fields: [{ id: "f_1", label: "Personal Traits, Rashi, Manglik & Hobbies", placeholder: "Fair | Manglik: No | Hobbies" }, { id: "f_2", label: "Education & Qualifications (शिक्षा)", placeholder: "M.Com / B.Ed / B.Tech" }, { id: "f_3", label: "Family Details (माता-पिता व भाई-बहन)", placeholder: "Father, Mother & Siblings" }, { id: "f_4", label: "Nanihal (मामा पक्ष) & Partner Preference", placeholder: "Nanihal & expectations" }]
  },
  mboy: {
    enHeader: "☪ BISMILLAH-IR-RAHMAN-IR-RAHIM • NIKAH BIODATA (GROOM)", hiHeader: "☪ बिस्मिल्लाहिर्रहमानिर्रहीम • निकाह बायोडाटा (दूल्हा)",
    sample: { name: "Md. Farhan Alam", sub: "DOB: 10-03-1998 | Height: 5'10\" | Maslak: Sunni", contact: "Father Mobile: +91 9835012345", address: "Phulwari Sharif, Patna, Bihar", exp: "Civil Engineer / Business (10 LPA)", exp_place: "Patna / Dubai", f_1: "Complexion: Fair | Namazi & Deendar | Languages: Urdu, Hindi, English", f_2: "B.Tech Civil Engineering (Aligarh Muslim University)", f_3: "Father: Retired Govt. Officer | Mother: Homemaker | 2 Brothers (1 Doctor, 1 Studying), 1 Sister (Married)", f_4: "Nanihal: Darbhanga | Seeking religious, educated & respectable family" },
    fields: [{ id: "f_1", label: "Maslak, Deen, Height & Complexion", placeholder: "Sunni | Height | Complexion" }, { id: "f_2", label: "Education & Islamic / Modern Studies", placeholder: "Graduation / Engineering / Hafiz" }, { id: "f_3", label: "Family Background (Walid, Walida, Siblings)", placeholder: "Father, Mother, Brothers & Sisters" }, { id: "f_4", label: "Nanihal & Partner Expectations", placeholder: "Nanihal & expectations" }]
  },
  mgirl: {
    enHeader: "☪ BISMILLAH-IR-RAHMAN-IR-RAHIM • NIKAH BIODATA (BRIDE)", hiHeader: "☪ बिस्मिल्लाहिर्रहमानिर्रहीम • निकाह बायोडाटा (दुल्हन)",
    sample: { name: "Ayesha Parveen", sub: "DOB: 15-07-2001 | Height: 5'4\" | Maslak: Sunni", contact: "Father Mobile: +91 9709012345", address: "Sabzibagh, Patna, Bihar", exp: "School Teacher / Homemaker", exp_place: "Patna, Bihar", f_1: "Complexion: Fair | Namazi, Quran Sharif Complete | Cooking & Stitching", f_2: "M.A. English & B.Ed (Patna Women's College)", f_3: "Father: Businessman | Mother: Homemaker | 1 Elder Brother (Engineer), 1 Younger Sister", f_4: "Nanihal: Gaya | Seeking deendar, well-educated & caring family" },
    fields: [{ id: "f_1", label: "Maslak, Deen, Height & Skills", placeholder: "Sunni | Quran | Homemaking" }, { id: "f_2", label: "Education & Qualifications", placeholder: "M.A. / B.Ed / Graduation" }, { id: "f_3", label: "Family Details (Walid, Walida, Siblings)", placeholder: "Father, Mother & Siblings" }, { id: "f_4", label: "Nanihal & Partner Expectations", placeholder: "Nanihal & expectations" }]
  },
  photo: { enHeader: "AI HD MARRIAGE PORTRAIT STUDIO", hiHeader: "AI HD विवाह फोटो स्टूडियो", sample: { name: "Rohan Kumar Singh", sub: "B.Tech • Patna, Bihar", contact: "", address: "", exp: "", exp_place: "", f_1: "", f_2: "", f_3: "", f_4: "" }, fields: [] }
};

function getCurrentPricePaise() { const tpl = templatesByMode[currentMode][currentTplIndex]; return (tpl ? tpl.price : 15) * 100; }

function updateActionButtons() {
  const freeBtn = document.getElementById('freeDlBtn'), unlockBtn = document.getElementById('unlockBtn'), dlGroup = document.getElementById('downloadGroup'), hint = document.getElementById('unlockHint'), title = document.getElementById('previewTitle');
  const tpl = templatesByMode[currentMode][currentTplIndex], isFree = tpl && tpl.price === 0;
  if (isFree) { freeBtn.style.display = 'block'; unlockBtn.style.display = 'none'; dlGroup.style.display = 'none'; title.innerText = "Free Simple Resume (Instant ₹0 PDF)"; hint.innerText = "100% Free format • Select any colored designer template above to unlock HD PDF + JPG"; }
  else if (isPaidUnlocked) { freeBtn.style.display = 'none'; unlockBtn.style.display = 'none'; dlGroup.style.display = 'grid'; title.innerText = "Clean HD Unlocked (Watermark Removed)"; hint.innerText = "Unlocked! Download your clean A4 PDF or WhatsApp-ready HD JPG below:"; }
  else { freeBtn.style.display = 'none'; unlockBtn.style.display = 'block'; dlGroup.style.display = 'none'; title.innerText = `Designer Preview (${tpl.name})`; hint.innerText = "Watermark removed immediately after unlock • Includes both A4 PDF & HD JPG"; }
}

function activateUnlockedUI(msg) { isPaidUnlocked = true; drawPreview(false); updateActionButtons(); if (msg) document.getElementById('unlockHint').innerText = msg; }

function adminFreeUnlock() {
  if (isPaidUnlocked) return alert("Admin Free Mode is already active!");
  const pin = prompt("Enter Admin PIN to unlock free PDF & JPG generation:");
  if (pin === ADMIN_PIN) { activateUnlockedUI("Admin Free Mode Active — Unlimited clean PDF & JPG downloads:"); alert("Admin Free Mode Unlocked! No payment needed."); }
  else if (pin !== null) { alert("Incorrect Admin PIN."); }
}

function setMode(mode, btn) {
  currentMode = mode; currentTplIndex = 0;
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const isPhotoOnly = mode === 'photo';
  document.getElementById('formFieldsWrap').style.display = isPhotoOnly ? 'none' : 'block';
  document.getElementById('voiceBox').style.display = isPhotoOnly ? 'none' : 'block';
  document.getElementById('photoSection').style.display = mode === 'free' ? 'none' : 'block';
  document.getElementById('dynamicFields').innerHTML = modeConfigs[mode].fields.map(f => `<label>${f.label}</label><textarea id="${f.id}" rows="2" placeholder="${f.placeholder}" oninput="onEdit()"></textarea>`).join('');
  renderTemplateChips(); updateActionButtons(); drawPreview(!isPaidUnlocked && mode !== 'free');
}

function renderTemplateChips() {
  const list = templatesByMode[currentMode];
  document.getElementById('templateGrid').innerHTML = list.map((t, i) => `<button type="button" class="tpl-chip ${i === currentTplIndex ? 'active' : ''}" style="${i === currentTplIndex ? 'background:' + t.primary : ''}" onclick="selectTemplate(${i})">${t.name}</button>`).join('');
  document.getElementById('tplBadge').innerText = list[currentTplIndex].name;
}

function selectTemplate(idx) { currentTplIndex = idx; renderTemplateChips(); updateActionButtons(); drawPreview(!isPaidUnlocked && templatesByMode[currentMode][currentTplIndex].price > 0); }
function setPhotoShape(shape, btn) { photoShape = shape; document.querySelectorAll('.tool-btn').forEach(b => { if (!b.classList.contains('tool-ai')) b.classList.remove('active'); }); btn.classList.add('active'); drawPreview(!isPaidUnlocked && currentMode !== 'free'); }
function togglePhotoEnhance(btn) { aiPhotoEnhance = !aiPhotoEnhance; btn.classList.toggle('active', aiPhotoEnhance); btn.innerText = aiPhotoEnhance ? "AI HD Clear: ON" : "AI HD Clear & Glow"; drawPreview(!isPaidUnlocked && currentMode !== 'free'); }

function loadSampleData() {
  const s = modeConfigs[currentMode].sample;
  ['name','sub','contact','address','exp','exp_place'].forEach(k => document.getElementById('f_' + k).value = s[k]);
  ['f_1','f_2','f_3','f_4'].forEach(id => { if (document.getElementById(id)) document.getElementById(id).value = s[id]; });
  drawPreview(!isPaidUnlocked && currentMode !== 'free');
}

async function saveDraftByMobile() {
  const mobile = prompt("Enter your 10-digit Mobile Number to save for 24 hours (only your mobile number can open it):");
  if (!mobile || mobile.replace(/\D/g, '').length < 10) return alert("Enter a valid 10-digit mobile number.");
  const cleanMob = mobile.replace(/\D/g, '').slice(-10); savedCustomerMobile = cleanMob;
  const payload = { savedAt: Date.now(), paid: isPaidUnlocked, mode: currentMode, tplIndex: currentTplIndex, photoShape, aiPhotoEnhance, photo: userPhotoDataUrl || '', name: document.getElementById('f_name').value, sub: document.getElementById('f_sub').value, contact: document.getElementById('f_contact').value, address: document.getElementById('f_address').value, exp: document.getElementById('f_exp').value, exp_place: document.getElementById('f_exp_place').value, f_1: document.getElementById('f_1')?.value || '', f_2: document.getElementById('f_2')?.value || '', f_3: document.getElementById('f_3')?.value || '', f_4: document.getElementById('f_4')?.value || '' };
  localStorage.setItem('rw_draft_' + cleanMob, JSON.stringify(payload));
  try { await fetch('/api/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save_draft', mobile: cleanMob, payload }) }); } catch (e) {}
  alert("Saved securely under Mobile: " + cleanMob + "\n• Only your mobile number can open this draft.\n• Automatically deleted from server after 24 hours.");
}

async function loadDraftByMobile() {
  const mobile = prompt("Enter your 10-digit Mobile Number to open your saved draft:");
  if (!mobile) return;
  const cleanMob = mobile.replace(/\D/g, '').slice(-10); savedCustomerMobile = cleanMob;
  let data = null, hrsLeft = 24;
  try {
    const res = await fetch('/api/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'load_draft', mobile: cleanMob }) });
    const cloud = await res.json();
    if (cloud.found && cloud.data) { data = cloud.data; hrsLeft = cloud.hoursLeft || 24; }
  } catch (e) {}
  if (!data) {
    const raw = localStorage.getItem('rw_draft_' + cleanMob);
    if (raw) { const local = JSON.parse(raw); if (Date.now() - local.savedAt <= 86400000) data = local; else localStorage.removeItem('rw_draft_' + cleanMob); }
  }
  if (!data) return alert("No active draft found for " + cleanMob + " (auto-deleted after 24 hours).");
  setMode(data.mode || 'free', document.querySelector(`.mode-${data.mode || 'free'}`));
  selectTemplate(data.tplIndex || 0);
  ['name','sub','contact','address','exp','exp_place'].forEach(k => document.getElementById('f_' + k).value = data[k] || '');
  ['f_1','f_2','f_3','f_4'].forEach(id => { if (document.getElementById(id)) document.getElementById(id).value = data[id] || ''; });
  if (data.photo) {
    userPhotoDataUrl = data.photo;
    const img = new Image();
    img.onload = function() { const c = document.createElement('canvas'); c.width = 300; c.height = 300; c.getContext('2d').drawImage(img, 0, 0, 300, 300); userPhoto = c; drawPreview(!isPaidUnlocked && currentMode !== 'free'); };
    img.src = data.photo;
  }
  if (data.paid) activateUnlockedUI("Unlocked! Download clean PDF or JPG below:");
  else { updateActionButtons(); drawPreview(!isPaidUnlocked && currentMode !== 'free'); }
  alert(`Draft loaded for ${cleanMob} (${hrsLeft} hrs left before auto-delete).`);
}

function handlePhoto(e) {
  const file = (e.target.files || [])[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() { const c = document.createElement('canvas'); c.width = 300; c.height = 300; c.getContext('2d').drawImage(img, 0, 0, 300, 300); userPhoto = c; userPhotoDataUrl = c.toDataURL('image/jpeg', 0.78); drawPreview(!isPaidUnlocked && currentMode !== 'free'); };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return alert("Open in Google Chrome for voice typing.");
  const rec = new SpeechRecognition(); rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const btn = document.getElementById('micBtn'); btn.classList.add('listening'); btn.innerText = "Sun Raha Hoon... Boliye!";
  rec.onresult = async (event) => {
    const spoken = event.results[0][0].transcript;
    document.getElementById('voiceStatus').innerText = "AI Sorting: \"" + spoken + "\"";
    try {
      const res = await fetch('/api/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'parse_voice', text: spoken, mode: currentMode }) });
      const data = await res.json();
      ['name','sub','contact','address','exp','exp_place'].forEach(k => { if (data[k]) document.getElementById('f_' + k).value = data[k]; });
      ['f_1','f_2','f_3','f_4'].forEach(id => { if (data[id] && document.getElementById(id)) document.getElementById(id).value = data[id]; });
      document.getElementById('voiceStatus').innerText = "Auto-filled!";
    } catch (err) { if (document.getElementById('f_1')) document.getElementById('f_1').value = spoken; }
    drawPreview(!isPaidUnlocked && currentMode !== 'free');
  };
  rec.onend = () => { btn.classList.remove('listening'); btn.innerText = "Bol Kar AI Se Bharein (Hindi / English)"; };
  rec.start();
}

function onEdit() { clearTimeout(drawTimer); drawTimer = setTimeout(() => drawPreview(!isPaidUnlocked && currentMode !== 'free'), 220); }

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) { ctx.fillText(line, x, y); line = words[n] + ' '; y += lineHeight; }
    else { line = testLine; }
  }
  ctx.fillText(line, x, y);
  return y + lineHeight;
}

function drawSacredBackground(ctx, w, h, motif, color) {
  if (motif === 'none') return;
  ctx.save(); ctx.translate(w / 2, h / 2 + 20); ctx.strokeStyle = color + "18"; ctx.fillStyle = color + "14"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 125, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 108, 0, Math.PI * 2); ctx.stroke();
  ctx.font = "bold 92px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(motif === 'hindu' ? "卐" : "☪", 0, 4); ctx.restore();
}

function drawPreview(withWatermark) {
  const canvas = document.getElementById('previewCanvas'), ctx = canvas.getContext('2d'), cfg = modeConfigs[currentMode], tpl = templatesByMode[currentMode][currentTplIndex];
  const headerTitle = lang === 'hi' ? cfg.hiHeader : cfg.enHeader;
  ctx.fillStyle = tpl.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (currentMode === 'photo') {
    ctx.strokeStyle = tpl.primary; ctx.lineWidth = 10; ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
    ctx.fillStyle = tpl.primary; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText(headerTitle, canvas.width / 2, 48);
    const px = 90, py = 85, size = 280;
    if (userPhoto) {
      ctx.save();
      if (aiPhotoEnhance) ctx.filter = "contrast(1.12) brightness(1.07) saturate(1.15)";
      if (photoShape === 'circle') { ctx.beginPath(); ctx.arc(px + size / 2, py + size / 2, size / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip(); }
      ctx.drawImage(userPhoto, px, py, size, size); ctx.restore();
    } else {
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(px, py, size, size); ctx.fillStyle = "#334155"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("Upload Photo Above for AI HD Marriage Portrait", canvas.width / 2, py + 140);
    }
    ctx.fillStyle = tpl.primary; ctx.font = "bold 20px sans-serif"; ctx.fillText(document.getElementById('f_name').value || "YOUR FULL NAME", canvas.width / 2, 415);
    ctx.font = "14px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText(document.getElementById('f_sub').value || "Marriage Portrait • ResumeWala.in", canvas.width / 2, 442);
    if (withWatermark) {
      ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(-Math.PI / 5); ctx.fillStyle = "rgba(220, 38, 38, 0.30)"; ctx.font = "bold 22px sans-serif";
      for (let wy = -260; wy <= 260; wy += 68) ctx.fillText("AI PHOTO PREVIEW • UNLOCK HD", 0, wy);
      ctx.restore();
    }
    return;
  }

  if (currentMode === 'free') {
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5; ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
    ctx.fillStyle = "#111827"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText(headerTitle, canvas.width / 2, 46);
    ctx.beginPath(); ctx.moveTo(28, 56); ctx.lineTo(canvas.width - 28, 56); ctx.strokeStyle = "#111827"; ctx.stroke();
    ctx.textAlign = "left"; ctx.font = "bold 19px sans-serif"; ctx.fillText(document.getElementById('f_name').value || "YOUR FULL NAME", 28, 84);
    ctx.font = "12px sans-serif"; ctx.fillStyle = "#374151";
    ctx.fillText(document.getElementById('f_sub').value || cfg.sample.sub, 28, 104);
    ctx.fillText(document.getElementById('f_contact').value || cfg.sample.contact, 28, 122);
    ctx.fillText(document.getElementById('f_address').value || cfg.sample.address, 28, 140);
    const expVal = document.getElementById('f_exp').value || cfg.sample.exp, expPlace = document.getElementById('f_exp_place').value || cfg.sample.exp_place;
    ctx.fillText(`Experience: ${expVal} (${expPlace})`, 28, 158);
    let y = 186;
    cfg.fields.forEach(f => {
      ctx.fillStyle = "#111827"; ctx.font = "bold 11.5px sans-serif"; ctx.fillText(f.label.toUpperCase(), 28, y);
      ctx.beginPath(); ctx.moveTo(28, y + 4); ctx.lineTo(canvas.width - 28, y + 4); ctx.strokeStyle = "#d1d5db"; ctx.stroke();
      y += 19; ctx.fillStyle = "#1f2937"; ctx.font = "12px sans-serif";
      y = wrapText(ctx, document.getElementById(f.id)?.value || f.placeholder, 28, y, canvas.width - 56, 16) + 15;
    });
    ctx.fillStyle = "#9ca3af"; ctx.font = "10px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Generated Free at ResumeWala.in", canvas.width / 2, canvas.height - 26);
    return;
  }

  drawSacredBackground(ctx, canvas.width, canvas.height, tpl.motif, tpl.primary);
  ctx.strokeStyle = tpl.primary; ctx.lineWidth = tpl.border; ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  if (tpl.layout === 'royal' || tpl.layout === 'double') { ctx.lineWidth = 1.5; ctx.strokeRect(19, 19, canvas.width - 38, canvas.height - 38); }
  let leftX = 28, contentW = canvas.width - 56;
  if (tpl.layout === 'sidebar') { ctx.fillStyle = tpl.primary + "16"; ctx.fillRect(14, 58, 130, canvas.height - 72); }
  ctx.fillStyle = tpl.primary; ctx.fillRect(12, 12, canvas.width - 24, 46);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 13.5px sans-serif"; ctx.textAlign = "center"; ctx.fillText(headerTitle, canvas.width / 2, 40);

  if (userPhoto) {
    ctx.save();
    if (aiPhotoEnhance) ctx.filter = "contrast(1.12) brightness(1.07) saturate(1.14)";
    const px = canvas.width - 114, py = 70, size = 84;
    if (photoShape === 'circle') { ctx.beginPath(); ctx.arc(px + size / 2, py + size / 2, size / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip(); }
    ctx.drawImage(userPhoto, px, py, size, size); ctx.restore();
    ctx.strokeStyle = tpl.primary; ctx.lineWidth = 2;
    if (photoShape === 'circle') { ctx.beginPath(); ctx.arc(px + size / 2, py + size / 2, size / 2, 0, Math.PI * 2); ctx.stroke(); }
    else { ctx.strokeRect(px, py, size, size); }
  }

  ctx.textAlign = "left"; ctx.fillStyle = "#0f172a"; ctx.font = "bold 19px sans-serif";
  ctx.fillText(document.getElementById('f_name').value || "YOUR FULL NAME", leftX, 88);
  ctx.fillStyle = tpl.primary; ctx.font = "bold 11.5px sans-serif";
  ctx.fillText(document.getElementById('f_sub').value || cfg.sample.sub, leftX, 107);
  ctx.font = "11.5px sans-serif"; ctx.fillStyle = "#334155";
  ctx.fillText(document.getElementById('f_contact').value || cfg.sample.contact, leftX, 125);
  ctx.fillText(document.getElementById('f_address').value || cfg.sample.address, leftX, 142);
  const expVal = document.getElementById('f_exp').value || cfg.sample.exp, expPlace = document.getElementById('f_exp_place').value || cfg.sample.exp_place;
  ctx.fillStyle = "#0f172a"; ctx.font = "bold 11.5px sans-serif";
  ctx.fillText(`${expVal} | ${expPlace}`, leftX, 160);
  ctx.strokeStyle = tpl.primary + "55"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(leftX, 172); ctx.lineTo(canvas.width - 28, 172); ctx.stroke();

  let y = 194;
  cfg.fields.forEach(f => {
    ctx.fillStyle = tpl.primary; ctx.font = "bold 11.5px sans-serif"; ctx.fillText("▸ " + f.label.toUpperCase(), leftX, y);
    y += 16; ctx.fillStyle = "#1e293b"; ctx.font = "12px sans-serif";
    y = wrapText(ctx, document.getElementById(f.id)?.value || f.placeholder, leftX + 6, y, contentW - 8, 16) + 14;
  });

  if (withWatermark) {
    ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(-Math.PI / 5);
    ctx.fillStyle = "rgba(220, 38, 38, 0.28)"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
    for (let wy = -280; wy <= 280; wy += 64) ctx.fillText("SAMPLE PREVIEW • UNLOCK FOR CLEAN HD", 0, wy);
    ctx.restore();
  }
}

async function unlockCleanFiles() {
  if (isPaidUnlocked) { activateUnlockedUI("Admin Free Mode Active — Unlimited clean PDF & JPG downloads:"); return; }
  const orderRes = await fetch('/api/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create_order', amount: getCurrentPricePaise() }) });
  const order = await orderRes.json();
  const prefillPhone = savedCustomerMobile || (document.getElementById('f_contact').value.replace(/\D/g, '').slice(-10));
  new Razorpay({
    key: order.key_id, amount: order.amount, currency: "INR", name: "ResumeWala.in", description: "Clean HD PDF & JPG Unlock", order_id: order.id,
    prefill: { contact: prefillPhone.length === 10 ? prefillPhone : '' },
    handler: async function (response) {
      const verifyRes = await fetch('/api/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verify_payment', ...response }) });
      const result = await verifyRes.json();
      if (result.verified) activateUnlockedUI("Unlocked! Download your clean A4 PDF or HD JPG below:");
      else alert("Verification issue. Save Payment ID: " + response.razorpay_payment_id);
    },
    theme: { color: "#4f46e5" }
  }).open();
}

function downloadCleanPDF() {
  drawPreview(false);
  const canvas = document.getElementById('previewCanvas'), imgData = canvas.toDataURL('image/jpeg', 1.0), { jsPDF } = window.jspdf, pdf = new jsPDF('p', 'mm', 'a4');
  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  pdf.save(`${currentMode}-ResumeWala.pdf`);
}

function downloadCleanJPG() {
  drawPreview(false);
  const canvas = document.getElementById('previewCanvas'),
link = document.createElement('a');
link.download = ${currentMode}-ResumeWala.jpg; link.href = canvas.toDataURL('image/jpeg', 0.96); link.click();
}
const params = new URLSearchParams(window.location.search), urlMode = params.get('mode'), activeMode = modeConfigs[urlMode] ? urlMode : 'free';
setMode(activeMode, document.querySelector(.mode-${activeMode}));
if (params.get('admin') === '1') adminFreeUnlock();</Section>

<Section>
<Heading level="2">3. File 3: api/process.js</Heading>

1. Open `api/process.js` in GitHub, press **Ctrl + A**, and press **Backspace** [0.1.3, 0.1.58].
2. Copy and paste this complete backend code and click **Commit changes** [0.1.58]:

```javascript
import crypto from 'crypto';

export default async function handler(req, res) {
if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
const { action } = req.body;
if (action === 'save_draft') {
const { mobile, payload } = req.body;
const cleanMob = String(mobile || '').replace(/\D/g, '').slice(-10);
if (cleanMob.length !== 10) return res.status(400).json({ error: 'Invalid 10-digit mobile' });
const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
if (!kvUrl || !kvToken) return res.status(200).json({ saved: true, localOnly: true });
await fetch(${kvUrl}/set/rw_draft_${cleanMob}?EX=86400, {
method: 'POST',
headers: { Authorization: Bearer ${kvToken}, 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
return res.status(200).json({ saved: true, expiresInHours: 24 });
}
if (action === 'load_draft') {
const cleanMob = String(req.body.mobile || '').replace(/\D/g, '').slice(-10);
if (cleanMob.length !== 10) return res.status(400).json({ error: 'Invalid 10-digit mobile' });
const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
if (!kvUrl || !kvToken) return res.status(200).json({ found: false, localOnly: true });
const getRes = await fetch(${kvUrl}/get/rw_draft_${cleanMob}, {
headers: { Authorization: Bearer ${kvToken} }
});
const getData = await getRes.json();
if (!getData || !getData.result) return res.status(200).json({ found: false });
const ttlRes = await fetch(${kvUrl}/ttl/rw_draft_${cleanMob}, {
headers: { Authorization: Bearer ${kvToken} }
});
const ttlData = await ttlRes.json();
const parsed = typeof getData.result === 'string' ? JSON.parse(getData.result) : getData.result;
return res.status(200).json({
found: true,
data: parsed,
hoursLeft: Math.max(1, Math.ceil((ttlData.result || 3600) / 3600))
});
}
if (action === 'parse_voice') {
const { text, mode } = req.body;
const prompt = Extract resume/biodata details from this spoken Hindi/English text: "${text}" for mode "${mode}". Return ONLY valid JSON with keys: name, sub, contact, address, exp, exp_place, f_1, f_2, f_3, f_4. Leave unknown fields as empty string "".;
const geminiUrl = https://googleapis.com{process.env.GEMINI_API_KEY};
const geminiRes = await fetch(geminiUrl, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
});
const data = await geminiRes.json();
const firstCand = (data.candidates || []) [0] || {};
const firstPart = ((firstCand.content || {}).parts || []) [0] || {};
const raw = firstPart.text || '{}';
const cleanJson = raw.replace(/json|/g, '').trim();
return res.status(200).json(JSON.parse(cleanJson));
}
if (action === 'create_order') {
const allowedAmounts = [1000, 1500, 2000, 2500, 3000, 3500];
const amount = allowedAmounts.includes(Number(req.body.amount)) ? Number(req.body.amount) : 1500;
const auth = Buffer.from(${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}).toString('base64');
const orderRes = await fetch('razorpay.com', {
method: 'POST',
headers: { Authorization: Basic ${auth}, 'Content-Type': 'application/json' },
body: JSON.stringify({ amount, currency: 'INR', receipt: rcpt_${Date.now()} })
});
const order = await orderRes.json();
return res.status(200).json({ ...order, key_id: process.env.RAZORPAY_KEY_ID });
}
if (action === 'verify_payment') {
const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
const expected = crypto
.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
.update(${razorpay_order_id}|${razorpay_payment_id})
.digest('hex');
return res.status(200).json({ verified: expected === razorpay_signature });
}
return res.status(400).json({ error: 'Invalid action' });
}
</Section>

<FollowUp>
Once all three files are committed on GitHub, refresh **resumewala-seven.vercel.app** and let me know if you want help **connecting your custom `.in` domain** or **testing any button**!
</FollowUp>
function downloadCleanJPG() {
  drawPreview(false);
  const canvas = document.getElementById('previewCanvas'), link = document.createElement('a');
  link.download = `${currentMode}-ResumeWala.jpg`;
  link.href = canvas.toDataURL('image/jpeg', 0.96);
  link.click();
}

const params = new URLSearchParams(window.location.search), urlMode = params.get('mode'), activeMode = modeConfigs[urlMode] ? urlMode : 'free';
setMode(activeMode, document.querySelector(`.mode-${activeMode}`));
if (params.get('admin') === '1') adminFreeUnlock();
