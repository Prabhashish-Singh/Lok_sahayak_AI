export const MOCK_TRANSCRIPTIONS = {
  en: 'I am a 20 year old B.Tech student in Punjab with family income 1.8 lakh rupees, which scholarship can I apply for?',
  pa: 'ਮੈਂ ਪੰਜਾਬ ਵਿੱਚ 20 ਸਾਲ ਦਾ ਵਿਦਿਆਰਥੀ ਹਾਂ ਅਤੇ ਮੇਰੇ ਪਰਿਵਾਰ ਦੀ ਆਮਦਨ 1.8 ਲੱਖ ਰੁਪਏ ਹੈ, ਮੈਨੂੰ ਕਿਹੜੀ ਸਕਾਲਰਸ਼ਿਪ ਮਿਲ ਸਕਦੀ ਹੈ?',
};

export function buildMockChatResponse({ message = '', domain = 'all', language = 'en', user_profile = {} }) {
  const q = message.toLowerCase();
  const income = Number(user_profile?.annualIncome ?? 180000);
  const state = user_profile?.state || 'Punjab';

  const isLaw =
    domain === 'law' ||
    q.includes('law') ||
    q.includes('legal') ||
    q.includes('nalsa') ||
    q.includes('lawyer') ||
    q.includes('court') ||
    q.includes('dispute') ||
    q.includes('ਕਾਨੂੰਨ') ||
    q.includes('ਵਕੀਲ') ||
    q.includes('ਅਦਾਲਤ');

  const isRural =
    domain === 'rural' ||
    q.includes('rural') ||
    q.includes('farmer') ||
    q.includes('kisan') ||
    q.includes('pm-kisan') ||
    q.includes('house') ||
    q.includes('housing') ||
    q.includes('pmay') ||
    q.includes('acre') ||
    q.includes('ਕਿਸਾਨ') ||
    q.includes('ਪੇਂਡੂ') ||
    q.includes('ਘਰ') ||
    q.includes('ਜ਼ਮੀਨ');

  const isEdu =
    domain === 'education' ||
    q.includes('scholar') ||
    q.includes('student') ||
    q.includes('b.tech') ||
    q.includes('college') ||
    q.includes('education') ||
    q.includes('matric') ||
    q.includes('ਸਕਾਲਰਸ਼ਿਪ') ||
    q.includes('ਵਿਦਿਆਰਥੀ') ||
    q.includes('ਸਿੱਖਿਆ');

  if (isLaw && !isEdu && !isRural) {
    return getLawResponse(language, income, state);
  }

  if (isRural && !isEdu && !isLaw) {
    return getRuralResponse(language, income, state);
  }

  if (isEdu) {
    return getEducationResponse(language, income, state);
  }

  // Fallback general query: return top 1 from each or domain-matched
  if (domain === 'rural') return getRuralResponse(language, income, state);
  if (domain === 'law') return getLawResponse(language, income, state);
  return getEducationResponse(language, income, state);
}

function getEducationResponse(language, income, state) {
  const isIncomeEligible = income <= 250000;
  const replyEn = `Based on your profile (**${state}**, annual family income **₹${income.toLocaleString('en-IN')}**), here are the verified **Education & Scholarship** schemes matched for you:

- **Post-Matric Scholarship Scheme** covers 100% tuition fee waiver plus maintenance allowance for eligible students with family income up to ₹2.5 Lakh.
- **Central Sector Scheme of Scholarship (CSSS)** provides ₹12,000–₹20,000/year for meritorious college students above the 80th percentile in Class 12.

Check the interactive document checklist below to prepare your application on the **National Scholarship Portal (NSP)** / **myScheme.gov.in**.`;

  const replyPa = `ਤੁਹਾਡੀ ਪ੍ਰੋਫਾਈਲ (**${state}**, ਸਾਲਾਨਾ ਪਰਿਵਾਰਕ ਆਮਦਨ **₹${income.toLocaleString('en-IN')}**) ਦੇ ਆਧਾਰ 'ਤੇ, ਹੇਠ ਲਿਖੀਆਂ ਪ੍ਰਮਾਣਿਤ **ਸਿੱਖਿਆ ਅਤੇ ਸਕਾਲਰਸ਼ਿਪ** ਸਕੀਮਾਂ ਤੁਹਾਡੇ ਲਈ ਢੁੱਕਵੀਆਂ ਹਨ:

- **ਪੋਸਟ-ਮੈਟ੍ਰਿਕ ਸਕਾਲਰਸ਼ਿਪ ਸਕੀਮ (Post-Matric Scholarship)**: ₹2.5 ਲੱਖ ਤੋਂ ਘੱਟ ਪਰਿਵਾਰਕ ਆਮਦਨ ਵਾਲੇ ਯੋਗ ਵਿਦਿਆਰਥੀਆਂ ਨੂੰ 100% ਟਿਊਸ਼ਨ ਫੀਸ ਮੁਆਫ਼ੀ ਅਤੇ ਗੁਜ਼ਾਰਾ ਭੱਤਾ ਮਿਲਦਾ ਹੈ।
- **ਸੈਂਟਰਲ ਸੈਕਟਰ ਸਕਾਲਰਸ਼ਿਪ (CSSS)**: 12ਵੀਂ ਜਮਾਤ ਵਿੱਚ 80ਵੇਂ ਪਰਸੈਂਟਾਈਲ ਤੋਂ ਵੱਧ ਅੰਕਾਂ ਵਾਲੇ ਕਾਲਜ ਵਿਦਿਆਰਥੀਆਂ ਨੂੰ ₹12,000–₹20,000/ਸਾਲ ਮਿਲਦੇ ਹਨ।

ਹੇਠਾਂ ਦਿੱਤੀ ਦਸਤਾਵੇਜ਼ ਸੂਚੀ (Checklist) ਦੀ ਵਰਤੋਂ ਕਰਕੇ **National Scholarship Portal (NSP)** ਜਾਂ **myScheme.gov.in** 'ਤੇ ਅਰਜ਼ੀ ਤਿਆਰ ਕਰੋ।`;

  const baseModelReply =
    language === 'pa'
      ? `ਤੁਸੀਂ ਭਾਰਤ ਵਿੱਚ ਵਿਦਿਆਰਥੀਆਂ ਲਈ ਕਈ ਸਕਾਲਰਸ਼ਿਪ ਸਕੀਮਾਂ ਜਿਵੇਂ ਕਿ ਨੈਸ਼ਨਲ ਸਕਾਲਰਸ਼ਿਪ ਪੋਰਟਲ (NSP) 'ਤੇ ਅਰਜ਼ੀ ਦੇ ਸਕਦੇ ਹੋ। ਆਮ ਤੌਰ 'ਤੇ ₹1-2 ਲੱਖ ਆਮਦਨ ਵਾਲੇ ਵਿਦਿਆਰਥੀਆਂ ਨੂੰ ਮਦਦ ਮਿਲਦੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਕਾਲਜ ਤੋਂ ਪੁੱਛਗਿੱਛ ਕਰੋ ਕਿ ਕਿਹੜੀ ਸਕੀਮ ਖੁੱਲ੍ਹੀ ਹੈ। (ਨੋਟ: ਸਹੀ ਦਸਤਾਵੇਜ਼ਾਂ ਅਤੇ ਪੰਜਾਬ ਰਾਜ ਦੇ ਨਿਯਮਾਂ ਦੀ ਜਾਣਕਾਰੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।)`
      : `As a student in India, you may be eligible for scholarships on the National Scholarship Portal (NSP) or state-level fee waivers. Usually students with lower family income can apply through their college administration. Please check with your university office for exact deadlines and required forms.`;

  return {
    reply: language === 'pa' ? replyPa : replyEn,
    base_model_reply: baseModelReply,
    schemes: [
      {
        id: 'sch_edu_1',
        domain: 'education',
        name_en: 'Post-Matric Scholarship Scheme',
        name_pa: 'ਪੋਸਟ-ਮੈਟ੍ਰਿਕ ਸਕਾਲਰਸ਼ਿਪ ਸਕੀਮ',
        eligibility_status: isIncomeEligible ? 'eligible' : 'ineligible',
        reason_en: isIncomeEligible
          ? `Family income (₹${income.toLocaleString('en-IN')}) is below ₹2.5 Lakh and enrolled in a degree course.`
          : `Family income (₹${income.toLocaleString('en-IN')}) exceeds the ₹2.5 Lakh ceiling.`,
        reason_pa: isIncomeEligible
          ? `ਪਰਿਵਾਰਕ ਆਮਦਨ (₹${income.toLocaleString('en-IN')}) ₹2.5 ਲੱਖ ਤੋਂ ਘੱਟ ਹੈ ਅਤੇ ਡਿਗਰੀ ਕੋਰਸ ਵਿੱਚ ਦਾਖਲਾ ਹੈ।`
          : `ਪਰਿਵਾਰਕ ਆਮਦਨ (₹${income.toLocaleString('en-IN')}) ₹2.5 ਲੱਖ ਦੀ ਸੀਮਾ ਤੋਂ ਵੱਧ ਹੈ।`,
        benefits_en: '100% tuition fee waiver + ₹3,000–₹13,500/yr maintenance allowance directly via DBT.',
        benefits_pa: '100% ਟਿਊਸ਼ਨ ਫੀਸ ਮੁਆਫ਼ੀ + ₹3,000–₹13,500/ਸਾਲ ਗੁਜ਼ਾਰਾ ਭੱਤਾ ਸਿੱਧਾ DBT ਰਾਹੀਂ ਬੈਂਕ ਖਾਤੇ ਵਿੱਚ।',
        documents: [
          'ਆਧਾਰ ਕਾਰਡ (Aadhaar Card)',
          'ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ (Income Certificate)',
          'ਕਾਲਜ ਬੋਨਾਫਾਈਡ (College Bonafide)',
          'ਪਿਛਲੀ ਜਮਾਤ ਦੀ ਮਾਰਕਸ਼ੀਟ (Previous Marksheet)',
          'ਬੈਂਕ ਖਾਤਾ ਪਾਸਬੁੱਕ (Bank Passbook - DBT Linked)',
        ],
        official_link: 'https://www.myscheme.gov.in',
      },
      {
        id: 'sch_edu_2',
        domain: 'education',
        name_en: 'Central Sector Scheme of Scholarship (CSSS)',
        name_pa: 'ਸੈਂਟਰਲ ਸੈਕਟਰ ਸਕਾਲਰਸ਼ਿਪ ਸਕੀਮ (CSSS)',
        eligibility_status: income <= 450000 ? 'partial' : 'ineligible',
        reason_en: 'Income qualifies (≤ ₹4.5 Lakh); requires ≥ 80th percentile in Class 12 board exam.',
        reason_pa: 'ਆਮਦਨ ਯੋਗ ਹੈ (≤ ₹4.5 ਲੱਖ); 12ਵੀਂ ਬੋਰਡ ਪ੍ਰੀਖਿਆ ਵਿੱਚ ≥ 80ਵੇਂ ਪਰਸੈਂਟਾਈਲ ਦੀ ਲੋੜ ਹੈ।',
        benefits_en: '₹12,000/year for first 3 years of graduation and ₹20,000/year for 4th/5th year (B.Tech).',
        benefits_pa: 'ਗ੍ਰੈਜੂਏਸ਼ਨ ਦੇ ਪਹਿਲੇ 3 ਸਾਲਾਂ ਲਈ ₹12,000/ਸਾਲ ਅਤੇ 4ਵੇਂ/5ਵੇਂ ਸਾਲ (B.Tech) ਲਈ ₹20,000/ਸਾਲ।',
        documents: [
          '12ਵੀਂ ਬੋਰਡ ਮਾਰਕਸ਼ੀਟ (Class 12 Marksheet)',
          'ਆਧਾਰ ਕਾਰਡ (Aadhaar Card)',
          'ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ (Income Certificate)',
          'ਕਾਲਜ ਦਾਖਲਾ ਰਸੀਦ (Admission Receipt)',
        ],
        official_link: 'https://www.myscheme.gov.in',
      },
    ],
  };
}

function getRuralResponse(language, income, state) {
  const replyEn = `For a small farmer in rural **${state}**, you have strong eligibility for both **direct income support** and **rural housing**:

- **PM-KISAN Samman Nidhi** provides **₹6,000/year** (in three ₹2,000 installments) directly to landholding farmer families.
- **Pradhan Mantri Awas Yojana – Gramin (PMAY-G)** provides **₹1.20 Lakh** financial assistance to convert a *kutcha* house into a *pucca* house with basic amenities.

Verify your land records (*Jamabandi / Fard*) and complete e-KYC using the checklists below.`;

  const replyPa = `ਪੇਂਡੂ **${state}** ਦੇ ਇੱਕ ਛੋਟੇ ਕਿਸਾਨ ਵਜੋਂ, ਤੁਸੀਂ **ਸਿੱਧੀ ਆਮਦਨ ਸਹਾਇਤਾ** ਅਤੇ **ਪੇਂਡੂ ਆਵਾਸ** ਦੋਵਾਂ ਲਈ ਯੋਗ ਹੋ:

- **PM-KISAN ਸਨਮਾਨ ਨਿਧੀ**: ਜ਼ਮੀਨ ਮਾਲਕ ਕਿਸਾਨ ਪਰਿਵਾਰਾਂ ਨੂੰ **₹6,000/ਸਾਲ** (₹2,000 ਦੀਆਂ 3 ਕਿਸ਼ਤਾਂ) ਸਿੱਧੇ ਬੈਂਕ ਖਾਤੇ ਵਿੱਚ ਮਿਲਦੇ ਹਨ।
- **ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਆਵਾਸ ਯੋਜਨਾ - ਗ੍ਰਾਮੀਣ (PMAY-G)**: ਕੱਚੇ ਘਰ ਨੂੰ ਪੱਕਾ ਘਰ ਬਣਾਉਣ ਲਈ **₹1.20 ਲੱਖ** ਦੀ ਵਿੱਤੀ ਸਹਾਇਤਾ ਮਿਲਦੀ ਹੈ।

ਹੇਠਾਂ ਦਿੱਤੀ ਸੂਚੀ ਅਨੁਸਾਰ ਆਪਣੀ **ਜਮ੍ਹਾਂਬੰਦੀ / ਫਰਦ** ਅਤੇ e-KYC ਤਿਆਰ ਰੱਖੋ।`;

  const baseModelReply =
    language === 'pa'
      ? `ਕਿਸਾਨਾਂ ਲਈ ਸਰਕਾਰ ਵੱਲੋਂ PM-KISAN ਅਤੇ ਆਵਾਸ ਯੋਜਨਾ ਵਰਗੀਆਂ ਸਕੀਮਾਂ ਚਲਾਈਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਤੁਸੀਂ ਆਪਣੇ ਨੇੜਲੇ CSC ਕੇਂਦਰ ਜਾਂ ਗ੍ਰਾਮ ਪੰਚਾਇਤ ਨਾਲ ਸੰਪਰਕ ਕਰਕੇ ਫਾਰਮ ਭਰ ਸਕਦੇ ਹੋ।`
      : `Farmers in India can apply for PM-KISAN for ₹6,000 yearly support and PMAY for housing. Visit your local Gram Panchayat or Common Service Centre (CSC) with your ID proof to check if your name is on the beneficiary list.`;

  return {
    reply: language === 'pa' ? replyPa : replyEn,
    base_model_reply: baseModelReply,
    schemes: [
      {
        id: 'sch_rural_1',
        domain: 'rural',
        name_en: 'PM-KISAN Samman Nidhi Yojana',
        name_pa: 'ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਕਿਸਾਨ ਸਨਮਾਨ ਨਿਧੀ (PM-KISAN)',
        eligibility_status: 'eligible',
        reason_en: 'Small/marginal landholding farmer family with cultivable land (2 acres) in rural area.',
        reason_pa: 'ਪੇਂਡੂ ਖੇਤਰ ਵਿੱਚ ਖੇਤੀਯੋਗ ਜ਼ਮੀਨ (2 ਏਕੜ) ਵਾਲਾ ਛੋਟਾ/ਸੀਮਾਂਤ ਕਿਸਾਨ ਪਰਿਵਾਰ।',
        benefits_en: '₹6,000 per year transferred in 3 equal installments of ₹2,000 directly via DBT.',
        benefits_pa: '₹6,000 ਪ੍ਰਤੀ ਸਾਲ, ₹2,000 ਦੀਆਂ 3 ਬਰਾਬਰ ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਸਿੱਧੇ ਬੈਂਕ ਖਾਤੇ (DBT) ਰਾਹੀਂ।',
        documents: [
          'ਆਧਾਰ ਕਾਰਡ (Aadhaar Card - e-KYC)',
          'ਜ਼ਮੀਨ ਦੀ ਫਰਦ / ਜਮ੍ਹਾਂਬੰਦੀ (Land Record / Jamabandi)',
          'ਬੈਂਕ ਖਾਤਾ ਪਾਸਬੁੱਕ (Bank Passbook)',
          'ਮੋਬਾਈਲ ਨੰਬਰ ਆਧਾਰ ਨਾਲ ਲਿੰਕ (Aadhaar-linked Mobile)',
        ],
        official_link: 'https://www.myscheme.gov.in',
      },
      {
        id: 'sch_rural_2',
        domain: 'rural',
        name_en: 'Pradhan Mantri Awas Yojana – Gramin (PMAY-G)',
        name_pa: 'ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਆਵਾਸ ਯੋਜਨਾ – ਗ੍ਰਾਮੀਣ (PMAY-G)',
        eligibility_status: income <= 200000 ? 'eligible' : 'partial',
        reason_en: 'Living in a kutcha house in rural area; subject to Gram Sabha / SECC verification.',
        reason_pa: 'ਪੇਂਡੂ ਖੇਤਰ ਵਿੱਚ ਕੱਚੇ ਘਰ ਵਿੱਚ ਰਿਹਾਇਸ਼; ਗ੍ਰਾਮ ਸਭਾ / SECC ਸੂਚੀ ਦੀ ਪੁਸ਼ਟੀ ਅਧੀਨ।',
        benefits_en: '₹1,20,000 grant for pucca house + 90/95 days MGNREGA wage support + ₹12,000 toilet aid.',
        benefits_pa: 'ਪੱਕੇ ਘਰ ਲਈ ₹1,20,000 ਸਹਾਇਤਾ + 90-95 ਦਿਨ MGNREGA ਮਜ਼ਦੂਰੀ + ₹12,000 ਪਖਾਨੇ ਲਈ ਮਦਦ।',
        documents: [
          'ਆਧਾਰ ਕਾਰਡ (Aadhaar Card)',
          'MGNREGA ਜੌਬ ਕਾਰਡ (Job Card)',
          'ਕੱਚੇ ਘਰ ਦੀ ਫੋਟੋ ਤੇ ਪਤਾ ਸਬੂਤ (Kutcha House Proof)',
          'ਬੈਂਕ ਖਾਤਾ ਵੇਰਵਾ (Bank Account Details)',
        ],
        official_link: 'https://www.myscheme.gov.in',
      },
    ],
  };
}

function getLawResponse(language, income, state) {
  const isIncomeEligible = income <= 300000;
  const replyEn = `Under **Section 12 of the Legal Services Authorities Act, 1987**, citizens in **${state}** with annual income below the state threshold (typically ₹1.5L–₹3L in Punjab) are entitled to **100% Free Legal Aid** via **NALSA / Punjab State Legal Services Authority (PULSA)**:

- **Free Legal Aid (NALSA)**: Covers court fees, advocate fees, certified copies, and drafting expenses at Tehsil, District, and High Court levels.
- **Lok Adalat**: Fast-track, zero-fee settlement for land and civil disputes with binding award and no further appeal delay.

Use the checklist below and visit the **Front Office** at your Tehsil/District Court or call **NALSA Helpline 15100**.`;

  const replyPa = `**ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ ਅਥਾਰਟੀ ਐਕਟ 1987 ਦੀ ਧਾਰਾ 12** ਤਹਿਤ, **${state}** ਦੇ ਘੱਟ ਆਮਦਨ ਵਾਲੇ ਨਾਗਰਿਕ **NALSA / ਪੰਜਾਬ ਰਾਜ ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ ਅਥਾਰਟੀ (PULSA)** ਰਾਹੀਂ **100% ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ** ਦੇ ਹੱਕਦਾਰ ਹਨ:

- **ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ (NALSA)**: ਤਹਿਸੀਲ, ਜ਼ਿਲ੍ਹਾ ਅਤੇ ਹਾਈ ਕੋਰਟ ਵਿੱਚ ਅਦਾਲਤੀ ਫੀਸ, ਵਕੀਲ ਦੀ ਫੀਸ ਅਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦਾ ਖਰਚਾ ਸਰਕਾਰ ਵੱਲੋਂ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ।
- **ਲੋਕ ਅਦਾਲਤ (Lok Adalat)**: ਜ਼ਮੀਨੀ ਅਤੇ ਦੀਵਾਨੀ ਝਗੜਿਆਂ ਦਾ ਬਿਨਾਂ ਕਿਸੇ ਫੀਸ ਦੇ ਤੇਜ਼ ਅਤੇ ਪੱਕਾ ਨਿਪਟਾਰਾ।

ਹੇਠਾਂ ਦਿੱਤੀ ਸੂਚੀ ਅਨੁਸਾਰ ਦਸਤਾਵੇਜ਼ ਲੈ ਕੇ ਆਪਣੀ ਤਹਿਸੀਲ/ਜ਼ਿਲ੍ਹਾ ਅਦਾਲਤ ਦੇ **Front Office** ਵਿੱਚ ਜਾਓ ਜਾਂ **NALSA ਹੈਲਪਲਾਈਨ 15100** 'ਤੇ ਕਾਲ ਕਰੋ।`;

  const baseModelReply =
    language === 'pa'
      ? `ਤੁਸੀਂ ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਮਦਦ ਲਈ ਜ਼ਿਲ੍ਹਾ ਅਦਾਲਤ ਵਿੱਚ ਅਰਜ਼ੀ ਦੇ ਸਕਦੇ ਹੋ। ਜੇਕਰ ਤੁਹਾਡੀ ਆਮਦਨ ਘੱਟ ਹੈ ਤਾਂ ਸਰਕਾਰੀ ਵਕੀਲ ਮਿਲ ਸਕਦਾ ਹੈ। ਹੋਰ ਜਾਣਕਾਰੀ ਲਈ ਕਿਸੇ ਵਕੀਲ ਨਾਲ ਸਲਾਹ ਕਰੋ।`
      : `If you cannot afford a lawyer, you can apply for legal aid at your local district court. NALSA provides free lawyers to eligible citizens depending on their state income limit. You should bring your ID and income proof to the court.`;

  return {
    reply: language === 'pa' ? replyPa : replyEn,
    base_model_reply: baseModelReply,
    schemes: [
      {
        id: 'sch_law_1',
        domain: 'law',
        name_en: 'NALSA Free Legal Services Scheme (Sec. 12)',
        name_pa: 'NALSA ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ ਸਕੀਮ (ਧਾਰਾ 12)',
        eligibility_status: isIncomeEligible ? 'eligible' : 'partial',
        reason_en: isIncomeEligible
          ? `Annual income (₹${income.toLocaleString('en-IN')}) qualifies under ${state} State Legal Services Authority limit; senior citizens/women/SC/ST also qualify regardless of income.`
          : 'Income exceeds general limit, unless applicant is a woman, child, SC/ST, or senior citizen.',
        reason_pa: isIncomeEligible
          ? `ਸਾਲਾਨਾ ਆਮਦਨ (₹${income.toLocaleString('en-IN')}) ${state} ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ ਅਥਾਰਟੀ ਦੀ ਸੀਮਾ ਅਧੀਨ ਯੋਗ ਹੈ; ਔਰਤਾਂ/ਬਜ਼ੁਰਗ/SC/ST ਬਿਨਾਂ ਆਮਦਨ ਸੀਮਾ ਦੇ ਯੋਗ ਹਨ।`
          : 'ਆਮਦਨ ਆਮ ਸੀਮਾ ਤੋਂ ਵੱਧ ਹੈ, ਪਰ ਔਰਤਾਂ, ਬੱਚੇ, SC/ST ਜਾਂ ਬਜ਼ੁਰਗ ਫਿਰ ਵੀ ਯੋਗ ਹਨ।',
        benefits_en: 'Free advocate appointment, 100% court fee & process fee waiver, and free certified copies.',
        benefits_pa: 'ਮੁਫ਼ਤ ਵਕੀਲ ਦੀ ਨਿਯੁਕਤੀ, 100% ਅਦਾਲਤੀ ਫੀਸ ਮੁਆਫ਼ੀ, ਅਤੇ ਮੁਫ਼ਤ ਪ੍ਰਮਾਣਿਤ ਨਕਲਾਂ।',
        documents: [
          'ਆਧਾਰ ਕਾਰਡ / ਪਛਾਣ ਪੱਤਰ (Aadhaar / ID Proof)',
          'ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ ਜਾਂ ਹਲਫ਼ਨਾਮਾ (Income Certificate / Affidavit)',
          'ਕੇਸ / ਜ਼ਮੀਨੀ ਝਗੜੇ ਦੇ ਕਾਗਜ਼ਾਤ (Case / Land Dispute Papers)',
          'NALSA ਅਰਜ਼ੀ ਫਾਰਮ (Legal Aid Application Form)',
        ],
        official_link: 'https://www.myscheme.gov.in',
      },
      {
        id: 'sch_law_2',
        domain: 'law',
        name_en: 'National Lok Adalat — Pre-Litigation Settlement',
        name_pa: 'ਰਾਸ਼ਟਰੀ ਲੋਕ ਅਦਾਲਤ — ਆਪਸੀ ਸਮਝੌਤਾ ਨਿਪਟਾਰਾ',
        eligibility_status: 'eligible',
        reason_en: 'Available to all citizens for compoundable civil, revenue, and land disputes at Tehsil/District level.',
        reason_pa: 'ਤਹਿਸੀਲ/ਜ਼ਿਲ੍ਹਾ ਪੱਧਰ ਤੇ ਦੀਵਾਨੀ, ਮਾਲ ਅਤੇ ਜ਼ਮੀਨੀ ਝਗੜਿਆਂ ਲਈ ਸਾਰੇ ਨਾਗਰਿਕਾਂ ਲਈ ਉਪਲਬਧ।',
        benefits_en: 'Zero court fee (refunded if already paid), binding decree, and quick same-day resolution.',
        benefits_pa: 'ਜ਼ੀਰੋ ਅਦਾਲਤੀ ਫੀਸ (ਪਹਿਲਾਂ ਭਰੀ ਫੀਸ ਵਾਪਸ), ਪੱਕਾ ਫੈਸਲਾ, ਅਤੇ ਇੱਕੋ ਦਿਨ ਵਿੱਚ ਤੇਜ਼ ਨਿਪਟਾਰਾ।',
        documents: [
          'ਪਛਾਣ ਪੱਤਰ (ID Proof)',
          'ਝਗੜੇ ਦਾ ਸੰਖੇਪ ਵੇਰਵਾ (Brief Dispute Summary)',
          'ਤਹਿਸੀਲ / ਮਾਲ ਰਿਕਾਰਡ ਦੀ ਕਾਪੀ (Revenue Record Copy)',
        ],
        official_link: 'https://www.myscheme.gov.in',
      },
    ],
  };
}
