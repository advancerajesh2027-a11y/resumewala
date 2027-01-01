(function loadExternalLibs() {
  const s1 = document.createElement('script');
  s1.src = 'https://' + 'razorpay.com';
  document.head.appendChild(s1);
  const s2 = document.createElement('script');
  s2.src = 'https://' + 'cloudflare.com';
  document.head.appendChild(s2);
})();

let lang = 'en', currentMode = 'free', currentTplIndex = 0, photoShape = 'square', aiPhotoEnhance = true;
let userPhoto = null, userPhotoDataUrl = null, savedCustomerMobile = '', isPaidUnlocked = false, drawTimer = null;
const ADMIN_PIN = '8434';

const i18n = {
  en: { lblName: "Full Name", lblSub: "Subtitle / Father's Name / Gotra", lblContact: "Mobile & Email", lblAddress: "Full Address", lblExp: "Work Experience / Occupation", lblExpPlace: "Work Place / Company / Posting City", lblPhoto: "Upload Photo (Auto AI Cutout + 60 Studio Backdrops)" },
  hi: { lblName: "पूरा नाम (Full Name)", lblSub: "पिता का नाम / पद / गोत्र", lblContact: "मोबाइल नंबर और ईमेल", lblAddress: "पूरा पता (गाँव/मोहल्ला, जिला, राज्य)", lblExp: "कार्य अनुभव / नौकरी या व्यवसाय", lblExpPlace: "कार्य स्थल / ऑफिस / शहर का नाम", lblPhoto: "फोटो अपलोड करें (AI कटआउट व 60 स्टूडियो बैकग्राउंड)" }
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
    out.push({ name: `#${i + 1} ${p.label}`, primary: p.primary, bg: p.bg, accent: p.accent || p.primary, style: p.style || 'solid', layout, price, motif, border: price >= 30 ? 9 : price >= 20 ? 6 : price > 0 ? 3 : 1 });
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

function build60StudioBackdrops() {
  const themes = [
    { label: "Blue Curtain & Tile", primary: "#1d4ed8", bg: "#dbeafe", accent: "#4338ca", style: "blue_tile_room" },
    { label: "Waterfall Garden", primary: "#047857", bg: "#dcfce7", accent: "#0284c7", style: "waterfall_garden" },
    { label: "Moonlight Night Lawn", primary: "#1e3a8a", bg: "#e0e7ff", accent: "#0f172a", style: "moonlight_lawn" },
    { label: "Neon Fairy Ring", primary: "#b45309", bg: "#fef3c7", accent: "#f59e0b", style: "neon_ring" },
    { label: "Brick & Lanterns", primary: "#9a3412", bg: "#ffedd5", accent: "#1e293b", style: "brick_lantern" },
    { label: "Floral Pink Curtain", primary: "#9f1239", bg: "#fce7f3", accent: "#f43f5e", style: "floral_curtain" },
    { label: "Royal Palace Arch", primary: "#92400e", bg: "#fef3c7", accent: "#d97706", style: "palace_arch" },
    { label: "DSLR Color Bokeh", primary: "#6d28d9", bg: "#f3e8ff", accent: "#db2777", style: "dslr_bokeh" },
    { label: "Heart Flower Bridge", primary: "#be185d", bg: "#fdf2f8", accent: "#0284c7", style: "heart_bridge" },
    { label: "Taj Marble Garden", primary: "#0f766e", bg: "#f0fdfa", accent: "#0369a1", style: "palace_arch" },
    { label: "Red Velvet Mandap", primary: "#b91c1c", bg: "#fef2f2", accent: "#f59e0b", style: "floral_curtain" },
    { label: "Emerald Nikah Hall", primary: "#065f46", bg: "#ecfdf5", accent: "#10b981", style: "blue_tile_room" },
    { label: "Sunset Lake Pier", primary: "#c2410c", bg: "#fff7ed", accent: "#ea580c", style: "waterfall_garden" },
    { label: "Peacock Royal Wall", primary: "#1e40af", bg: "#eff6ff", accent: "#0d9488", style: "blue_tile_room" },
    { label: "Marigold Haldi Stage", primary: "#d97706", bg: "#fffbeb", accent: "#ea580c", style: "floral_curtain" },
    { label: "Lavender Mist Studio", primary: "#7e22ce", bg: "#faf5ff", accent: "#a855f7", style: "dslr_bokeh" },
    { label: "Rose Gold Chandelier", primary: "#be123c", bg: "#fff1f2", accent: "#f43f5e", style: "neon_ring" },
    { label: "Starry Eid Courtyard", primary: "#115e59", bg: "#f0fdfa", accent: "#0f172a", style: "moonlight_lawn" },
    { label: "Studio Passport Blue", primary: "#1d4ed8", bg: "#dbeafe", accent: "#2563eb", style: "studio_gradient" },
    { label: "Clean White Passport", primary: "#0f172a", bg: "#ffffff", accent: "#e2e8f0", style: "solid" }
  ];
  const variants = ["Classic", "Royal", "HD Glow"];
  const prices = [15, 20, 25];
  const list = [];
  for (let i = 0; i < 60; i++) {
    const t = themes[i % themes.length];
    const v = variants[Math.floor(i / themes.length)];
    list.push({
      name: `#${i + 1} ${t.label} (${v})`,
      primary: t.primary,
      bg: t.bg,
      accent: t.accent,
      style: t.style,
      layout: "portrait",
      price: prices[i % prices.length],
      motif: "portrait",
      border: 8
    });
  }
  return list;
}

const templatesByMode = {
  free: buildTemplates(4, [{ label: "Plain B&W", primary: "#111827", bg: "#ffffff" }, { label: "Clean Slate", primary: "#334155", bg: "#ffffff" }, { label: "Simple Line", primary: "#1f2937", bg: "#f8fafc" }, { label: "Classic Box", primary: "#0f172a", bg: "#ffffff" }], ["plain"], [0], "none"),
  job: buildTemplates(45, jobPalettes, ["sidebar", "banner", "double", "classic"], [10, 15, 15, 20, 20], "none"),
  cv: buildTemplates(40, jobPalettes, ["classic", "double", "banner", "sidebar"], [15, 15, 20, 25], "none"),
  hboy: buildTemplates(25, hinduBoyPalettes, ["royal", "double"], [20, 25, 30, 35], "hindu"),
  hgirl: buildTemplates(25, hinduGirlPalettes, ["royal", "double"], [20, 25, 30, 35], "hindu"),
  mboy: buildTemplates(15, muslimBoyPalettes, ["royal", "double"], [20, 25, 30, 35], "muslim"),
  mgirl: buildTemplates(15, muslimGirlPalettes, ["royal", "double"], [20, 25, 30, 35], "muslim"),
  photo: build60StudioBackdrops()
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
  photo: { enHeader: "AI HD MARRIAGE STUDIO PORTRAIT (60 BACKDROPS)", hiHeader: "AI HD विवाह स्टूडियो फोटो (60 बैकग्राउंड)", sample: { name: "Ananya Kumari", sub: "M.Com • Patna, Bihar", contact: "", address: "", exp: "", exp_place: "", f_1: "", f_2: "", f_3: "", f_4: "" }, fields: [] }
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
    img.onload = function() { const c = document.createElement('canvas'); c.width = 360; c.height = 360; c.getContext('2d').drawImage(img, 0, 0, 360, 360); userPhoto = c; drawPreview(!isPaidUnlocked && currentMode !== 'free'); };
    img.src = data.photo;
  }
  if (data.paid) activateUnlockedUI("Unlocked! Download clean PDF or JPG below:");
  else { updateActionButtons(); drawPreview(!isPaidUnlocked && currentMode !== 'free'); }
  alert(`Draft loaded for ${cleanMob} (${hrsLeft} hrs left before auto-delete).`);
}

function removePlainBackground(canvas) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height, imgData = ctx.getImageData(0, 0, w, h), d = imgData.data;
  const corners = [[0,0],[w-1,0],[0,h-1],[w-1,h-1],[Math.floor(w/2),0]];
  let br = 0, bg = 0, bb = 0;
  corners.forEach(([x,y]) => { const idx = (y * w + x) * 4; br += d[idx]; bg += d[idx+1]; bb += d[idx+2]; });
  br /= corners.length; bg /= corners.length; bb /= corners.length;
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.hypot(d[i] - br, d[i+1] - bg, d[i+2] - bb);
    if (dist < 44) d[i+3] = 0;
    else if (dist < 62) d[i+3] = Math.round(((dist - 44) / 18) * 255);
  }
  ctx.putImageData(imgData, 0, 0);
}

function handlePhoto(e) {
  const file = (e.target.files || [])[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const c = document.createElement('canvas');
      c.width = 360; c.height = 360;
      c.getContext('2d').drawImage(img, 0, 0, 360, 360);
      removePlainBackground(c);
      userPhoto = c;
      userPhotoDataUrl = c.toDataURL('image/png');
      drawPreview(!isPaidUnlocked && currentMode !== 'free');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function drawStudioBackdrop(ctx, px, py, size, style, primary, bg, accent) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, size, size);
  ctx.clip();

  if (style === 'blue_tile_room') {
    const wallGrad = ctx.createLinearGradient(px, py, px + size, py + size * 0.72);
    wallGrad.addColorStop(0, accent || "#4338ca"); wallGrad.addColorStop(1, bg || "#93c5fd");
    ctx.fillStyle = wallGrad; ctx.fillRect(px, py, size, size * 0.72);
    const floorY = py + size * 0.72;
    ctx.fillStyle = primary; ctx.fillRect(px, floorY, size, size * 0.28);
    ctx.strokeStyle = "#ffffffaa"; ctx.lineWidth = 1;
    for (let r = 0; r < 5; r++) {
      const y = floorY + (r * size * 0.056);
      ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + size, y); ctx.stroke();
    }
    for (let c = -2; c <= 10; c++) {
      ctx.beginPath(); ctx.moveTo(px + c * (size / 8), floorY); ctx.lineTo(px + (c - 1) * (size / 6), py + size); ctx.stroke();
    }
    ctx.fillStyle = primary;
    for (let d = 0; d < 4; d++) { ctx.beginPath(); ctx.ellipse(px + d * 14 + 7, py + size * 0.36, 9, size * 0.36, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    [[0.82, 0.16, 14], [0.88, 0.24, 9], [0.76, 0.22, 7]].forEach(([rx, ry, r]) => { ctx.beginPath(); ctx.arc(px + size * rx, py + size * ry, r, 0, Math.PI * 2); ctx.fill(); });
  } else if (style === 'waterfall_garden') {
    const sky = ctx.createLinearGradient(px, py, px, py + size * 0.65);
    sky.addColorStop(0, accent || "#38bdf8"); sky.addColorStop(1, "#bae6fd");
    ctx.fillStyle = sky; ctx.fillRect(px, py, size, size * 0.65);
    ctx.fillStyle = primary; ctx.beginPath(); ctx.arc(px + size * 0.2, py + size * 0.48, size * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + size * 0.82, py + size * 0.48, size * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e0f2fe"; ctx.fillRect(px + size * 0.36, py + size * 0.25, size * 0.28, size * 0.42);
    ctx.fillStyle = "#16a34a"; ctx.fillRect(px, py + size * 0.65, size, size * 0.35);
    const blooms = ["#f43f5e", "#facc15", "#fb7185", "#f97316"];
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = blooms[i % blooms.length];
      ctx.beginPath(); ctx.arc(px + ((i * 37) % size), py + size * 0.68 + ((i * 19) % (size * 0.28)), 6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (style === 'moonlight_lawn') {
    const night = ctx.createLinearGradient(px, py, px, py + size * 0.68);
    night.addColorStop(0, accent || "#0f172a"); night.addColorStop(1, primary);
    ctx.fillStyle = night; ctx.fillRect(px, py, size, size * 0.68);
    ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(px + size * 0.22, py + size * 0.2, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accent || "#132347"; ctx.beginPath(); ctx.arc(px + size * 0.25, py + size * 0.18, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#15803d"; ctx.fillRect(px, py + size * 0.68, size, size * 0.32);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#facc15" : "#fb923c";
      ctx.beginPath(); ctx.arc(px + (i * size) / 21, py + size * 0.68, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (style === 'neon_ring') {
    ctx.fillStyle = "#1c1917"; ctx.fillRect(px, py, size, size);
    ctx.fillStyle = "#451a03"; ctx.fillRect(px, py + size * 0.72, size, size * 0.28);
    ctx.strokeStyle = "#fde047"; ctx.shadowColor = accent || "#f59e0b"; ctx.shadowBlur = 14; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px + size / 2, py + size * 0.45, size * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
  } else if (style === 'brick_lantern') {
    ctx.fillStyle = accent || "#1e293b"; ctx.fillRect(px, py, size, size);
    ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.5;
    for (let y = py; y < py + size * 0.75; y += 16) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + size, y); ctx.stroke(); }
    ctx.fillStyle = "#334155"; ctx.fillRect(px, py + size * 0.75, size, size * 0.25);
    [[0.18, 0.22], [0.82, 0.22], [0.16, 0.72], [0.84, 0.72]].forEach(([lx, ly]) => {
      ctx.fillStyle = "rgba(253, 224, 71, 0.35)"; ctx.beginPath(); ctx.arc(px + size * lx, py + size * ly, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(px + size * lx, py + size * ly, 5, 0, Math.PI * 2); ctx.fill();
    });
  } else if (style === 'dslr_bokeh') {
    const bGrad = ctx.createLinearGradient(px, py, px + size, py + size);
    bGrad.addColorStop(0, primary); bGrad.addColorStop(0.5, accent || "#db2777"); bGrad.addColorStop(1, "#7c3aed");
    ctx.fillStyle = bGrad; ctx.fillRect(px, py, size, size);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath(); ctx.arc(px + ((i * 59) % size), py + ((i * 83) % size), 10 + (i % 4) * 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (style === 'heart_bridge') {
    const sky = ctx.createLinearGradient(px, py, px, py + size * 0.7);
    sky.addColorStop(0, accent || "#0284c7"); sky.addColorStop(1, "#bae6fd");
    ctx.fillStyle = sky; ctx.fillRect(px, py, size, size * 0.7);
    ctx.fillStyle = "#78350f"; ctx.fillRect(px, py + size * 0.7, size, size * 0.3);
    ctx.strokeStyle = primary; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(px + size * 0.38, py + size * 0.38, size * 0.16, Math.PI, 0); ctx.arc(px + size * 0.62, py + size * 0.38, size * 0.16, Math.PI, 0); ctx.stroke();
  } else {
    const grad = ctx.createRadialGradient(px + size / 2, py + size * 0.45, 20, px + size / 2, py + size / 2, size * 0.75);
    grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.55, bg); grad.addColorStop(1, primary);
    ctx.fillStyle = grad; ctx.fillRect(px, py, size, size);
    if (style === 'floral_curtain') {
      const petals = ["#f43f5e", "#fb7185", "#fda4af", "#f59e0b", "#fef08a"];
      for (let i = 0; i < 36; i++) {
        const angle = (i / 36) * Math.PI;
        ctx.fillStyle = petals[i % petals.length] + "cc";
        ctx.beginPath(); ctx.arc(px + size / 2 - Math.cos(angle) * (size * 0.45), py + size * 0.4 - Math.sin(angle) * (size * 0.34), 9, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'palace_arch') {
      ctx.strokeStyle = primary + "77"; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(px + size / 2, py + size * 0.48, size * 0.36, Math.PI, 0); ctx.stroke();
    }
  }
  ctx.restore();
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
    const px = 80, py = 76, size = 300;
    ctx.save();
    if (photoShape === 'circle') { ctx.beginPath(); ctx.arc(px + size / 2, py + size / 2, size / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip(); }
    drawStudioBackdrop(ctx, px, py, size, tpl.style, tpl.primary, tpl.bg, tpl.accent);
    if (userPhoto) {
      if (aiPhotoEnhance) ctx.filter = "contrast(1.12) brightness(1.07) saturate(1.15)";
      ctx.drawImage(userPhoto, px, py, size, size);
    } else {
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("Upload Photo Above for AI Studio Cutout", canvas.width / 2, py + 150);
    }
    ctx.restore();
    ctx.strokeStyle = tpl.primary; ctx.lineWidth = 3;
    if (photoShape === 'circle') { ctx.beginPath(); ctx.arc(px + size / 2, py + size / 2, size / 2, 0, Math.PI * 2); ctx.stroke(); }
    else { ctx.strokeRect(px, py, size, size); }
    ctx.fillStyle = tpl.primary; ctx.font = "bold 20px sans-serif"; ctx.fillText(document.getElementById('f_name').value || "STUDIO MARRIAGE PORTRAIT", canvas.width / 2, 420);
    ctx.font = "14px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText(tpl.name + " • ResumeWala.in", canvas.width / 2, 446);
    if (withWatermark) {
      ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(-Math.PI / 5); ctx.fillStyle = "rgba(220, 38, 38, 0.30)"; ctx.font = "bold 22px sans-serif";
      for (let wy = -260; wy <= 260; wy += 68) ctx.fillText("AI STUDIO PREVIEW • UNLOCK HD", 0, wy);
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
      const val = document.getElementById(f.id) ? document.getElementById(f.id).value : '';
      y = wrapText(ctx, val || f.placeholder, 28, y, canvas.width - 56, 16) + 15;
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
    const px = canvas.width - 114, py = 70, size = 84;
    if (photoShape === 'circle') { ctx.beginPath(); ctx.arc(px + size / 2, py + size / 2, size / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip(); }
    drawStudioBackdrop(ctx, px, py, size, tpl.motif !== 'none' ? 'floral_curtain' : 'blue_tile_room', tpl.primary, tpl.bg, tpl.primary);
    if (aiPhotoEnhance) ctx.filter = "contrast(1.12) brightness(1.07) saturate(1.14)";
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
    const val = document.getElementById(f.id) ? document.getElementById(f.id).value : '';
    y = wrapText(ctx, val || f.placeholder, leftX + 6, y, contentW - 8, 16) + 14;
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
  if (!window.Razorpay) return alert("Payment gateway is still loading—please try again in 2 seconds.");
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
  const canvas = document.getElementById('previewCanvas');
  const imgData = canvas.toDataURL('image/jpeg', 1.0);
  if (window.jspdf && window.jspdf.jsPDF) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
    pdf.save(`${currentMode}-ResumeWala.pdf`);
  } else {
    const link = document.createElement('a');
    link.download = `${currentMode}-ResumeWala.jpg`;
    link.href = imgData;
    link.click();
  }
}

function downloadCleanJPG() {
  drawPreview(false);
  const canvas = document.getElementById('previewCanvas');
  const link = document.createElement('a');
  link.download = `${currentMode}-ResumeWala.jpg`;
  link.href = canvas.toDataURL('image/jpeg', 0.96);
  link.click();
}

const params = new URLSearchParams(window.location.search), urlMode = params.get('mode'), activeMode = modeConfigs[urlMode] ? urlMode : 'free';
setMode(activeMode, document.querySelector(`.mode-${activeMode}`));
if (params.get('admin') === '1') adminFreeUnlock();
