import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/tokens";

const prisma = new PrismaClient();

async function main() {
  const ownerPass = process.env.SEED_OWNER_PASSWORD || "ICS-Owner-2026!";
  const editorPass = process.env.SEED_EDITOR_PASSWORD || "ICS-Editor-2026!";
  const opsPass = process.env.SEED_OPS_PASSWORD || "ICS-Ops-2026!";

  // 1. Staff Users (3 RBAC roles from PRD Section 10)
  const owner = await prisma.staffUser.upsert({
    where: { email: "owner@idealconceptsolutions.com" },
    update: {},
    create: {
      email: "owner@idealconceptsolutions.com",
      displayName: "David Joshua Owulo",
      passwordHash: hashPassword(ownerPass),
      role: "OWNER_ADMIN",
      enabled: true,
      twoFactorEnabled: false,
    },
  });

  await prisma.staffUser.upsert({
    where: { email: "editor@idealconceptsolutions.com" },
    update: {},
    create: {
      email: "editor@idealconceptsolutions.com",
      displayName: "ICS Editorial Desk",
      passwordHash: hashPassword(editorPass),
      role: "EDITOR",
      enabled: true,
      twoFactorEnabled: false,
    },
  });

  await prisma.staffUser.upsert({
    where: { email: "operations@idealconceptsolutions.com" },
    update: {},
    create: {
      email: "operations@idealconceptsolutions.com",
      displayName: "ICS Operations Desk",
      passwordHash: hashPassword(opsPass),
      role: "OPERATIONS",
      enabled: true,
      twoFactorEnabled: false,
    },
  });

  // 2. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "Ideal Concept Solutions",
      descriptor: "AUDIO / SYSTEMS / EDUCATION",
      address: "8 Atunwa Street, off Unity Road, Ikeja, Lagos, Nigeria",
      founderName: "David Joshua Owulo",
      defaultSeoTitle: "Ideal Concept Solutions — Studio Thinking. Live Sound.",
      defaultSeoDescription:
        "Professional audio engineering, live sound production, audiovisual integration, consultancy and practical audio education from Lagos, Nigeria.",
      publicEmail: "idealconceptsolutions@gmail.com",
      publicPhonePrimary: "+234 803 439 8177",
      publicPhoneSecondary: "+234 818 875 2164",
      whatsappUrl: "https://wa.me/2348034398177",
      enquiryRecipients: "idealconceptsolutions@gmail.com",
      instagramUrl: "https://instagram.com/idealconceptsolutions",
      youtubeUrl: "",
      facebookUrl: "",
      additionalLinkUrl: "",
      emailProvider: "Resend",
      senderDomain: "idealconceptsolutions.com",
      senderAddress: "no-reply@idealconceptsolutions.com",
      approvedSalesHostsJson: JSON.stringify(["selar.co", "selar.com"]),
      analyticsEnabled: true,
      analyticsConsentRequired: true,
    },
  });

  // 3. Five Approved Services (Screens 02–07)
  const services = [
    {
      slug: "system-design-installation",
      orderIndex: 1,
      kicker: "SERVICES / SYSTEMS",
      title: "System Design, Installation & Integration",
      headline: "Build around the space. Design for the purpose.",
      shortSummary:
        "Audio and audiovisual systems designed around the space, the programme and the people who operate them.",
      body: "A successful system begins with understanding how your facility will be used. We assess your requirements and develop audio and audiovisual solutions that support your people, programme and operational needs.",
      scopeTitle: "What the engagement can cover",
      scopeItemsJson: JSON.stringify([
        "Technical assessment and requirements planning.",
        "Audio and audiovisual system design.",
        "Equipment specification and integration planning.",
        "Installation and commissioning.",
        "Calibration and agreed operational support.",
      ]),
      extraHeading: "Spaces we serve",
      extraBody:
        "Houses of worship, auditoriums, conference facilities, corporate spaces, recording studios and broadcast environments.",
      closingHeading: "Planning a new facility or improving an existing one?",
      closingBody:
        "Tell us about the space, its intended use and your current stage of planning. We will discuss the next practical step.",
      ctaLabel: "Discuss an Installation",
      secondaryCtaLabel: "Start a System Enquiry",
      secondaryCtaHref: "/contact?category=Installation&source=service:system-design-installation",
      enquiryCategory: "Installation",
      tagsJson: JSON.stringify([
        "Assessment",
        "Design",
        "Installation",
        "Commissioning",
      ]),
      relatedLinkLabel: "Explore Consultancy & Optimisation",
      relatedLinkHref: "/services/consultancy-optimisation",
      seoTitle: "System Design, Installation & Integration — Ideal Concept Solutions",
      seoDescription:
        "Audio and audiovisual systems planned around your space, purpose and operational needs.",
      sourceNotes: "Approved copy from ICS_Screen_by_Screen_Website_Content.md Screen 03",
    },
    {
      slug: "live-sound-recording",
      orderIndex: 2,
      kicker: "SERVICES / PRODUCTION",
      title: "Live Sound, Recording & Production",
      headline: "Prepare well. Capture the moment.",
      shortSummary:
        "Preparation and engineering support for live events, recording sessions and broadcast requirements.",
      body: "We support live events and recording projects through production planning, sound engineering and recording workflows. We pay attention to the stage, the performers, the audience and the requirements of the final recording or broadcast.",
      scopeTitle: "Support shaped around the assignment",
      scopeItemsJson: JSON.stringify([
        "Live sound engineering.",
        "Multitrack and event recording.",
        "Vocal recording and production.",
        "Playback and multitrack integration.",
        "Broadcast and livestream audio.",
      ]),
      extraHeading: "",
      extraBody: "",
      closingHeading: "Start with a clear production brief.",
      closingBody:
        "Share the event or recording format, location, proposed dates and technical information already available. We will discuss the scope and preparation required.",
      ctaLabel: "Brief Us on Your Production",
      secondaryCtaLabel: "View Selected Work",
      secondaryCtaHref: "/projects",
      enquiryCategory: "Live Production",
      tagsJson: JSON.stringify([
        "Live Engineering",
        "Multitrack Recording",
        "Playback",
        "Broadcast Audio",
      ]),
      relatedLinkLabel: "Explore Studio Grade 1",
      relatedLinkHref: "/studio-grade-1",
      seoTitle: "Live Sound, Recording & Production — Ideal Concept Solutions",
      seoDescription:
        "Thoughtful preparation and musical detail for live events, recording sessions and broadcast audio.",
      sourceNotes: "Approved copy from ICS_Screen_by_Screen_Website_Content.md Screen 04",
    },
    {
      slug: "mixing-mastering",
      orderIndex: 3,
      kicker: "SERVICES / MIXING & MASTERING",
      title: "Mixing & Mastering",
      headline: "Let the intention of the music come through.",
      shortSummary:
        "Recordings shaped with attention to clarity, musical balance, dynamics and character.",
      body: "We shape recordings with attention to balance, dynamics, tone, space and emotional character. From a single release to a live worship project, our approach begins with understanding what the music is trying to communicate.",
      scopeTitle: "Made for the music",
      scopeItemsJson: JSON.stringify([
        "Mixing brings the recorded elements into a coherent musical relationship.",
        "Mastering prepares the agreed final mix for its intended delivery requirements.",
        "We discuss the project, source material and creative direction before agreeing the work.",
      ]),
      extraHeading: "Before we begin",
      extraBody:
        "Source-file requirements, deliverables, revision limits, fees and timelines are confirmed as part of the engagement.",
      closingHeading: "Ready to discuss your recording?",
      closingBody:
        "Tell us about your release format, track count, timeline and creative direction so we can agree the best next step.",
      ctaLabel: "Discuss Your Recording",
      secondaryCtaLabel: "Start a Mixing & Mastering Enquiry",
      secondaryCtaHref: "/contact?category=Mixing+%26+Mastering&source=service:mixing-mastering",
      enquiryCategory: "Mixing & Mastering",
      tagsJson: JSON.stringify(["Singles", "Albums", "Live Recordings"]),
      relatedLinkLabel: "Explore Mixing Fundamentals",
      relatedLinkHref: "/store/mixing-fundamentals",
      seoTitle: "Mixing & Mastering — Ideal Concept Solutions",
      seoDescription:
        "Clarity, balance and character shaped around the intention of your music.",
      sourceNotes: "Approved copy from ICS_Screen_by_Screen_Website_Content.md Screen 05",
    },
    {
      slug: "consultancy-optimisation",
      orderIndex: 4,
      kicker: "SERVICES / CONSULTANCY",
      title: "Consultancy & System Optimisation",
      headline: "Understand what you have. Improve what it does.",
      shortSummary:
        "Practical guidance to understand limitations, improve workflows and make informed equipment decisions.",
      body: "An upgrade is not always the first answer. We assess equipment, routing and production workflows to identify limitations and help you make informed decisions.",
      scopeTitle: "Areas of support",
      scopeItemsJson: JSON.stringify([
        "Audio infrastructure assessment.",
        "System troubleshooting and optimisation.",
        "Equipment specification and upgrade planning.",
        "New-facility technical planning.",
        "Broadcast and conference audio guidance.",
        "Technical operations and workflow review.",
      ]),
      extraHeading: "",
      extraBody: "",
      closingHeading: "Tell us where the difficulty begins.",
      closingBody:
        "Describe your current setup, the problem you are experiencing and what you want to achieve. Include your location and any relevant project timing.",
      ctaLabel: "Request a System Review",
      secondaryCtaLabel: "Request a Consultation",
      secondaryCtaHref: "/contact?category=Consultancy&source=service:consultancy-optimisation",
      enquiryCategory: "Consultancy",
      tagsJson: JSON.stringify([
        "System Reviews",
        "Troubleshooting",
        "Upgrade Planning",
      ]),
      relatedLinkLabel: "Explore System Design & Integration",
      relatedLinkHref: "/services/system-design-installation",
      seoTitle: "Consultancy & System Optimisation — Ideal Concept Solutions",
      seoDescription:
        "Understand your system and make better use of the equipment you already have.",
      sourceNotes: "Approved copy from ICS_Screen_by_Screen_Website_Content.md Screen 06",
    },
    {
      slug: "training-team-development",
      orderIndex: 5,
      kicker: "SERVICES / PEOPLE DEVELOPMENT",
      title: "Training & Team Development",
      headline: "Develop the people behind the equipment.",
      shortSummary:
        "Learning that connects technical knowledge, musical understanding and practical judgement.",
      body: "We help engineers and teams connect technical knowledge with practical judgement. Training is shaped around the experience of the participants and the needs of the organisation.",
      scopeTitle: "What training can address",
      scopeItemsJson: JSON.stringify([
        "Live production and intentional soundcheck habits.",
        "Digital audio routing, gain staging and console workflows.",
        "Mixing balance, dynamics and musical interpretation.",
        "Broadcast workflows and livestream audio consistency.",
        "System optimisation and collaboration with musicians and worship leaders.",
      ]),
      extraHeading: "Build a shared understanding.",
      extraBody:
        "An effective production team needs clear responsibilities, common language and an understanding of how its equipment and people work together.",
      closingHeading: "Commission training for your team.",
      closingBody:
        "Tell us about your team, the system you use and the areas you want to improve.",
      ctaLabel: "Plan Team Training",
      secondaryCtaLabel: "Explore Learning Programmes",
      secondaryCtaHref: "/training",
      enquiryCategory: "Training",
      tagsJson: JSON.stringify([
        "Engineers",
        "Worship Teams",
        "Production Leaders",
      ]),
      relatedLinkLabel: "Explore Studio Grade 1 Masterclass",
      relatedLinkHref: "/training/studio-grade-1-masterclass",
      seoTitle: "Training & Team Development — Ideal Concept Solutions",
      seoDescription:
        "Practical learning for engineers, worship teams and production leaders.",
      sourceNotes: "Approved copy from ICS_Screen_by_Screen_Website_Content.md Screen 07",
    },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  // 4. Two Approved Launch Publications (Screens 09–13, honest PREVIEW_ONLY state)
  const products = [
    {
      slug: "mixing-fundamentals",
      title: "Mixing Fundamentals",
      subtitle: "Practical Handbook / David Joshua Owulo",
      productType: "Book",
      author: "David Joshua Owulo",
      edition: "First Edition",
      tagline: "Hear the relationship. Choose the right tool.",
      summary:
        "Understand balance, dynamics, frequency, space and stereo placement through explanations, worked examples and practical exercises.",
      description:
        "A practical guide to understanding balance, dynamics, frequency, space and stereo placement in a live mix. Mixing Fundamentals combines explanations, worked examples, troubleshooting guidance and exercises to help engineers make more deliberate decisions.",
      intendedReaders:
        "Emerging and practising engineers, particularly those working in worship environments.",
      contentsJson: JSON.stringify([
        {
          part: "Part One / The Foundations",
          summary:
            "Build a balance, understand your processing tools and develop the habits behind more deliberate mixing decisions.",
        },
        {
          part: "Part Two / The BGV Bus",
          summary:
            "Prepare individual voices and bring backing vocals together as a musical section.",
        },
        {
          part: "Part Three / The Drums",
          summary:
            "Work through source preparation, phase, processing and bus decisions while protecting the character of the kit.",
        },
      ]),
      highlightsJson: JSON.stringify([
        "Balance before processing.",
        "Headroom, compression, gates and EQ.",
        "Fair A/B comparisons.",
        "Backing vocal preparation and bus processing.",
        "Drum control, cohesion and natural character.",
        "Practical soundcheck drills and checklists.",
      ]),
      availability: "PREVIEW_ONLY",
      salesProvider: "",
      checkoutUrl: "",
      priceMinor: null,
      currency: "",
      productTerms:
        "Format, permitted use and delivery arrangements are confirmed on the approved sales listing when released.",
      sampleApproved: true,
      samplePagesJson: JSON.stringify([
        {
          pageNumber: 1,
          section: "Introduction — Why Balance Comes First",
          heading: "Hear the relationship before reaching for a plugin.",
          body: "Before touching a compressor or an equaliser, listen to the relationship between the lead vocal, the harmonic foundation and the rhythmic pulse. Many engineers fight problems with steep EQ cuts that were really gain-staging or fader-balance issues.",
          callout: "Practical drill: Pull every insert out for three minutes in rehearsal and build the best musical balance using only gain, polarity, panning and faders.",
        },
        {
          pageNumber: 2,
          section: "Part One — Fair A/B Comparisons",
          heading: "Louder is not automatically better.",
          body: "Whenever you engage compression or additive EQ, level-match your bypass comparison. A 2 dB volume jump tricks the ear into preferring a harsher sound. Discipline in gain matching trains honest judgement at the console.",
          callout: "Checklist: Match perceived loudness before deciding whether any processor stays engaged.",
        },
        {
          pageNumber: 3,
          section: "Part Two — The BGV Bus",
          heading: "Shape voices as a choir, not competing soloists.",
          body: "Individual vocal preparation solves microphone proximity, plosives and dynamic spikes. Group bus processing then glues blend, tonal consistency and spatial depth so backing vocals support the lead without masking clarity.",
          callout: "Preview boundary: This approved extract introduces the handbook structure. Register your interest for full release details.",
        },
      ]),
      rightsNotes: "Approved sample extract; full publication remains restricted until Selar listing activation.",
      status: "PUBLISHED",
    },
    {
      slug: "stage-first",
      title: "Stage First",
      subtitle: "Studio Grade 1 Technical Journal / Volume 1, Issue 2",
      productType: "Journal",
      author: "David Joshua Owulo",
      edition: "Volume 1 · Issue 2 · December 2026",
      tagline: "Build the mix from the stage outward.",
      summary:
        "Explore the preparation behind a 48-input worship production, from performer monitoring to gain ownership and changeovers.",
      description:
        "Explore a practical account of preparing a 48-input, multi-artist worship event. Stage First examines the decisions behind monitoring, microphone gain ownership, changeover defaults and coordinated production planning.",
      intendedReaders:
        "Live sound engineers, monitor engineers, technical directors and production team leaders.",
      contentsJson: JSON.stringify([
        {
          part: "Field Report",
          summary:
            "Preparation and production decisions built around the Street Praise brief in Jos.",
        },
        {
          part: "Backstage Class",
          summary:
            "Seven changeover mistakes and the habits that help prevent them.",
        },
        {
          part: "In the Studio",
          summary:
            "Exercises for rehearsing the routing and stereo decisions a live stage will demand.",
        },
        {
          part: "Classwork",
          summary:
            "Practical exercises to rebuild and apply the ideas from the field report.",
        },
      ]),
      highlightsJson: JSON.stringify([
        "48-input multi-artist stage planning and patch discipline.",
        "Clear gain ownership between FOH, monitor and broadcast desks.",
        "Seven changeover mistakes and repeatable stage defaults.",
        "Studio-side routing drills before arriving at the venue.",
      ]),
      availability: "PREVIEW_ONLY",
      salesProvider: "",
      checkoutUrl: "",
      priceMinor: null,
      currency: "",
      productTerms:
        "A practice-based educational journal published by Ideal Concept Solutions. Purchase terms apply on release.",
      sampleApproved: true,
      samplePagesJson: JSON.stringify([
        {
          pageNumber: 1,
          section: "Field Report — Street Praise Brief",
          heading: "The front-of-house mix begins before a fader moves.",
          body: "On a 48-input multi-artist stage, chaos rarely starts at the console. It starts with unclear input ownership, undocumented wireless channels and unmanaged monitor bleed. Preparing stage order buys headroom for every musical moment.",
          callout: "Key rule: Lock gain ownership and stage-box labelling before the first band steps onto the platform.",
        },
        {
          pageNumber: 2,
          section: "Backstage Class — Changeover Discipline",
          heading: "Design default states for calm five-minute transitions.",
          body: "When an event moves between ministers and ensembles, predictable mute groups, documented vocal swaps and clear stage-manager hand signals eliminate rushed un-muting and feedback surprises.",
          callout: "Preview boundary: Approved sample extract from Volume 1, Issue 2. Register your interest for full release access.",
        },
      ]),
      rightsNotes: "Approved sample extract from Stage First Vol 1 Issue 2; full journal PDF restricted.",
      status: "PUBLISHED",
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: prod,
    });
  }

  // 5. Training Programme (Screens 14–16)
  await prisma.trainingProgramme.upsert({
    where: { slug: "studio-grade-1-masterclass" },
    update: {},
    create: {
      slug: "studio-grade-1-masterclass",
      category: "PROFESSIONAL DEVELOPMENT",
      title: "Studio Grade 1 Professional Audio Engineering Masterclass",
      tagline: "Move beyond operating the console.",
      summary:
        "Develop the knowledge and judgement needed to prepare systems, interpret music and solve production problems. The masterclass brings together technical understanding, practical application and the responsibilities of serving in a worship environment.",
      intendedParticipants:
        "Engineers seeking professional development and organisations interested in strengthening their production teams.",
      prerequisites:
        "Foundational familiarity with live or studio audio workflows is helpful; cohort specifics are confirmed when each schedule opens.",
      outcomesJson: JSON.stringify([
        "Prepare live sound systems with studio-minded gain structure and calibration discipline.",
        "Interpret musical arrangement and vocal dynamics intentionally in real time.",
        "Diagnose and solve acoustic, routing and broadcast problems calmly under pressure.",
        "Build repeatable team workflows across musicians, worship leaders and technical staff.",
      ]),
      curriculumJson: JSON.stringify([
        { title: "01 / Digital audio engineering", detail: "Signal flow, clocking, headroom and reliable console architecture." },
        { title: "02 / Professional live sound production", detail: "Stage preparation, monitoring priorities and multi-input event planning." },
        { title: "03 / Mixing techniques and signal processing", detail: "Balance before processing, dynamics control, EQ clarity and spatial depth." },
        { title: "04 / Music appreciation and intentional sound design", detail: "Listening to harmony, groove and vocal phrasing so engineering serves the moment." },
        { title: "05 / Broadcast audio and livestream production", detail: "Translating live energy into controlled, intelligible online and broadcast mixes." },
        { title: "06 / Recording, mixing and mastering workflows", detail: "Capturing strong multitrack sources that reduce corrective post-production work." },
        { title: "07 / System optimisation and troubleshooting", detail: "Getting more from existing infrastructure before recommending upgrades." },
      ]),
      deliveryNotes:
        "The published schedule for each cohort will specify its curriculum, delivery format and participation requirements.",
      enquiryCategory: "Training",
      status: "PUBLISHED",
      sourceNotes: "Approved copy from ICS_Screen_by_Screen_Website_Content.md Screen 15",
    },
  });

  // 6. Five Approved Launch Projects (Screens 17–18)
  const projects = [
    {
      slug: "ty-bello-selected-recording-projects",
      title: "TY Bello — Selected Recording Projects",
      category: "Recording",
      exactRole: "Recording",
      artistOrOrg: "TY Bello",
      projectDate: "Selected Releases",
      location: "Lagos, Nigeria",
      summary:
        "Recording work across selected releases documented in the ICS portfolio.",
      assignment:
        "Capture clean, expressive vocal and instrumental performances ready for musical mixing and release.",
      contribution:
        "Recording engineering across selected sessions documented in the Ideal Concept Solutions portfolio, focusing on microphone placement, clean gain structure and calm session execution.",
      projectNotes:
        "Exact credit records apply to the specific documented sessions and releases.",
      relatedServiceSlugsJson: JSON.stringify([
        "live-sound-recording",
        "mixing-mastering",
      ]),
      imageCaption: "Illustrative console visual — selected recording credits documented in the ICS portfolio.",
      imageRightsStatus: "ILLUSTRATIVE",
      status: "PUBLISHED",
      sourceNotes: "Screen 17 launch card",
    },
    {
      slug: "tim-godfrey-fearless-community-selected-projects",
      title: "Tim Godfrey & Fearless Community — Selected Projects",
      category: "Mixing & Mastering",
      exactRole: "Recording, Mixing & Mastering",
      artistOrOrg: "Tim Godfrey & Fearless Community",
      projectDate: "Selected Releases",
      location: "Lagos, Nigeria",
      summary:
        "Selected recordings and releases, with the specific engineering contribution identified by project.",
      assignment:
        "Deliver high-energy worship recordings and mixes balancing large vocal ensembles with full live instrumentation.",
      contribution:
        "Recording, mixing and mastering contributions across selected projects, preserving ensemble power while maintaining vocal clarity and translation.",
      projectNotes:
        "Specific role scope is documented per individual release in the ICS archive.",
      relatedServiceSlugsJson: JSON.stringify([
        "live-sound-recording",
        "mixing-mastering",
      ]),
      imageCaption: "Illustrative spectral visual — selected recording, mixing and mastering work.",
      imageRightsStatus: "ILLUSTRATIVE",
      status: "PUBLISHED",
      sourceNotes: "Screen 17 launch card",
    },
    {
      slug: "one-million-man-worship-december-2026",
      title: "One Million Man Worship — December 2026",
      category: "Broadcast",
      exactRole: "Broadcast Engineering",
      artistOrOrg: "One Million Man Worship",
      projectDate: "December 2026",
      location: "Port Harcourt, Nigeria",
      summary:
        "Broadcast audio work for the three-day worship gathering in Port Harcourt.",
      assignment:
        "Deliver a coherent, intelligible and musically faithful broadcast mix for remote listeners across three days of large-scale live worship.",
      contribution:
        "Dedicated broadcast audio engineering: managing crowd ambience integration, vocal intelligibility, dynamic control and consistent broadcast loudness throughout the gathering.",
      projectNotes:
        "Broadcast routing separated cleanly from front-of-house compensation so online listeners experienced balanced studio-minded clarity.",
      relatedServiceSlugsJson: JSON.stringify(["live-sound-recording"]),
      imageCaption: "Illustrative broadcast signal visual — Port Harcourt three-day gathering.",
      imageRightsStatus: "ILLUSTRATIVE",
      status: "PUBLISHED",
      sourceNotes: "Screen 17 launch card",
    },
    {
      slug: "behold-the-king-december-2026",
      title: "Behold the King — December 2026",
      category: "Live Sound",
      exactRole: "Live Mixing",
      artistOrOrg: "Behold the King",
      projectDate: "December 2026",
      location: "National Theatre, Lagos",
      summary:
        "An 80-plus-input worship production involving band, strings, brass and vocals at the National Theatre, Lagos.",
      assignment:
        "Mix a complex, orchestral-scale live worship gathering with over 80 active inputs spanning rhythm section, strings, brass and lead/choir vocals.",
      contribution:
        "Front-of-house live mixing applying StudioGrade1 preparation: disciplined input grouping, acoustic-orchestral balance, dynamic layering and clear vocal focus inside a major auditorium.",
      projectNotes:
        "High-channel-count productions rely on structured stage preparation and clear bus hierarchy so every section breathes.",
      relatedServiceSlugsJson: JSON.stringify([
        "live-sound-recording",
        "consultancy-optimisation",
      ]),
      imageCaption: "Illustrative 80+ input console overview — National Theatre, Lagos.",
      imageRightsStatus: "ILLUSTRATIVE",
      status: "PUBLISHED",
      sourceNotes: "Screen 17 launch card",
    },
    {
      slug: "victoria-orenze-spirit-chants",
      title: "Victoria Orenze — Spirit Chants",
      category: "Recording",
      exactRole: "Recording & Mixing",
      artistOrOrg: "Victoria Orenze",
      projectDate: "Selected Release",
      location: "Lagos, Nigeria",
      summary:
        "Recording and mixing contribution documented in the ICS portfolio.",
      assignment:
        "Capture spontaneous worship moments with warmth, intimacy and dynamic honesty, then shape the mix without losing live authenticity.",
      contribution:
        "Recording and mixing engineering focused on preserving vocal nuance, natural room depth and musical cohesion.",
      projectNotes: "",
      relatedServiceSlugsJson: JSON.stringify([
        "live-sound-recording",
        "mixing-mastering",
      ]),
      imageCaption: "Illustrative waveform visual — Spirit Chants recording & mixing contribution.",
      imageRightsStatus: "ILLUSTRATIVE",
      status: "PUBLISHED",
      sourceNotes: "Screen 17 launch card",
    },
  ];

  for (const proj of projects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
  }

  // 7. Policy & Site Content Records (Screen 30 & 35)
  const contentRecords = [
    {
      slug: "privacy",
      sectionKey: "policy",
      title: "Privacy Policy",
      summary:
        "How Ideal Concept Solutions handles personal information collected through this website.",
      body: `## Overview
Ideal Concept Solutions respects your privacy and collects only the personal information needed to respond to your enquiries, manage consented learning-list subscriptions and operate this website responsibly.

## Information you provide
When you submit an enquiry, we store your name, email address, enquiry category, message and any optional details you choose to share (such as organisation, phone number, location, timing or indicative budget). We use these details strictly to review and respond to your enquiry.

## Learning-list subscriptions & consent
Subscribing to our learning list requires a separate affirmative opt-in and email confirmation. Sending an enquiry never subscribes you to marketing emails automatically. Every learning-list email includes a direct unsubscribe link, and unsubscribed addresses remain suppressed unless you explicitly subscribe and confirm again.

## External purchase providers
When publications become available for purchase, checkout and payment processing are handled on approved external sales platforms (such as Selar). Ideal Concept Solutions does not collect or store payment-card details on this website.

## Data retention & contact
Enquiry records are retained only as long as required to support active conversations, agreed client work or documented operational retention limits. To request updates or deletion of your personal information, email idealconceptsolutions@gmail.com.`,
      status: "PUBLISHED",
      publishedAt: new Date("2026-12-28T00:00:00Z"),
      sourceNotes: "Baseline policy text aligned with PRD Section 14; review with business owner prior to production DNS launch.",
    },
    {
      slug: "terms",
      sectionKey: "policy",
      title: "Terms of Use",
      summary: "The terms that apply when using this website.",
      body: `## Using this website
This website provides information about Ideal Concept Solutions' audio engineering services, StudioGrade1 philosophy, educational publications, training programmes and partnership enquiries.

## Intellectual property
All original text, publications, sample previews, technical diagrams and brand elements presented on this website remain the property of Ideal Concept Solutions or their respective rights holders. Approved sample previews are provided for personal evaluation and may not be redistributed or resold.

## Enquiries and engagements
Submitting a contact, training or partnership enquiry starts a conversation with our team; it does not create a binding service agreement, guaranteed booking or fee commitment until scope, timelines and terms are confirmed directly in writing.

## External links
Links to approved external sales providers, registration destinations or social profiles lead to third-party services governed by their own terms and privacy practices.

## Questions
Questions about these Terms of Use may be sent to idealconceptsolutions@gmail.com.`,
      status: "PUBLISHED",
      publishedAt: new Date("2026-12-28T00:00:00Z"),
      sourceNotes: "Baseline terms aligned with PRD launch boundaries.",
    },
    {
      slug: "purchase-terms",
      sectionKey: "policy",
      title: "Purchase Terms",
      summary:
        "Information about product access, permitted use and the terms applicable to purchases.",
      body: `## External checkout boundary
When Ideal Concept Solutions publications are marked Available, purchasing takes place through an approved external sales platform (initially Selar). Payment processing, receipts, digital file delivery and refund handling occur under that sales provider's actual checkout arrangements and stated product terms.

## Preview Only and Coming Soon states
Resources listed as Preview Only or Coming Soon are not yet active for checkout. Approved sample previews allow you to inspect the material before release, and release-interest requests notify you when an approved listing opens.

## Permitted use and team access
Individual publication purchases are for single-user reference unless team licensing is explicitly stated on the product listing. Organisations wishing to equip an entire church or production team should contact us to discuss team access or commissioned training.

## Order support
If you need assistance with a completed purchase, send your order reference and the email address used at checkout to idealconceptsolutions@gmail.com. Never send payment-card details by email.`,
      status: "PUBLISHED",
      publishedAt: new Date("2026-12-28T00:00:00Z"),
      sourceNotes: "Baseline purchase terms matching PRD FR-06 and FR-08.",
    },
  ];

  for (const rec of contentRecords) {
    await prisma.siteContentRecord.upsert({
      where: { slug: rec.slug },
      update: {},
      create: rec,
    });
  }

  // 8. Seed one initial Audit Event so Audit History works cleanly
  const existingAuditCount = await prisma.auditEvent.count();
  if (existingAuditCount === 0) {
    await prisma.auditEvent.create({
      data: {
        actorId: owner.id,
        actorEmail: owner.email,
        action: "WORKSPACE_SEEDED",
        targetType: "System",
        targetId: "default",
        outcome: "SUCCESS",
        metadataJson: JSON.stringify({
          note: "Initial approved ICS content and staff roles provisioned",
        }),
      },
    });
  }

  console.log("ICS database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
