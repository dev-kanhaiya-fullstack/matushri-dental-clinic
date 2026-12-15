const nhs = 'https://www.nhs.uk';
export const reading = {
  checkups: [`${nhs}/live-well/healthy-teeth-and-gums/dental-check-ups/`, 'NHS guide to dental check-ups'],
  visit: [`${nhs}/nhs-services/dentists/what-happens-when-you-visit-the-dentist/`, 'NHS guide to a dental visit'],
  children: [`${nhs}/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/`, 'NHS guide to children’s teeth'],
  treatments: [`${nhs}/live-well/healthy-teeth-and-gums/dental-treatments/`, 'NHS guide to dental treatments'],
  whitening: [`${nhs}/tests-and-treatments/teeth-whitening/`, 'NHS guide to teeth whitening'],
  gum: [`${nhs}/conditions/gum-disease/`, 'NHS guide to gum disease'],
  dentures: [`${nhs}/tests-and-treatments/dentures/`, 'NHS guide to dentures'],
  wisdom: [`${nhs}/tests-and-treatments/wisdom-tooth-removal/`, 'NHS guide to wisdom tooth removal'],
  orthodontics: [`${nhs}/tests-and-treatments/braces/`, 'NHS guide to braces and retainers'],
  maxillofacial: ['https://mft.nhs.uk/dental/about/referral-information-for-dental-practitioners/oral-and-maxillofacial-surgery/', 'Manchester University NHS guide to oral and maxillofacial surgery'],
  hygiene: ['https://www.mouthhealthy.org/oral-health-recommendations', 'American Dental Association oral health recommendations']
};

export const serviceContent = {
  consultation: {
    slug: 'dental-consultation',
    intro: 'A dental consultation is an opportunity to understand a concern, review your oral health or discuss a treatment plan before deciding on care.',
    involves: 'The dentist asks about your goals, symptoms, dental history, general health and medicines. An examination can include the teeth, gums and other areas of the mouth.',
    reasons: 'Book an assessment for a routine review, tooth sensitivity, discomfort when chewing, bleeding gums, or a change you’ve noticed. You can also bring a treatment plan for a second opinion.',
    assessment: 'Bring any relevant records or X-rays you already have. Depending on the examination and the question you want answered, the dentist may recommend new X-rays or further assessment.',
    procedure: 'The dentist explains the findings and discusses whether to monitor the area, treat it or arrange further care. Ask about the alternatives, costs and expected number of visits before you decide.',
    aftercare: 'Keep a note of the agreed next steps and when to return. If symptoms change before your next visit, contact the clinic and describe what’s changed.',
    faq: [
      ['Will I have treatment at the first visit?', 'It depends on the findings and the appointment arranged. Ask whether treatment would need a separate visit.'],
      ['How often should I have a check-up?', 'The dentist can recommend an interval based on your oral health and risk of future problems.']
    ],
    sources: ['checkups', 'visit']
  },
  children: {
    slug: 'childrens-dentistry',
    intro: 'Children’s dentistry covers first visits, prevention and assessment of problems affecting baby teeth and permanent teeth as they develop.',
    involves: 'A visit may include looking at the teeth, gums and bite, and discussing brushing, diet and how the teeth are developing.',
    reasons: 'A first check-up, tooth pain, sensitivity, a chipped tooth or a concern about teeth coming through are all reasons to speak to the dentist. Explain any previous dental experiences or particular worries.',
    assessment: 'The dentist will ask about the child’s health and routines. An exam can be paced around the child’s comfort. Further checks or X-rays depend on what the dentist needs to assess.',
    procedure: 'An early visit may focus on getting used to the dental chair and reviewing prevention. If a problem is found, the dentist discusses options with the parent or caregiver, including whether care should happen at another visit.',
    aftercare: 'Follow the guidance given for your child. Help with brushing using fluoride toothpaste in an age-appropriate amount, and ask when the next review is due.',
    faq: [
      ['When can a child first see a dentist?', 'You can start dental visits once baby teeth appear. Early visits help children get used to the setting and give caregivers a chance to ask about brushing.'],
      ['What if my child is anxious?', 'Tell the clinic when arranging the visit. Let staff know what helps your child feel comfortable and discuss how to pace the appointment.']
    ],
    sources: ['children', 'checkups']
  },
  cosmetic: {
    slug: 'cosmetic-dentistry',
    intro: 'A cosmetic consultation starts with what you would like to change about your smile, such as tooth colour, shape or the appearance of existing restorations.',
    involves: 'The dentist discusses your priorities and checks your teeth and gums. Options depend on the cause of your concern and the condition of the teeth.',
    reasons: 'Ask about discolouration, surface stains, visible chips or differences in shape that bother you. Mention sensitivity, previous whitening and any crowns or fillings.',
    assessment: 'The dentist checks for issues that need attention before elective cosmetic work. Existing restorations can affect the result because whitening acts on natural teeth.',
    procedure: 'The approach depends on your goals. For suitable patients, dentist-led whitening may be discussed. For changes to shape or damaged teeth, the dentist can explain restorative alternatives and what each would involve.',
    aftercare: 'Follow the instructions for the option you choose. Tell the clinic if you experience sensitivity or discomfort that persists, and ask about maintenance and when to review the result.',
    faq: [
      ['Will whitening change the colour of a crown?', 'Whitening changes natural tooth colour. Crowns, fillings and dentures do not whiten in the same way.'],
      ['Can you predict my final shade?', 'The result varies with your starting shade and the cause of discolouration. Ask the dentist what is realistic for your teeth.']
    ],
    sources: ['whitening', 'treatments']
  },
  crowns: {
    slug: 'crowns-and-bridges',
    intro: 'A crown covers and restores a tooth. A bridge replaces one or more missing teeth using support from neighbouring teeth or another suitable support.',
    involves: 'The dentist looks at the tooth or gap, the surrounding teeth and gums and how your teeth meet. The choice depends on which teeth can support the restoration.',
    reasons: 'An assessment may be helpful if a tooth is substantially damaged or weakened, an old restoration has broken, or a missing tooth affects chewing or appearance.',
    assessment: 'An examination and any necessary X-rays help show how much tooth structure remains and whether the supporting teeth and gums are healthy enough for the proposed option.',
    procedure: 'For a conventional crown or bridge the supporting tooth or teeth may be shaped. Measurements or impressions are taken, and a temporary restoration may be used until the final one can be fitted and the bite checked.',
    aftercare: 'Ask how to clean around the restoration and beneath a bridge. Contact the dentist if the bite feels uneven, a temporary or permanent restoration loosens, or discomfort persists.',
    faq: [
      ['What is the difference between a crown and a bridge?', 'A crown covers a tooth or an implant restoration. A bridge fills a gap left by a missing tooth or teeth.'],
      ['Will I need more than one visit?', 'Often, fitting follows a separate assessment or preparation visit. Timing depends on the restoration selected.']
    ],
    sources: ['treatments', 'visit']
  },
  fillings: {
    slug: 'tooth-fillings',
    intro: 'A filling repairs a cavity or an area of minor tooth damage. The dentist assesses whether there is enough healthy tooth to support a filling.',
    involves: 'The dentist checks the affected tooth, any existing filling, and how your teeth meet when you bite.',
    reasons: 'Ask for an assessment if you notice a hole, a broken filling, sensitivity or discomfort when chewing. The dentist may also identify decay during a check-up.',
    assessment: 'The exam and, when needed, an X-ray help assess the size and depth of the problem. The dentist can explain the options if a filling alone may be insufficient.',
    procedure: 'If a filling is suitable, the dentist removes decayed or damaged material as needed, places a filling material, and checks the shape and bite.',
    aftercare: 'Follow the dentist’s instructions about eating and cleaning after the visit. Contact the clinic if the bite feels uneven or discomfort persists.',
    faq: [
      ['Can an old filling be repaired?', 'Sometimes. The dentist will check the tooth and existing filling before recommending a repair or replacement.'],
      ['What material will be used?', 'Ask which materials suit the specific tooth and what the trade-offs are for appearance, durability and cost.']
    ],
    sources: ['treatments', 'visit']
  },
  gums: {
    slug: 'gum-care',
    intro: 'Gum care begins with an assessment of the gums and the structures that support the teeth. Treatment depends on what the dentist finds.',
    involves: 'The dentist checks for inflammation and signs of gum disease. The assessment may include measuring the spaces beside the teeth and checking for changes in tooth support.',
    reasons: 'Arrange an assessment if your gums bleed, feel swollen or tender, pull away from the teeth, or if you notice ongoing bad breath or a loose tooth.',
    assessment: 'The dentist asks about your oral hygiene and health history. X-rays may help check for loss of bone support when indicated.',
    procedure: 'Depending on the assessment, care may include advice on cleaning, professional removal of deposits and, for some patients, cleaning below the gumline or an onward referral.',
    aftercare: 'Use the brushing and between-teeth cleaning methods recommended for you. Keep review appointments so the dentist can reassess the gums and discuss whether further treatment is needed.',
    faq: [
      ['Should I mention bleeding that only happens during brushing?', 'Yes. Tell the dentist how often it happens and whether you’ve noticed other changes.'],
      ['Will one cleaning be enough?', 'The number and type of visits depend on the condition and the response to initial care.']
    ],
    sources: ['gum', 'hygiene']
  },
  dentures: {
    slug: 'dentures',
    intro: 'Dentures are removable replacements for missing teeth. A partial denture replaces some teeth, while a complete denture replaces all teeth in an arch.',
    involves: 'The dentist discusses what you want to improve, such as chewing or fit, and checks the gums, bite and any remaining teeth.',
    reasons: 'A consultation can be useful if you are missing teeth or if an existing denture is loose, rubs, or feels difficult to use when eating or speaking.',
    assessment: 'Bring any denture you already wear. The dentist can assess fit and discuss whether to adjust it, replace it or consider another option.',
    procedure: 'A new denture commonly involves impressions or measurements, trial and fitting stages. Adjustments may be needed after you have worn it.',
    aftercare: 'Follow the cleaning and wearing instructions for your denture. Ask how to care for your gums and remaining teeth, and arrange an adjustment if you develop sore areas or the fit changes.',
    faq: [
      ['Can an existing denture be adjusted?', 'Sometimes. The dentist needs to check the fit and condition before recommending an adjustment or replacement.'],
      ['How long does it take to get used to dentures?', 'Adjustment varies from person to person. A follow-up visit can help if you are having difficulty with fit, speech or eating.']
    ],
    sources: ['dentures', 'treatments']
  },
  implants: {
    slug: 'dental-implant-consultation',
    intro: 'Implant dentistry uses supports placed in the jawbone to replace missing teeth. A consultation can help you decide whether an implant-supported crown, bridge or denture suits your needs.',
    involves: 'An implant is a support placed in the jawbone. It can hold an artificial tooth or help support a bridge or denture. The consultation is the assessment and planning stage.',
    reasons: 'You may want to discuss implants if you have missing teeth or a removable denture that feels unstable. Suitability depends on your oral and general health.',
    assessment: 'The dentist reviews the gap, gums, bone support, medical history and medicines. Further imaging, treatment of existing problems or a referral may be needed before a decision.',
    procedure: 'If an implant is appropriate, the plan can involve placement, a healing period and fitting the replacement teeth. Ask who would provide each stage and what the alternative options, risks and timescales are.',
    aftercare: 'For an implant you already have or receive later, follow the treating clinician’s instructions and ask about cleaning around it and recall visits.',
    faq: [
      ['Can everyone have an implant?', 'No. Your dentist will consider the condition of the gums and bone and other factors that can influence healing.'],
      ['Does a consultation mean the implant will be placed that day?', 'The consultation is for assessing suitability and discussing a plan. Treatment and timing are agreed separately.']
    ],
    sources: ['treatments', 'visit']
  },
  extraction: {
    slug: 'impacted-tooth-consultation',
    intro: 'An impacted tooth has not fully come through. An assessment can help decide whether to monitor it, treat a related problem or discuss removal.',
    involves: 'The dentist checks the tooth and the surrounding gums and adjacent teeth. Wisdom teeth are a common reason for this kind of assessment.',
    reasons: 'Pain, recurring swelling around a partially erupted tooth, difficulty cleaning the area or concern about a tooth on an existing X-ray are reasons to seek assessment.',
    assessment: 'The dentist reviews symptoms and examines the area. X-rays may help show the tooth position and its relationship to nearby structures.',
    procedure: 'Some impacted teeth can be monitored. If removal or other treatment is recommended, ask why, what the procedure and recovery would involve, and whether a referral is needed.',
    aftercare: 'If you have a tooth removed, use the instructions provided by the clinician who treated you. Ask how to manage the area and which symptoms should prompt you to contact the clinic.',
    faq: [
      ['Does every impacted wisdom tooth need removal?', 'No. If it is not causing problems, monitoring may be appropriate. A dentist can assess the position, symptoms and risks.'],
      ['Should I bring an old X-ray?', 'Bring it if available. The dentist can decide whether it answers the current question or if updated imaging is needed.']
    ],
    sources: ['wisdom', 'treatments']
  },
  rehabilitation: {
    slug: 'full-mouth-rehabilitation',
    intro: 'Full mouth rehabilitation brings several restorative treatments into one plan to address damaged, worn or missing teeth and improve how you bite and chew.',
    involves: 'The dentist considers how your teeth, gums and bite work together. Options may include crowns, bridges, dentures or implant-supported replacements.',
    reasons: 'Ask about an assessment if several teeth are worn or missing, chewing has become difficult, or multiple restorations need attention.',
    assessment: 'The dentist reviews your dental history and priorities, checks your teeth, gums and bite, and may recommend X-rays or other records to help plan care.',
    procedure: 'Care can happen in stages. The dentist may address decay or gum problems first, then plan restorations or replacements and check how they fit together.',
    aftercare: 'Ask how to clean around your restorations and when to return so the dentist can review your bite and check the condition of the restorations.',
    faq: [
      ['Will I need implants?', 'That depends on which teeth need to be replaced and the options suitable for you. Ask how an implant-supported replacement compares with a bridge or denture.'],
      ['How many visits will I need?', 'The number depends on the treatments in your plan and any healing needed between visits.']
    ],
    sources: ['treatments', 'visit']
  },
  orthodontics: {
    slug: 'orthodontics-and-invisible-aligners',
    intro: 'Orthodontic treatment moves teeth to address alignment and bite concerns. Options to discuss include fixed braces and removable clear aligners.',
    involves: 'Fixed braces use brackets and wires. Clear aligners use a series of removable trays made to move teeth gradually.',
    reasons: 'Ask about orthodontic assessment if you have crowded teeth, gaps or concerns about how your upper and lower teeth meet.',
    assessment: 'An assessment reviews your teeth, gums and bite. The clinician may take photographs, scans or X-rays to help compare treatment options.',
    procedure: 'Follow-up visits let the clinician check tooth movement and adjust the plan as needed. With aligners, ask when to change trays and how long to wear them each day.',
    aftercare: 'Follow your clinician’s retainer instructions after treatment to help keep your teeth in position.',
    faq: [
      ['Are clear aligners suitable for everyone?', 'Suitability depends on the movements your teeth need and whether you can follow the wear schedule.'],
      ['Will I need a retainer?', 'Retainers help hold teeth in their new positions after braces or aligners. Ask about the type and wear schedule for your case.']
    ],
    sources: ['orthodontics']
  },
  maxillofacial: {
    slug: 'maxillofacial-surgery',
    intro: 'Oral and maxillofacial surgery is a specialty that assesses and treats conditions affecting the mouth, jaws and face. A consultation can help determine whether you need specialist care.',
    involves: 'The specialty covers concerns such as complex impacted teeth, jaw alignment problems, facial injuries and some conditions affecting the tissues of the mouth.',
    reasons: 'You may be referred for a specialist opinion if a tooth is difficult to remove, if your jaw position affects your bite, or if a clinician identifies a lesion that needs further assessment.',
    assessment: 'Bring any relevant imaging, referral notes and a list of medicines. The clinician can review these and decide what examination or further imaging is needed.',
    procedure: 'The next step depends on the diagnosis. If surgery is recommended, the surgical team can explain the procedure, where it would take place, the risks and the expected recovery.',
    aftercare: 'Follow the treating team’s instructions and confirm who to contact with questions during recovery and when your follow-up is due.',
    faq: [
      ['Can I ask the clinic about a referral?', 'Yes. Ask what information to bring and whether the clinic can assess your concern or direct you to a specialist.'],
      ['What should I bring to the consultation?', 'Bring relevant reports or X-rays, any referral letter and an up-to-date list of the medicines you take.']
    ],
    sources: ['maxillofacial', 'wisdom']
  }
};
