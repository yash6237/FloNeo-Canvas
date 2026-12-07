import { normalizeSchema } from './schema.mjs'

const NICHES = [
  {
    match: /(booking|appointment|reserve|salon|studio|clinic|dentist|barber|spa)/i,
    title: 'Bookly',
    tagline: 'Book your slot in seconds, not phone calls.',
    accent: '#ffb224',
    sections: [
      { type: 'hero', eyebrow: 'Smart booking', heading: 'Your calendar, finally calm', subheading: 'Let clients reserve real slots online while you focus on the work.', cta: { label: 'Book a slot' } },
      { type: 'features', heading: 'Built for busy schedules', items: [
        { title: 'Live availability', text: 'Slots update the moment a booking is confirmed — no double entries.' },
        { title: 'Instant reminders', text: 'Automatic email and SMS nudges cut no-shows before they happen.' },
        { title: 'Deposits up front', text: 'Take a small deposit at booking to lock in serious clients only.' },
      ] },
      { type: 'stats', heading: 'Less admin, more revenue', items: [
        { title: '38%', text: 'fewer no-shows after reminders' },
        { title: '12h', text: 'saved every week on scheduling' },
        { title: '4.9', text: 'average client rating' },
      ] },
      { type: 'faq', heading: 'Good questions', items: [
        { title: 'Can clients reschedule?', text: 'Yes — self-serve rescheduling within your cancellation window.' },
        { title: 'Does it sync my calendar?', text: 'Two-way sync with Google and Outlook calendars.' },
      ] },
      { type: 'form', heading: 'Ready when you are', subheading: 'Drop your email and we will set up your booking page today.', cta: { label: 'Get started' } },
    ],
  },
  {
    match: /(portfolio|designer|freelanc|photograph|creator|agency|studio)/i,
    title: 'Folio',
    tagline: 'A portfolio that does the pitching for you.',
    accent: '#8b7bff',
    sections: [
      { type: 'hero', eyebrow: 'Selected work', heading: 'Make the first impression count', subheading: 'A sharp, fast portfolio that turns visitors into enquiries.', cta: { label: 'View work' } },
      { type: 'gallery', heading: 'Recent projects', items: [
        { title: 'Northwind rebrand', text: 'Identity system and launch site for a climate startup.' },
        { title: 'Orbit dashboard', text: 'Product design for a analytics platform used by 40 teams.' },
        { title: 'Studio Lumen', text: 'Editorial website and photography direction.' },
      ] },
      { type: 'features', heading: 'Why clients hire me', items: [
        { title: 'Strategy first', text: 'Every project starts with the outcome, not the pixels.' },
        { title: 'Fast turnarounds', text: 'Weekly check-ins and clear milestones, no radio silence.' },
        { title: 'Built to ship', text: 'Production-ready code, not just beautiful mockups.' },
      ] },
      { type: 'testimonial', heading: 'Kind words', items: [
        { title: 'Ana, founder', text: 'The new site doubled our inbound leads in a month.' },
        { title: 'Dev, product lead', text: 'Clear thinking and clean delivery. Would hire again.' },
      ] },
      { type: 'cta', heading: 'Have a project in mind?', cta: { label: 'Start a conversation' } },
    ],
  },
  {
    match: /(dashboard|analytics|metric|data|saas|admin|report|monitor)/i,
    title: 'Pulse',
    tagline: 'Every metric that matters, in one live view.',
    accent: '#35d0ba',
    sections: [
      { type: 'hero', eyebrow: 'Realtime analytics', heading: 'See what your product is doing', subheading: 'Live dashboards that turn raw events into decisions in seconds.', cta: { label: 'See the demo' } },
      { type: 'stats', heading: 'Live right now', items: [
        { title: '2.4M', text: 'events processed today' },
        { title: '180ms', text: 'median query time' },
        { title: '99.98%', text: 'pipeline uptime' },
        { title: '14', text: 'prebuilt reports' },
      ] },
      { type: 'features', heading: 'Built for teams that move', items: [
        { title: 'Realtime streams', text: 'Watch cohorts and funnels update without a refresh.' },
        { title: 'Alerts that matter', text: 'Anomaly detection that flags real problems, not noise.' },
        { title: 'Shareable views', text: 'Send a live link to any stakeholder in one click.' },
      ] },
      { type: 'pricing', heading: 'Simple plans', items: [
        { title: 'Free — $0', text: 'One dashboard, 7-day history, perfect for trying it out.' },
        { title: 'Team — $29', text: 'Unlimited dashboards, 12-month history, five seats.' },
        { title: 'Scale — $99', text: 'SSO, custom retention and priority support.' },
      ] },
      { type: 'cta', heading: 'Bring your data to life', cta: { label: 'Try it free' } },
    ],
  },
  {
    match: /(shop|store|ecommerce|e-commerce|product|sell|merch|brand|coffee|fashion)/i,
    title: 'Market',
    tagline: 'A storefront that sells while you sleep.',
    accent: '#ff5c35',
    sections: [
      { type: 'hero', eyebrow: 'New season', heading: 'Small-batch goods, big character', subheading: 'Thoughtfully made products with a checkout that gets out of the way.', cta: { label: 'Shop the drop' } },
      { type: 'gallery', heading: 'Featured', items: [
        { title: 'Everyday Tote', text: 'Waxed canvas, built to outlast the trend cycle.' },
        { title: 'Desk Lamp 02', text: 'Warm, dimmable light for late-night work.' },
        { title: 'Field Notebook', text: 'Lay-flat binding, 160 pages of good paper.' },
      ] },
      { type: 'features', heading: 'Why people buy twice', items: [
        { title: 'Free shipping', text: 'On every order over the threshold — no surprise fees.' },
        { title: '30-day returns', text: 'Not right? Send it back, no questions asked.' },
        { title: 'Made to last', text: 'Materials chosen for years of daily use.' },
      ] },
      { type: 'testimonial', heading: 'From real customers', items: [
        { title: 'Priya', text: 'Arrived faster than promised and the quality is unreal.' },
        { title: 'Marco', text: 'Bought one, came back for three more. Enough said.' },
      ] },
      { type: 'cta', heading: 'Get first access to the next drop', cta: { label: 'Join the list' } },
    ],
  },
  {
    match: /(event|conference|meetup|wedding|festival|ticket|expo|hackathon)/i,
    title: 'Gather',
    tagline: 'From invite to check-in, without the chaos.',
    accent: '#ff4d8d',
    sections: [
      { type: 'hero', eyebrow: 'Event OS', heading: 'Run an event people remember', subheading: 'One page for tickets, agenda, guests and live check-in.', cta: { label: 'Get tickets' } },
      { type: 'features', heading: 'Everything in one place', items: [
        { title: 'Smart ticketing', text: 'Tiered passes, promo codes and instant QR delivery.' },
        { title: 'Live agenda', text: 'Update sessions and push changes to every guest automatically.' },
        { title: 'Check-in app', text: 'Scan guests at the door and watch attendance in realtime.' },
      ] },
      { type: 'stats', heading: 'Last edition', items: [
        { title: '1,200', text: 'guests checked in' },
        { title: '24', text: 'speakers on stage' },
        { title: '4.8', text: 'attendee rating' },
      ] },
      { type: 'faq', heading: 'Before you book', items: [
        { title: 'Are tickets refundable?', text: 'Full refund up to 14 days before the event.' },
        { title: 'Is there a virtual option?', text: 'Yes, a livestream pass is available at checkout.' },
      ] },
      { type: 'form', heading: 'Save your seat', subheading: 'Drop your email and we will send the ticket link.', cta: { label: 'Reserve' } },
    ],
  },
  {
    match: /(restaurant|cafe|food|menu|kitchen|bakery|pizza|dining)/i,
    title: 'Table',
    tagline: 'A menu that makes people hungry and a table that is always ready.',
    accent: '#ffb224',
    sections: [
      { type: 'hero', eyebrow: 'Kitchen open', heading: 'Honest food, everyday', subheading: 'Seasonal plates, natural wine and a room that feels like home.', cta: { label: 'Book a table' } },
      { type: 'gallery', heading: 'On the menu', items: [
        { title: 'Sourdough & butter', text: 'Baked each morning, cultured butter, flaky salt.' },
        { title: 'Charred greens', text: 'Smoked yoghurt, lemon, toasted seeds.' },
        { title: 'Brown butter tart', text: 'Dark chocolate, sea salt, crème fraîche.' },
      ] },
      { type: 'features', heading: 'The details', items: [
        { title: 'Walk-ins welcome', text: 'Half the room is kept free for spontaneous dinners.' },
        { title: 'Local produce', text: 'Menus change with what the farms send us.' },
        { title: 'Private dining', text: 'A back room for up to 18 guests, bookable online.' },
      ] },
      { type: 'cta', heading: 'Hungry yet?', cta: { label: 'Reserve now' } },
    ],
  },
  {
    match: /(fitness|gym|workout|yoga|health|training|coach|run)/i,
    title: 'Form',
    tagline: 'Training that fits your actual life.',
    accent: '#35d0ba',
    sections: [
      { type: 'hero', eyebrow: 'Coaching', heading: 'Stronger, one honest week at a time', subheading: 'Personalised plans, real coaches and progress you can see.', cta: { label: 'Start free' } },
      { type: 'features', heading: 'How it works', items: [
        { title: 'Assessment', text: 'A short intake sets your baseline and your goal.' },
        { title: 'Weekly plan', text: 'A program built around your schedule and equipment.' },
        { title: 'Coach check-ins', text: 'Message your coach and adjust before you stall.' },
      ] },
      { type: 'stats', heading: 'Members who stick with it', items: [
        { title: '92%', text: 'still training after 3 months' },
        { title: '3x', text: 'average weekly sessions' },
        { title: '4.9', text: 'coach rating' },
      ] },
      { type: 'cta', heading: 'Your first week is on us', cta: { label: 'Claim trial' } },
    ],
  },
  {
    match: /(course|school|learn|education|tutor|class|student|bootcamp)/i,
    title: 'Cohort',
    tagline: 'Learn by shipping, not by watching.',
    accent: '#7cc4ff',
    sections: [
      { type: 'hero', eyebrow: 'Cohort based', heading: 'Skills you can actually use', subheading: 'Live sessions, real projects and feedback from working practitioners.', cta: { label: 'Apply now' } },
      { type: 'features', heading: 'What makes it different', items: [
        { title: 'Project first', text: 'You build a real product from week one, not toy exercises.' },
        { title: 'Small cohorts', text: 'Capped at 20 so every question gets answered.' },
        { title: 'Career support', text: 'Portfolio reviews and interview practice included.' },
      ] },
      { type: 'pricing', heading: 'Choose a track', items: [
        { title: 'Starter — ₹0', text: 'Self-paced lessons and the community forum.' },
        { title: 'Cohort — ₹12k', text: 'Live classes, mentorship and graded projects.' },
        { title: 'Pro — ₹24k', text: 'Everything plus 1:1 coaching and job referrals.' },
      ] },
      { type: 'faq', heading: 'Common questions', items: [
        { title: 'Do I need experience?', text: 'No — the starter track assumes zero background.' },
        { title: 'Is it live?', text: 'Core sessions are live and recorded for replay.' },
      ] },
      { type: 'form', heading: 'Next cohort starts soon', subheading: 'Leave your email to get the syllabus and dates.', cta: { label: 'Get syllabus' } },
    ],
  },
]

const GENERIC = {
  title: 'Launchpad',
  tagline: 'Turn a rough idea into a real interface.',
  accent: '#ffb224',
  sections: [
    { type: 'hero', eyebrow: 'Introducing', heading: 'Describe it. See it. Ship it.', subheading: 'A faster way to go from an idea in your head to a working page.', cta: { label: 'Get started' } },
    { type: 'features', heading: 'Why teams switch', items: [
      { title: 'Start from intent', text: 'Write the idea in plain language and get a real starting point.' },
      { title: 'Edit directly', text: 'Click any element to change it — no re-prompting required.' },
      { title: 'Own the output', text: 'Export clean, portable code that you control.' },
    ] },
    { type: 'stats', heading: 'By the numbers', items: [
      { title: '10x', text: 'faster first draft' },
      { title: '80%', text: 'less boilerplate' },
      { title: '0', text: 'vendor lock-in' },
    ] },
    { type: 'faq', heading: 'Questions', items: [
      { title: 'Do I need to code?', text: 'No — start visually and export code when you are ready.' },
      { title: 'Can I export?', text: 'Yes, the output is yours in a portable format.' },
    ] },
    { type: 'cta', heading: 'Build the thing in your notes', cta: { label: 'Start free' } },
  ],
}

export function fallbackSchema(idea = '') {
  const text = String(idea)
  const niche = NICHES.find((n) => n.match.test(text)) || GENERIC
  return normalizeSchema(
    {
      title: niche.title,
      tagline: niche.tagline,
      theme: { accent: niche.accent, mode: 'dark' },
      sections: niche.sections,
    },
    idea,
  )
}
