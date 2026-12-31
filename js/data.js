/* Project content — edit here to change the site's work section. */
window.CATEGORIES = ['All', 'Social campaigns', 'AI video & motion', 'Presentations', 'Brand identity'];

const range = (a, b, ext = 'webp', pre = '') => Array.from({ length: b - a + 1 }, (_, i) => `${pre}${a + i}.${ext}`);

window.PROJECTS = [
  {
    id: 'fkr', name: 'Fkr Media', cat: 1,
    tag: 'Social media direction · Art direction',
    cover: 'art/fkr/0.webp', thumb: 'art/p/fkr/thumb.webp', heroArt: 'art/p/fkr/figure.webp', heroRing: true, tint: '#003538',
    blurb: 'A surreal social direction for a creative marketing agency.',
    link: 'https://www.behance.net/gallery/252503563/Fkr-Media-Social-Media-Direction',
    text: [
      ['Overview', 'Fkr Media is a marketing agency specializing in strategic content and creative advertising for brands and organizations. I developed a distinctive social media direction designed to communicate complex marketing ideas through engaging, visually memorable content.'],
      ['Challenge', 'Advertising is crowded. To stand out, the agency needed a visual identity that felt unmistakably creative — one that captured attention instantly, reinforced its brand character, and showcased the depth of its creative capability.'],
      ['Solution', 'I turned to surrealism — bending reality just enough to spark curiosity. Opening on an unexpected, dreamlike image draws the viewer in from the first frame and holds their attention through a sense of wonder.'],
      ['Art direction', 'Surreal metaphor — unexpected visual objects that break convention and earn a second look. Dark cinematic — a moody black gradient that lends the work premium, cinematic gravity.']
    ],
    media: [
      { type: 'full', title: 'Before & after compositing', note: 'Every visual is built by hand — from raw stock to a surreal, finished frame.', items: ['art/p/fkr/ba.mp4'] },
      { type: 'row', title: 'Carousels', note: 'Five carousel series that turn marketing ideas into stories worth swiping.', tight: true, items: ['art/p/fkr/c1-1.webp', 'art/p/fkr/c1-2.webp', 'art/p/fkr/c1-3.webp', 'art/p/fkr/c1-4.webp'] },
      { type: 'row', tight: true, items: ['art/p/fkr/c2-1.webp', 'art/p/fkr/c2-2.webp', 'art/p/fkr/c2-3.webp', 'art/p/fkr/c2-4.webp'] },
      { type: 'row', tight: true, items: ['art/p/fkr/c3-1.webp', 'art/p/fkr/c3-2.webp', 'art/p/fkr/c3-3.webp', 'art/p/fkr/c3-4.webp'] },
      { type: 'row', tight: true, n: 4, items: ['art/p/fkr/c4-1.webp', 'art/p/fkr/c4-2.webp', 'art/p/fkr/c4-3.webp'] },
      { type: 'row', items: ['art/p/fkr/c5-1.webp', 'art/p/fkr/c5-2.webp', 'art/p/fkr/c5-3.webp', 'art/p/fkr/c5-4.webp'] },
      { type: 'full', title: 'The account', note: 'How the direction lives together on the profile — one dark, cinematic grid.', items: ['art/p/fkr/feed.webp'] },
      { type: 'row', title: 'Single posts', items: ['art/p/fkr/d-1.webp', 'art/p/fkr/d-2.webp', 'art/p/fkr/d-3.webp', 'art/p/fkr/d-4.webp'] },
      { type: 'row', title: 'Stories', maxw: '1036px', items: ['art/p/fkr/s-1.webp', 'art/p/fkr/s-2.webp', 'art/p/fkr/s-3.webp', 'art/p/fkr/s-4.webp', 'art/p/fkr/s-5.webp'] },
      { type: 'row', title: 'Article 01', note: 'Long-form ideas told as story sequences — a cover that hooks, then one clear point per frame.', maxw: '843px', items: ['art/p/fkr/a1-3.webp', 'art/p/fkr/a1-1.webp', 'art/p/fkr/a1-2.webp'] },
      { type: 'row', title: 'Article 02', items: ['art/p/fkr/a2-6.webp', 'art/p/fkr/a2-1.webp', 'art/p/fkr/a2-2.webp', 'art/p/fkr/a2-3.webp', 'art/p/fkr/a2-4.webp'] },
      { type: 'row', title: 'Article 03', maxw: '1128px', items: ['art/p/fkr/a3-4.webp', 'art/p/fkr/a3-1.webp', 'art/p/fkr/a3-2.webp', 'art/p/fkr/a3-3.webp'] }
    ]
  },
  {
    id: 'alhusna', name: 'AlHusna', cat: 2,
    tag: 'AI video · Animation · Sound design',
    cover: 'art/81.webp', loop: 'art/video/alhusna-loop.mp4', tint: '#2f4a1f',
    blurb: 'A 100-episode educational series for children in Saudi Arabia.',
    text: [
      ['Overview', 'Directed and produced an engaging 100-episode educational series tailored for young audiences in Saudi Arabia, exploring the 99 Names of Allah.'],
      ['My role', 'Led end-to-end multimedia production: established the visual direction, animated AI-generated imagery, edited voiceovers, and designed immersive soundscapes and visual effects to create cohesive, child-friendly storytelling.']
    ],
    media: [
      { type: 'video', src: 'art/video/alhusna-full.mp4', poster: 'art/video/alhusna-poster.jpg', title: 'Episode 47 — Ar-Raqib' },
      { type: 'vgrid', n: 2, title: 'Breakdown — from sketch to screen', note: 'Before the final animation, line-art passes lock the composition, staging and visual direction of every scene.', items: ['art/p/alhusna/sketch1.mp4', 'art/p/alhusna/sketch2.mp4', 'art/p/alhusna/sketch3.mp4', 'art/p/alhusna/sketch4.mp4'] },
      { title: 'The still AI-generated images', ratio: '16/9', cols: 2, items: ['art/83.webp', 'art/82.webp', 'art/85.webp', 'art/84.webp'] }
    ]
  },
  {
    id: 'eagles', name: 'Eagles Law Firm', cat: 4,
    tag: 'Brand identity · Art direction',
    cover: 'art/eagles/covers.webp', thumb: 'art/p/eagles/thumb.webp', caseCover: 'art/p/eagles/page01.webp', heroArt: 'art/eagles/symbol.svg', heroMark: true, tint: '#0f2233',
    blurb: 'An identity built on trust, protection and sharp vision.',
    text: [
      ['Overview', 'Eagles required an identity that clearly communicated trust and professionalism in a saturated legal market. The design needed to be consistent, versatile and scalable across print, web and social.'],
      ['The mark', 'The logo stems from three shapes. The sword symbolizes the power of law. The shield symbolizes protection, represented by the constitution and the rule of law. The eagle symbolizes sharp vision, survival, renewal, strength and leadership.']
    ],
    media: [
      { type: 'boards', title: 'Brand overview', items: ['art/p/eagles/page05.webp', 'art/p/eagles/page06.webp', 'art/p/eagles/page09.webp'] },
      { type: 'boards', title: 'Logo design', items: ['art/p/eagles/page15.webp', 'art/p/eagles/page16.webp', 'art/p/eagles/page17.webp', 'art/p/eagles/page19.webp', 'art/p/eagles/page20.webp'] },
      { type: 'boards', title: 'Moodboard, palette & pattern', items: ['art/p/eagles/page21.webp', 'art/p/eagles/page22.webp', 'art/p/eagles/page23.webp'] },
      { type: 'full', title: 'Look & feel', items: ['art/p/eagles/page25.webp'] },
      { type: 'duo', tight: true, items: ['art/p/eagles/page26.webp', 'art/p/eagles/page27.webp'] },
      { type: 'full', tight: true, items: ['art/p/eagles/page28.webp'] },
      { type: 'duo', tight: true, items: ['art/p/eagles/page29.webp', 'art/p/eagles/page30.webp'] },
      { type: 'duo', tight: true, items: ['art/p/eagles/page31.webp', 'art/p/eagles/page32.webp'] },
      { type: 'duo', tight: true, items: ['art/p/eagles/page33.webp', 'art/p/eagles/page34.webp'] },
      { type: 'full', tight: true, items: ['art/p/eagles/page35.webp'] },
      { type: 'duo', tight: true, items: ['art/p/eagles/page36.webp', 'art/p/eagles/page37.webp'] },
      { type: 'duo', tight: true, items: ['art/p/eagles/page38.webp', 'art/p/eagles/page39.webp'] },
      { type: 'full', items: ['art/p/eagles/page40.webp'] }
    ]
  },
  {
    id: 'millango', name: 'Millango', cat: 1,
    tag: 'Editorial art direction · Arabic layout',
    cover: 'art/millango-film.webp', loop: 'art/millango-rider.mp4', thumbStack: ['art/32.webp', 'art/43.webp', 'art/51.webp'], thumbTint: 'radial-gradient(ellipse at 39% 20%,#f8f8f7 0%,#eaeae9 54%,#c9c9c8 100%)', tint: '#d9d2c3',
    blurb: 'Three historical scripts turned into five-post stories.',
    text: [
      ['Overview', 'Millango is an Arabic-language editorial platform that explores Muslim history and culture through the lives of people, the places they shaped, and the communities they built.'],
      ['Design brief', 'Turn three historical scripts into five-post stories for an Arabic-speaking audience. Give each cover a reason to swipe and each following post one clear narrative job. I shaped the visual sequences, directed the AI-assisted, engraving-style imagery and built the Arabic layouts within Millango’s identity.'],
      ['Art direction', 'Editorial storytelling collage: archival engravings and sepia photography layered with torn-paper textures on warm parchment, paired with clean modern Arabic typography and generous negative space.'],
      ['Colour & contrast', 'Each story has its own world: warm parchment and sepia for South Africa, deep purple and monochrome portraits for The Gambia. A single bold yellow ties the series together.']
    ],
    media: [
      { type: 'bento', title: 'The Gambia', note: 'Deep purple and monochrome portraits — the story of a leader who freed his nation.', items: ['art/p/millango/africa-1.webp', 'art/p/millango/africa-2.webp', 'art/p/millango/africa-3.webp', 'art/p/millango/africa-4.webp', 'art/p/millango/africa-5.webp'] },
      { type: 'bento', title: 'South Africa', note: 'Warm parchment and sepia — how Islam reached the southern tip of Africa.', items: ['art/p/millango/yusuf-1.webp', 'art/p/millango/yusuf-2.webp', 'art/p/millango/yusuf-3.webp', 'art/p/millango/yusuf-4.webp', 'art/p/millango/yusuf-5.webp'] },
      { type: 'bento', title: 'Sheikh Yusuf', note: 'Engraving-style imagery and torn-paper horizons for a story of exile.', items: ['art/p/millango/gambia-1.webp', 'art/p/millango/gambia-2.webp', 'art/p/millango/gambia-3.webp', 'art/p/millango/gambia-4.webp', 'art/p/millango/gambia-5.webp'] }
    ]
  },
  {
    id: 'shotla', name: 'Shotla', cat: 1,
    tag: 'Coffee equipment · Product compositing',
    cover: 'art/shotla/0.webp', thumb: 'art/p/shotla/thumb.webp', heroArt: 'art/p/shotla/welcome-2.webp', heroBleed: true, heroPodium: true, tint: '#0b678b',
    blurb: 'Hand-built product visuals for a Saudi pour-over coffee brand.',
    link: 'https://www.behance.net/gallery/241419643/SHOTLA-Coffee-Brewing-Equipment-Visuals',
    text: [
      ['Overview', 'Created for SHOTLA, a Saudi coffee brand specializing in pour-over coffee equipment. All visuals were crafted manually using traditional design techniques.'],
      ['Direction', 'I built the product mockups from scratch, traced each tool with the Pen Tool and painted the light and shadows by hand. The blue set shows how the pieces fit together, while the white set gives each surface room to stand out.']
    ],
    media: [
      { type: 'boards', title: 'The brewing kit', items: ['art/p/shotla/pres3.webp', 'art/p/shotla/pres4.webp'] },
      { type: 'row', title: 'Final visuals', items: ['art/p/shotla/final1.webp', 'art/p/shotla/final2.webp', 'art/p/shotla/final3.webp', 'art/p/shotla/final4.webp'] },
      { type: 'vgrid', n: 2, title: 'Before & after', note: 'Flat product photos rebuilt into finished, lit scenes — traced with the Pen Tool and painted by hand.', items: ['art/p/shotla/ba1.mp4', 'art/p/shotla/ba2.mp4', 'art/p/shotla/ba3.mp4', 'art/p/shotla/ba4.mp4'] },
      { type: 'full', title: 'Step by step', items: ['art/p/shotla/steps-wide.mp4'] },
      { type: 'boards', title: 'Packaging', items: ['art/p/shotla/pres5.webp', 'art/p/shotla/pres6.webp'] },
      { type: 'duo', items: ['art/p/shotla/final5.webp', 'art/p/shotla/final6.webp'] },
      { type: 'full', title: 'Campaign banner', items: ['art/p/shotla/comp1.mp4'] }
    ]
  },
  {
    id: 'wolf', name: 'Bowling Wolf', cat: 1,
    tag: 'Gaming · Social media design',
    cover: 'art/wolf/0.webp', thumb: 'art/p/wolf/thumb.webp', heroArt: 'art/p/wolf/welcome-2.webp', heroBleed: true, tint: '#2a1150',
    blurb: 'A loud, competitive social voice for a gaming venue.',
    link: 'https://www.behance.net/gallery/212008465/BOWLING-WOLF-SOCIAL-MEDIA-DESIGNS',
    text: [
      ['Overview', 'A game and entertainment store in the Kingdom of Saudi Arabia focused on enhancing players’ moods and maintaining the quality of its games and equipment, while creating a competitive and enthusiastic atmosphere among players.']
    ],
    media: [
      { type: 'mosaic', n: 4, big: [0, 11], title: 'Social posts', note: 'A competitive, high-energy voice for players — neon, motion and bold Arabic type.', items: ['art/p/wolf/post1.webp', 'art/p/wolf/post2.webp', 'art/p/wolf/post3.webp', 'art/p/wolf/post4.webp', 'art/p/wolf/post5.webp', 'art/p/wolf/post6.webp', 'art/p/wolf/post7.webp', 'art/p/wolf/post8.webp', 'art/p/wolf/post9.webp', 'art/p/wolf/post10.webp', 'art/p/wolf/post11.webp', 'art/p/wolf/post12.webp', 'art/p/wolf/post13.webp', 'art/p/wolf/post14.webp'] },
      { type: 'row', n: 3, title: 'Stories', note: 'Occasion stories in the same neon world.', maxw: '760px', items: ['art/p/wolf/story1.webp', 'art/p/wolf/story2.webp', 'art/p/wolf/story3.webp'] }
    ]
  },
  {
    id: 'tam', name: 'Tam Global', cat: 1,
    tag: 'Social media · Company profile · Event print',
    cover: 'art/p/tam/thumb.webp', thumb: 'art/p/tam/thumb.webp', cubes: ['art/p/tam/c1', 'art/p/tam/c2', 'art/p/tam/c3'], tint: '#141D3C',
    blurb: 'Making trust visible for a Saudi excellence consultancy.',
    link: 'https://www.behance.net/gallery/231478473/Tam-Applications',
    text: [
      ['Overview', 'Tam Global is a Saudi consultancy in quality and institutional excellence. It prepares organizations, especially non-profits, for standards such as ISO 9001, the EFQM model and the Trusted Charity Mark.'],
      ['The challenge', 'Accreditation, governance and performance are serious subjects with nothing to photograph. Tam needed them to feel motivating, and needed every piece, from a single post to a roll-up, to look like one company.'],
      ['The direction', 'Working from the company’s existing logo and colours, I set one lighting rule: a deep navy space, a single ember light on the idea, and one short Arabic headline. The same rule runs through social, the profile and the event print.']
    ],
    media: [
      { type: 'compare', title: 'One light for everything', note: 'Source photos arrive in every colour. Each one is regraded into Tam’s navy and ember. Drag to compare.', items: [
        { label: 'Performance', before: 'art/p/tam/graph-raw.webp', after: 'art/p/tam/graph-tam.webp' },
        { label: 'Innovation', before: 'art/p/tam/infinity-raw.webp', after: 'art/p/tam/infinity-tam.webp' },
        { label: 'Achievement', before: 'art/p/tam/hand-raw.webp', after: 'art/p/tam/hand-tam.webp' }
      ] },
      { type: 'mosaic', n: 4, big: [0, 11], title: 'Social posts', note: 'One idea, one light, one line. A few bright posts break the rhythm of the feed.', items: ['art/p/tam/post1.webp', 'art/p/tam/post2.webp', 'art/p/tam/post3.webp', 'art/p/tam/post4.webp', 'art/p/tam/post5.webp', 'art/p/tam/post6.webp', 'art/p/tam/post7.webp', 'art/p/tam/post8.webp', 'art/p/tam/post9.webp', 'art/p/tam/post10.webp', 'art/p/tam/post11.webp', 'art/p/tam/post12.webp', 'art/p/tam/post13.webp', 'art/p/tam/post14.webp'] },
      { type: 'full', tight: true, title: 'Company profile', note: 'A 33-page profile that turns consulting services into calm, readable spreads.', items: ['art/p/tam/profile.webp'] },
      { type: 'row', n: 3, items: ['art/p/tam/page1.webp', 'art/p/tam/page2.webp', 'art/p/tam/page3.webp', 'art/p/tam/page4.webp', 'art/p/tam/page5.webp', 'art/p/tam/page6.webp'] },
      { type: 'full', title: 'Display cubes', note: 'Three stacked cubes, three messages: your steps to excellence start here, towards a sustainable future, be part of the change.', items: ['art/p/tam/cubes.webp'] },
      { type: 'full', tight: true, title: 'Roll-ups and brochure', note: 'Event pieces that explain the services and the Trusted Charity standard at a glance.', items: ['art/p/tam/rollups.webp'] },
      { type: 'duo', items: ['art/p/tam/brochure1.webp', 'art/p/tam/brochure2.webp'] }
    ],
    stat: { n: '+21%', label: 'Engagement', text: 'Increase in audience engagement over the contract with Tam Global.' }
  },
  {
    id: 'modd', name: 'Modd Co', cat: 1,
    tag: 'Campaign art direction · Social design',
    cover: 'art/61.webp', caseCover: 'art/p/modd/b01.webp', thumbStack: ['art/68.webp', 'art/66.webp', 'art/70.webp'], thumbTint: 'linear-gradient(145deg,#dce2e6,#aab9c2)', tint: '#132229',
    blurb: 'Social visuals that sell payment devices in Kuwait.',
    text: [
      ['Overview', 'A leading electronic payment company in Kuwait that sells new, advanced payment devices to store owners, facilitating customer payments.'],
      ['Design brief', 'Create a variety of social media visuals to boost sales for the KNET platform. I shaped the visual sequences, directed the imagery and built the Arabic layouts within the Modd identity.']
    ],
    media: [
      { type: 'boards', title: 'Visual campaign', items: ['art/p/modd/b02.webp', 'art/p/modd/b03.webp', 'art/p/modd/b04.webp', 'art/p/modd/b05.webp', 'art/p/modd/b06.webp', 'art/p/modd/b07.webp', 'art/p/modd/b08.webp'] }
    ]
  },
  {
    id: 'nextgen', name: 'NextGen', cat: 1,
    tag: 'Social media art direction · Design',
    cover: 'art/p/nextgen/post2.webp', thumbStack: ['art/p/nextgen/post1.webp', 'art/p/nextgen/post2.webp', 'art/p/nextgen/post4.webp'], thumbTint: 'radial-gradient(ellipse at 50% 20%,#3B2A86,transparent 65%),#0B0820', tint: '#0B0820',
    blurb: 'Digital marketing, told through surreal visual stories.',
    text: [
      ['Overview', 'NextGen is an Egyptian digital marketing agency serving businesses across Egypt and Saudi Arabia. It wanted a distinctive social presence that shows its forward-thinking approach to marketing, AI and emerging technology.'],
      ['The challenge', 'How does a marketing agency communicate innovation and still look sophisticated? Abstract marketing ideas had to become memorable visuals — premium enough for decision-makers, sharp enough to stop the scroll, and simple to understand.'],
      ['Creative concept', 'Beyond the ordinary: the potential hidden inside everyday objects. A turtle powered by a jet engine for accelerated growth, a crowned pawn for transformation, a small cat casting a lion’s shadow for an emerging brand — one unexpected detail, one story.'],
      ['Art direction', 'Cinematic surrealism and minimalism — controlled compositions, cinematic light and minimal type. Deep purple brings mystery and sophistication, electric cyan the agency’s tech personality, and lighter frames give the ideas room to breathe.'],
      ['Audience', 'Business owners, entrepreneurs and decision-makers looking for a premium marketing partner that understands today’s technology and the evolving digital landscape.'],
      ['My role', 'Creative concept · Art direction · Social media design · Visual storytelling · Image manipulation · Typography & layout · Carousel design.']
    ],
    stat: { n: '3–4', label: 'New clients within two months', text: 'During our two-month collaboration, the agency welcomed three to four new clients — the social collection was part of its wider push for brand awareness and new business.' },
    quote: 'Every brand has the potential to stand out. My goal was to make that potential visible.',
    media: [
      { type: 'row', n: 3, title: 'Social posts', note: 'One unexpected detail per frame — the idea lands before the caption is read.', items: ['art/p/nextgen/post1.webp', 'art/p/nextgen/post2.webp', 'art/p/nextgen/post3.webp', 'art/p/nextgen/post4.webp', 'art/p/nextgen/post5.webp', 'art/p/nextgen/post6.webp'] },
      { type: 'bento', title: 'Carousel — Audience map', note: 'Where your audience lives, platform by platform.', items: ['art/p/nextgen/caroA1.webp', 'art/p/nextgen/caroA2.webp', 'art/p/nextgen/caroA3.webp', 'art/p/nextgen/caroA4.webp', 'art/p/nextgen/caroA5.webp', 'art/p/nextgen/caroA6.webp', 'art/p/nextgen/caroA7.webp'] },
      { type: 'mosaic', n: 4, ratio: '4/5', side: true, title: 'Carousel — Before you advertise', note: 'Eight slides built to be swiped and saved — plus a customer-feedback story.', items: ['art/p/nextgen/story1.webp', 'art/p/nextgen/caroB1.webp', 'art/p/nextgen/caroB2.webp', 'art/p/nextgen/caroB3.webp', 'art/p/nextgen/caroB4.webp', 'art/p/nextgen/caroB5.webp', 'art/p/nextgen/caroB6.webp', 'art/p/nextgen/caroB7.webp', 'art/p/nextgen/caroB8.webp'] }
    ]
  },  {
    id: 'shamael', name: 'Shamael', cat: 2,
    tag: 'Motion graphics · After Effects',
    cover: 'art/93.webp', tint: '#16324f',
    blurb: 'The Prophet’s biography, told with modern tools for Ramadan.',
    text: [
      ['Overview', 'Created for display during Ramadan, to present Islamic religious stories about the Prophet in a modern way.'],
      ['Process', 'Inputs: still AI-generated images and a script only. The 2D images were generated with AI and the scenes were animated in After Effects. I shaped the overall direction of the video and built the environment around each image to bring life and power to the story.']
    ],
    media: [
      { type: 'embed', src: 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7307443549803827200?compact=1', title: 'Watch the episode' },
      { title: 'Still AI-generated images', layout: 'flow', h: 'clamp(240px,34vh,380px)', items: ['art/94.webp', 'art/95.webp', 'art/96.webp', 'art/98.webp'] }
    ]
  },
  {
    id: 'naqi', name: 'Naqi', cat: 3,
    tag: 'Creative proposal · Presentation design',
    cover: 'art/108.webp', tint: '#0b1b3a',
    blurb: 'A proposal for a dedicated creative department.',
    text: [
      ['Overview', 'I designed the agency’s creative presentation around NAQI’s existing blue identity. It proposes creating a dedicated creative department for NAQI, built on simple details and a precise presentation.'],
      ['Scope', 'Concept development, strategic framing, visual direction and financial proposal structure.']
    ],
    media: [{ type: 'boards', title: 'Presentation', items: ['art/110.webp', 'art/109.webp', 'art/111.webp', 'art/112.webp'] }]
  },
  {
    id: 'millango-motion', name: 'Millango in Motion', cat: 2,
    tag: 'Motion graphics · Editorial storytelling',
    cover: 'art/millango-film.webp', loop: 'art/video/millango-loop.mp4', tint: '#d9d2c3',
    blurb: 'Sheikh Yusuf’s exile, told through camera moves and torn paper.',
    text: [
      ['Overview', 'Millango is an Arabic-language editorial platform that explores Muslim history and culture through the lives of people, the places they shaped, and the communities they built.'],
      ['Motion', 'I used camera moves, torn-paper transitions and yellow highlights to guide the viewer through Sheikh Yusuf’s exile and the history of Islam at the Cape.']
    ],
    media: [{ type: 'video', src: 'art/p/millango/film.mp4', poster: 'art/video/millango-poster.jpg', title: 'Millango in Motion' }]
  },
  {
    id: 'qodwaty', name: 'Qodwaty', cat: 3,
    tag: 'Cultural initiative · Pitch design',
    cover: 'art/117.webp', tint: '#0f2a1d',
    blurb: 'A values-led pitch a partner could follow and approve.',
    text: [
      ['Overview', 'The proposal connects religious values to digital storytelling by shaping the message, imagery and examples around the initiative’s beliefs and principles.'],
      ['Approach', 'I organized its purpose, scope and budget into a clear sequence a prospective partner could follow and approve — that values-based approach makes the story more credible, relatable and meaningful to the intended audience.']
    ],
    media: [
      { type: 'boards', title: 'Pitch deck', items: ['art/117.webp', 'art/119.webp', 'art/118.webp', 'art/120.webp', 'art/121.webp'] }
    ]
  },
  {
    id: 'clemence', name: 'Clemence', cat: 4,
    tag: 'Brand guidelines · Packaging',
    cover: 'art/clemence/covers.webp', heroArt: 'art/clemence/m13.jpg', heroBlend: true, tint: '#1c2c44',
    blurb: 'Specialty sweets, made clear and simple for a premium audience.',
    text: [
      ['Overview', 'Clemence is a specialty sweets store in the Kingdom of Saudi Arabia that aims to reach the A-class of Saudi society — clearly and simply.'],
      ['Scope', 'Logo design, typography, colour palette, patterns, mockups, packaging and posters.']
    ],
    media: [
      { type: 'sheet', intro: 'A candy store in the Kingdom of Saudi Arabia that aims to reach the A-class of Saudi society — clearly and simply.',
        values: 'art/clemence/values.svg', valuesAlt: 'Modern, unique, luxury, simple · حديث، فريد، أنيق، بسيط',
        logos: [{ src: 'art/clemence/logo.svg', bg: '#ECBECE', alt: 'Clemence logo on cherry', label: 'Primary' }, { src: 'art/clemence/reverse.svg', bg: '#19375B', alt: 'Clemence logo reversed on blueberry', label: 'Reverse' }],
        primary: [{ img: 'art/clemence/silk0.webp', hex: '#F3C4D5' }, { img: 'art/clemence/silk1.webp', hex: '#19375B' }, { img: 'art/clemence/silk2.webp', hex: '#000000' }],
        palette: [['Blueberry', '#19375B'], ['Cherry', '#F3C4D5'], ['Pistachio', '#626841'], ['Coconut', '#E9DDCD'], ['Dough', '#CBAF8E'], ['Choco chips', '#220E19'], ['Peach', '#E2745A']],
        patterns: [{ src: 'art/clemence/repeat.svg', bg: '#ECBECE' }, { src: 'art/clemence/repeat2.svg', bg: '#19375B' }] },
      { type: 'mosaic', n: 2, ratio: '16/9', title: 'Products', items: ['art/clemence/m10.jpg', 'art/clemence/m11.jpg'] },
      { type: 'full', tight: true, items: ['art/clemence/m12.jpg'] },
      { type: 'mosaic', n: 2, ratio: '16/9', tight: true, items: ['art/clemence/m13.jpg', 'art/clemence/m14.jpg'] },
      { type: 'full', title: 'Posters', items: ['art/clemence/m15.jpg'] },
      { type: 'full', tight: true, items: ['art/clemence/m16.jpg'] }
    ]
  }
];

/* Each case study takes the project's own colours: bg, ink (text), accent. */
window.THEMES = {
  'fkr':             { bg: '#003538', ink: '#FFF2E1', accent: '#FF8BD0', grad: 'radial-gradient(ellipse at 72% 20%,#004a4d,transparent 55%),linear-gradient(115deg,#003538,#002528)' },
  'alhusna':         { bg: '#F3EBD6', ink: '#22301A', accent: '#4E8A2E' },
  'eagles':          { bg: '#092A25', ink: '#FBF4E8', accent: '#D3AE68', grad: 'radial-gradient(ellipse at 75% 18%,#11443A,transparent 60%)' },
  'millango':        { bg: '#F2C230', ink: '#17130E', accent: '#8A3B12' },
  'shotla':          { bg: '#062E46', ink: '#FFFFFF', accent: '#A3E9FF', grad: 'radial-gradient(ellipse at 78% 24%,#0B678B,transparent 62%)' },
  'wolf':            { bg: '#100521', ink: '#FFFFFF', accent: '#FF76B4', grad: 'radial-gradient(ellipse at 73% 32%,#420C58,transparent 54%),linear-gradient(125deg,#070621,#210326)' },
  'tam':             { bg: '#0F1630', ink: '#EEF0F6', accent: '#FF7A26', grad: 'radial-gradient(ellipse at 74% 30%,#24346B,transparent 58%),linear-gradient(120deg,#141D3C,#0A0F24)' },
  'modd':            { bg: '#132229', ink: '#EAF1F3', accent: '#6FD3B0', grad: 'radial-gradient(ellipse at 75% 18%,#24434F,transparent 60%)' },
  'nextgen':         { bg: '#0B0820', ink: '#F2EEFF', accent: '#3FE3F2', grad: 'radial-gradient(ellipse at 75% 18%,#33207A,transparent 60%),radial-gradient(ellipse at 10% 90%,#0E3A4A,transparent 55%)' },
  'shamael':         { bg: '#0E2440', ink: '#F3E6C4', accent: '#E2B04A' },
  'naqi':            { bg: '#071631', ink: '#E8EEF9', accent: '#4D8BFF' },
  'millango-motion': { bg: '#E9E1D0', ink: '#1D1813', accent: '#C8920A' },
  'qodwaty':         { bg: '#0C2B1E', ink: '#F1EBDD', accent: '#C8A867' },
  'clemence':        { bg: '#19375B', ink: '#FFF5F2', accent: '#F3C4D5', grad: 'linear-gradient(#19375B,#19375B)' }
};
