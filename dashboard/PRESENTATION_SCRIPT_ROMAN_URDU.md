# SymptoMap PK — Easy Presentation Script (Slides 1–8 + Live Demo)

**Speaker Order:** Hasan (Part 1) → Abdullah (Part 2) → Saad (Part 3)  
**Total Time:** ~10–11 minutes (leaves room for Q&A)  
**Rule:** Har slide par sirf main baat bolo — har number ya table read mat karo.

---

## PART 1 — HASAN (Slides 1, 2, 3 · ~3 min)

### Slide 1 — Title & Pakistan Map
> "Assalam-o-Alaikum everyone. Humara project hai **SymptoMap PK**. Simple idea yeh hai ke hum ne Pakistan mein medical symptoms aur doctor availability ka public data ek jagah collect kiya hai, taake dekha ja sake ke specialists kahan zyada hain aur kahan missing hain. Quick note: yeh diagnosis tool nahi hai, sirf public data analysis hai."
>
> "Right side par Pakistan ka map dekhein — blue dots **7 bade shehar** hain, aur gray dots baqi **31 cities**."

### Slide 2 — Data Sources (Simple Summary)
> "Hum ne 3 types ka public data use kiya hai:"
> - "**Pehla:** Medical reference websites (Wikidata, NHS, MedlinePlus) se **1,248 diseases** aur **193 symptoms**."
> - "**Doosra:** **Oladoc (Dec 2026)** se 38 cities ke online doctor listings — jin se humein specialties aur fees mili."
> - "**Teesra:** **PBS 2023 Census**, **Dec 2026 mapped hospitals/clinics (OSM)**, aur **official Punjab Government hospital beds** — taake population ke against fair comparison ho sake."

### Slide 3 — 90.8% in 7 Major Hubs
> "Pehla bara finding yeh hai: **90.8% listed doctors sirf 7 bade shehron mein hain** — Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan aur Peshawar. Baqi 31 shehar sirf **9.2%** share karte hain. Ab main **Abdullah** ko hand over karta hoon."

---

## PART 2 — ABDULLAH (Slides 4, 5, 6 · ~3.5 min)

### Slide 4 — Big Drop Outside Hubs + Real Population
> "Thank you Hasan. Agar average dekhein to har major hub mein **5,558** listed doctors hain, jabke doosre 31 cities mein sirf **128** — yani **43 times ka farq**."
>
> "Aur yeh is liye nahi ke in districts ki aabadi kam hai. **PBS 2023 Census** dekhein: **Rahim Yar Khan** 5.6 million aur **Muzaffargarh** 5 million aabadi ke districts hain. Official **Punjab Government data** mein bhi yehi gap hai — Lahore mein har 1 lakh logon par **123.5 govt hospital beds** hain, jabke Kasur mein **11.7** aur Muzaffargarh mein **13.0**."

### Slide 5 — 287 Missing Specialties
> "Is ka matlab yeh nahi ke wahan koi doctor nahi — government DHQ aur BHU basic care dete hain. Lekin **specialists** bohat tezi se gayab ho jaate hain. Humare data mein **29 cities mein 287 common specialties missing** aayi hain — jaise **Cardiologist aur Neurologist 18 cities mein**, aur **Psychologist aur Gastroenterologist 17 cities mein**."
> *(Note: agar koi pooche to Lahore mein 0 dentists ek scrape gap tha jo hum ne note kar diya hai.)*

### Slide 6 — Symptom Patterns
> "Medical data se hum ne dekha ke kaun se symptoms saath aate hain. Sab se strong link **Depression aur Anxiety** ka hai (**8.4× zyada chances**), aur us ke baad **Stomach symptoms** (**6.7×**) aur **Breathing/Chest symptoms** (**5.5×**). Yani jin symptoms ka link sab se strong hai, unhi ke specialists (Psychologist, Gastroenterologist, Cardiologist) regional cities mein sab se zyada missing hain. Ab **Saad** solutions aur live dashboard dikhayega."

---

## PART 3 — SAAD (Slides 7, 8 + Live Dashboard · ~4 min)

### Slide 7 — How 3 Countries Solved This
> "Thanks Abdullah. Problem dikhane ke baad hum ne dekha ke doosre mulkon ne rural doctor shortage practically kaise solve ki:"
> - "**India (eSanjeevani):** Rural clinics ko bade shehron ke specialists se video pe connect kiya — **500 million+ consultations** ho chuki hain."
> - "**Thailand (CPIRD):** Rural students ko medical seats di aur local hospitals mein train kiya — un ki rural retention **18% se barh kar 29%** ho gayi."
> - "**Brazil (Mais Médicos):** 3-year contracts par **18,000 doctors** underserved towns mein bheje — jis se severe shortage areas **35% kam** ho gaye."

### Slide 8 — Verify → Pilot → Measure
> "Aakhir mein hum yeh nahi keh rahe ke sirf online data dekh kar seedha paisa laga dein. Humara plan 3 simple steps ka hai:"
> 1. "**Verify:** Pehle 2–3 high-gap districts ke hospitals/clinics se ground par confirm karein."
> 2. "**Pilot:** Wahan ek chhota trial chalayein — telehealth ya visiting specialists."
> 3. "**Measure:** Wait time aur patient access track karein; agar faida ho tab baqi shehron mein expand karein."

### Live Dashboard Demo (~1.5 min)
1. **Show Hero 100-Dot Waffle & Pakistan Map:** *"91 blue dots 7 hubs ke hain, 9 coral dots baqi 31 cities ke."*
2. **Scroll to Section 04 (Official Govt Beds tab):** *"Yeh official BOS Punjab govt beds aur Dec 2026 mapped facilities ka proof hai."*
3. **Scroll to Section 05 (Live Pakistan Simulator):**
   - Start with all 3 toggles OFF (`287 remaining`), then flip them ON one by one:
   - Toggle 1 (**Telemedicine**) → **`144 covered (50%)`**
   - Toggle 2 (**Rotating Specialists in 1.5M+ districts**) → **`243 covered (85%)`**
   - Toggle 3 (**Local Pipeline**) → **`266 covered (93%)`** — *"Hum ne jaan-boojh kar 21 niche cosmetic/surgical gaps open chhode hain taake model realistic rahe."*
4. **Click `Try the Online Specialist Prototype (Oladoc) →`:**
   - *"India ke eSanjeevani model ki tarah, yahan koi bhi resident apni city, specialty aur budget filter karke available hub specialists dhoondh sakta hai. Jahan fee missing thi (6.9%), wahan hum ne specialty median estimate show kiya hai."*
   - *"Thank you everyone — koi bhi question ho to hum ready hain!"*

---

## Quick Q&A Answers (2 Lines Each)
- **"Kya yeh sirf Oladoc private data hai?"** → *"Nahi sir, population comparison ke liye hum ne **PBS 2023 Census**, **HOT OSM (Dec 2026)** mapped hospitals, aur **official BOS Punjab Govt Hospital Beds** use kiye hain. Oladoc sirf specialist-level gaps aur online finder prototype ke liye hai."*
- **"Simulator ke numbers (50%, 85%, 93%) kahan se aaye?"** → *"Yeh predictive forecast nahi, ek simple rule-based eligibility model hai: har gap check hota hai ke kya woh telemedicine, 1.5M+ district rotating clinic, ya core rural training ke scope mein aata hai."*
- **"Data mining kahan hai?"** → *"Backend mein **FP-Growth association rules** aur **Ward hierarchical clustering (16 groups)** use hui hai — aap dashboard ke top-right par **'All 16 symptom groups'** button se dekh sakte hain."*
