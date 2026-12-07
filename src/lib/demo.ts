import type { Schema } from '../types'

export const DEMO_SCHEMA: Schema = {
  title: 'Atelier',
  tagline: 'A booking studio for people who make things by hand.',
  theme: { accent: '#ffb224', mode: 'dark' },
  sections: [
    {
      id: 's0',
      type: 'hero',
      eyebrow: 'Studio bookings',
      heading: 'Book the studio, skip the back-and-forth',
      subheading: 'Live availability, instant confirmations and a deposit that protects your time.',
      cta: { label: 'Check availability' },
    },
    {
      id: 's1',
      type: 'features',
      heading: 'Made for small studios',
      items: [
        { id: 'i0', title: 'Live calendar', text: 'Clients see real open slots and book without emailing you.' },
        { id: 'i1', title: 'Deposits built in', text: 'A small refundable hold keeps the calendar serious.' },
        { id: 'i2', title: 'Automatic reminders', text: 'Confirmations and nudges sent for you, every time.' },
      ],
    },
    {
      id: 's2',
      type: 'stats',
      heading: 'What changes in the first month',
      items: [
        { id: 'i0', title: '38%', text: 'fewer no-shows' },
        { id: 'i1', title: '12h', text: 'saved per week' },
        { id: 'i2', title: '4.9', text: 'client rating' },
        { id: 'i3', title: '0', text: 'double bookings' },
      ],
    },
    {
      id: 's3',
      type: 'testimonial',
      heading: 'From studio owners',
      items: [
        { id: 'i0', title: 'Maya · ceramicist', text: 'I stopped losing Sundays to scheduling. It just runs.' },
        { id: 'i1', title: 'Rohan · printmaker', text: 'The deposit alone paid for the first year.' },
      ],
    },
    {
      id: 's4',
      type: 'faq',
      heading: 'Before you book',
      items: [
        { id: 'i0', title: 'Can I reschedule?', text: 'Yes — free up to 48 hours before your slot.' },
        { id: 'i1', title: 'What is included?', text: 'Studio time, tools and a short induction on arrival.' },
      ],
    },
    {
      id: 's5',
      type: 'form',
      heading: 'Get the booking link',
      subheading: 'Drop your email and we will send your personal studio link.',
      cta: { label: 'Send my link' },
    },
  ],
}
