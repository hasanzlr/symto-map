# SymptoMap PK — Presentation Script (Roman Urdu, ~10–11 min)

Keep it light and conversational. Let the dashboard visuals carry the details — say only 1–2 strong numbers per section.

---

## Part 1 — Hasan (0:00 – 3:30)
**Focus: Problem kya hai aur doctors kahan concentrated hain**

- **`[Hero Card + 100-Dot Waffle]`**
  > "Assalam-o-Alaikum everyone. Humara project hai **SymptoMap PK**. Idea bohat simple hai: Pakistan mein public healthcare data alag alag jagahon par bikhra hua hai. Hum ne 2 cheezein combine ki hain — medical reference data se symptoms ke patterns, aur Oladoc ke public doctor listings — taake dekh sakein ke specialists kahan available hain aur kahan gaps hain. Ek quick note: yeh koi diagnostic tool nahi hai, sirf descriptive analysis hai."
  >
  > "Sab se pehla finding aap ke samne in 100 dots mein hai. Har dot 1% listed doctors show karta hai. **91 blue dots sirf 7 bade shehron ke hain**, aur baqi **31 cities sirf 9 coral dots** share kar rahi hain."

- **`[Scroll to Section 01 · Map & Fees]`**
  > "Map pe bhi yehi clear dikh raha hai. Blue circles 7 major hubs hain — Karachi, Lahore, Islamabad waghera — aur gray circles baqi 31 shehar."
  >
  > **`[Click Lahore ya Karachi, phir click Ali Pur ya Bahawalnagar]`**
  >
  > "Agar compare karein to major hubs mein average **5,500+ doctors per city** listed hain, jabke regional cities mein sirf **128** — taqreeban **43 times ka farq**. Right side pe fees bhi simple 3 bands mein dikhayi hain: **87% doctors ki fee PKR 3,000 ya us se kam hai**, median 2,000 hai."

- **`[Scroll to Section 02 · Coverage Grid]`**
  > "Is concentration ka sidha asar yahan dikhta hai. Har coral `!` ka matlab hai ke us city mein us common specialty ka koi online listing nahi mila. Jaise hi hum bade hubs se bahar jaate hain, specialists dramatically drop ho jaate hain. Ab main **Abdullah** ko hand over karta hoon jo batayega ke yeh gaps kis tarah patient symptoms aur population se connect hote hain."

---

## Part 2 — Abdullah (3:30 – 7:00)
**Focus: Symptoms ka care gaps se link aur real population scale**

- **`[Scroll to Section 03 · 3 Story Tabs]`**
  > "Thank you Hasan. Medical side pe hum ne 1,248 conditions aur 193 symptoms analyze kiye. Complex 16-cluster scatter plot dikhane ke bajaye, hum ne 3 sab se common everyday health areas highlight kiye hain jo sab easily samajh sakein."
  >
  > **`[Heart & Breathing tab already open]`**
  >
  > "Pehla hai **Heart & Breathing**. Data mein **chest pain aur shortness of breath** saath aane ke chances normal se **5.5 times zyada** hain — aur right side pe dekhein, **18 cities mein ek bhi listed Cardiologist nahi hai**."
  >
  > **`[Click MENTAL HEALTH tab]`**
  >
  > "Doosra **Mental Health** — yeh humare poore dataset ka sab se strong link hai. **Anxiety aur depression 8.4 times zyada** saath appear hote hain, aur **17 cities mein koi listed Psychologist nahi**."
  >
  > **`[Click 'anxiety' pill — 2 sec pause while top 5 bars animate]`**
  >
  > "Aur kisi bhi symptom pe click karke us ke top 5 companion symptoms foran dekh sakte hain."
  >
  > **`[Click STOMACH & DIGESTIVE tab briefly]`**
  >
  > "Same pattern **Stomach & Digestive** mein hai — **17 cities mein Gastroenterologist missing** hai."

- **`[Scroll to Section 04 · Public Infrastructure & PBS 2023 Census]`**
  > "Ab ek important baat: Oladoc private online listings hain — to population ke against fair comparison ke liye hum ne **Dec 2026 HOT OpenStreetMap mapped hospitals & clinics** aur **official Bureau of Statistics Punjab ke Government Hospital Beds** ko **PBS 2023 Census** ke saath match kiya."
  >
  > "Yahan clear gap dikhta hai: **Karachi** mein har 1 lakh logon pe **9.2 mapped facilities** aur **Islamabad** mein **5.0** hain, jabke **Muzaffargarh (5M pop)** aur **Rahim Yar Khan (5.56M pop)** mein **0.25 ke qareeb**."
  >
  > **`[Click 'Govt Hospital Beds (Punjab)' tab]`**
  >
  > "Aur official government data mein bhi yehi story hai: **Lahore mein 123.5 govt hospital beds per 100k** hain, jabke us ke bilkul saath **Kasur mein sirf 11.7** aur **Muzaffargarh mein 13.0** — yani **10 times ka official government gap**. Ab **Saad** batayega ke doosre countries ne is ko kaise solve kiya aur hum ne is ka online prototype kaise banaya."

---

## Part 3 — Saad (7:00 – 10:30)
**Focus: Real-world government solutions, live simulator, aur patient finder**

- **`[Scroll to Section 05 · 3 Case Cards]`**
  > "Thanks Abdullah. Problem dikhana aasaan hai, lekin hum ne yeh bhi dekha ke doosre countries ne rural doctor shortage ko practically kaise solve kiya. 3 proven models hain:"
  >
  > - "**Pehla: India ka eSanjeevani** — Hub-and-spoke telemedicine. Unhon ne rural clinics ko bade shehron ke specialists se video pe connect kiya, **500 million se zyada consultations** ho chuki hain. Pakistan mein mental health aur initial cardio/GI triage is se 6–18 months mein cover ho sakti hai."
  > - "**Doosra: Thailand ka CPIRD** — Unhon ne rural districts ke students ko medical seats di aur local hospitals mein train kiya. Result: un ki rural retention **18% se barh kar 29%** ho gayi."
  > - "**Teesra: Brazil ka Mais Médicos** — 3-year targeted postings ke zariye **18,000 doctors** underserved towns mein bheje, jis se severe shortage areas **35% kam** ho gaye."

- **`[Scroll to Hypothetical Pakistan Simulator]`**
  > "Isko visualize karne ke liye hum ne ek simple **hypothetical planning model** banaya hai — yeh forecast nahi hai, sirf impact samjhane ke liye hai."
  >
  > **`[Pehle teeno toggles OFF karo → 287 gaps open]`**
  >
  > "Abhi **287 gaps open** hain. Dekhein agar sirf **Telemedicine** on karein..." **`[Toggle 1 ON — pause 2 sec for arcs]`** "...to **144 gaps (50%)** target scope mein aa jaate hain. Ab **Rotating Specialists** on karein..." **`[Toggle 2 ON]`** "...**243 (85%)** cover ho jaate hain. Aur long-term **Local Training Pipeline** add karein..." **`[Toggle 3 ON]`** "...to **93% core clinical gaps (266 of 287)** cover ho jaate hain — aur hum ne jaan-boojh kar **21 non-essential cosmetic aur small-town tertiary surgery gaps** open chhode hain taake model realistic rahe, 100% fake na lage."

- **`[Click 'Try the Online Specialist Prototype (Oladoc) →']`**
  > "Lastly, India ke **eSanjeevani** model se inspire ho kar hum ne **Oladoc ke Dec 2026 online listings** ko use karke ek working **Online Specialist Prototype** banaya hai. Underserved shehron ke residents yahan specialty aur budget filter karke available hub specialists dekh sakte hain — aur jahan private fee missing thi (6.9%), wahan hum ne transparently **specialty median estimate** show kiya hai (government hospitals par nahi, sirf missing private profiles par)."
  >
  > **`[Set PKR 2,000 fee cap, show cards + Est. median badge]`**
  >
  > "Thank you everyone — koi bhi question ho to hum ready hain."

---

## 3-Line Q&A Cheat Sheet (Sirf agar instructor pooche)
- **"Data mining kahan gayi?"** → *"Hum ne backend mein FP-Growth association rules aur Ward hierarchical clustering (16 groups) run ki hai — aap upar **'All 16 symptom groups'** button pe click karke poora breakdown dekh sakte hain. Main screen sirf audience ke liye simple rakhi hai."*
- **"Kya aap ne sirf private Oladoc data se per-capita gap nikala?"** → *"Nahi sir — Section 04 mein hum ne specially **HOT OSM Dec 2026 mapped hospitals/clinics** aur **official BOS Punjab Government Hospital Beds** use kiye hain taake population comparison factually accurate ho. Oladoc ko hum ne online specialist discovery aur eSanjeevani-style referral prototype ke liye use kiya hai."*
- **"Missing fees ka kya kiya?"** → *"Oladoc ke 6.9% missing-fee doctors par hum ne specialty ka **median** impute karke transparently `Est.` label diya hai — mean nahi, taake high-fee outliers skew na karein, aur govt hospitals par private fee kabhi impute nahi ki."*
