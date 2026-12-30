export const brand = {
  name: "MTUK Nagar Ride",
  short: "MTUK",
  tagline: "Apna Nagar. Apni Ride.",
  description:
    "Book an e-rickshaw with a driver MTUK has verified. The fare is fixed before you ride, and you pay in cash at the drop.",
  email: "mtukride@gmail.com",
  phone: "89798 69805",
  // E.164 form for tel: and WhatsApp links.
  phoneIntl: "+918979869805",
  whatsapp: `https://wa.me/918979869805?text=${encodeURIComponent("Hi MTUK Nagar Ride, I have a question.")}`,
  hours: "6:00 AM – 11:00 PM · All days",
  city: "Your nagar, on demand",
  logo: "/mtuk-logo.png",
  // Same logo without the white margin, for the header and footer.
  logoTrim: "/mtuk-logo-trim.webp",
  heroImage: "/hero-section.png",
  // Google Play links. Leave empty until the app is live: the site then shows "Coming soon".
  passengerAppUrl: "",
  captainAppUrl: "",
};

export const socials = [
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/share/1dx3p6HboU/" },
  { id: "instagram", label: "Instagram", handle: "@mtuk_ride", href: "https://www.instagram.com/mtuk_ride" },
] as const;

// Header links. The footer adds the rest (footerNav).
export const nav = [
  { href: "/#fares", label: "Fares" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#safety", label: "Safety" },
  { href: "/partner", label: "Drive & earn" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export const footerNav = [
  {
    title: "Ride",
    links: [
      { href: "/book", label: "Book a ride" },
      { href: "/#fares", label: "Fares" },
      { href: "/#safety", label: "Safety" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Drive",
    links: [
      { href: "/partner", label: "Drive with MTUK" },
      { href: "/partner#earnings", label: "Earnings calculator" },
      { href: "/partner#apply", label: "Apply online" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/team", label: "Team" },
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Admin desk" },
    ],
  },
];

export const company = "M-TUK Innovations";

export const companyAbout = {
  name: "M-TUK Innovations",
  tagline: "Innovation That Moves India.",
  summary:
    "M-TUK Innovations builds digital platforms that connect people with local transport operators, businesses and service providers, mainly in Tier-2 and Tier-3 cities. MTUK Nagar Ride is our e-rickshaw booking service.",
  mission:
    "Make everyday mobility and digital services simple to use, and help local drivers and businesses earn a steady living from them.",
  vision: "Local mobility technology that every Indian city and community can use, not only the big metros.",
  coreFocus: [
    "Local mobility",
    "Transport technology",
    "Hyperlocal logistics and delivery",
    "Digital platforms and services",
    "Local entrepreneurship and jobs",
  ],
};

export type Leader = {
  slug: string;
  name: string;
  initials: string;
  title: string;
  photo: string;
  highlights: string[];
  bio: string[];
  roles: { title: string; org: string[] }[];
  focus: string[];
};

export const team: Leader[] = [
  {
    slug: "mukul-jain",
    name: "Mukul Jain",
    initials: "MJ",
    title: "Founder & Director",
    photo: "/team/mukul-jain.jpg",
    highlights: ["Academician", "Researcher", "Entrepreneur", "Startup & Innovation Professional"],
    bio: [
      "Mr. Mukul Jain is the Founder & Director of M-TUK Innovations, bringing together an interest in innovation, strategic business development, and technology-enabled ventures.",
      "He also serves as the Incubation Manager at SDCMS Incubation Foundation, S.D. College of Management Studies, Muzaffarnagar, where he contributes to startup development, incubation initiatives, entrepreneurial mentoring, and strengthening the institutional startup ecosystem.",
      "With experience spanning management education, academic research, and institutional incubation, he brings an integrated perspective to venture development and innovation management. Through M-TUK Innovations, he aims to advance practical, scalable solutions in local mobility, transportation, logistics, and digital services, with an emphasis on customer convenience, local business enablement, and opportunities in emerging markets.",
    ],
    roles: [
      { title: "Founder & Director", org: ["M-TUK Innovations"] },
      {
        title: "Incubation Manager",
        org: ["SDCMS Incubation Foundation", "S.D. College of Management Studies, Muzaffarnagar"],
      },
    ],
    focus: [
      "Startup incubation & entrepreneurship",
      "Innovation & business development",
      "Technology-enabled business models",
      "Strategic partnerships",
      "Management research & education",
      "Mobility, logistics & digital services",
    ],
  },
  {
    slug: "prashant-tomar",
    name: "Prashant Tomar",
    initials: "PT",
    title: "Director & Co-Founder",
    photo: "/team/prashant-tomar.jpg",
    highlights: ["Technocrat", "Senior Faculty, MCA", "Innovation Activity Coordinator"],
    bio: [
      "Mr. Prashant Tomar is a Technocrat and Senior Faculty Member in the MCA Department at S.D. College of Management Studies, Muzaffarnagar. Combining technical knowledge with an academic perspective, he is actively engaged in technology-oriented initiatives and the development of practical software solutions.",
      "His innovation work includes Stock Management Software and Library Management Software with Barcode. He also serves as the Innovation Activity Coordinator of the SDCMS Institute Innovation Council.",
      "As Director & Co-Founder of M-TUK Innovations, he contributes to the organisation's technology direction and its efforts to build practical digital solutions across local mobility, transportation, logistics, and emerging service sectors.",
    ],
    roles: [
      { title: "Director & Co-Founder", org: ["M-TUK Innovations"] },
      {
        title: "Senior Faculty Member, MCA Department",
        org: ["S.D. College of Management Studies, Muzaffarnagar"],
      },
      { title: "Innovation Activity Coordinator", org: ["SDCMS Institute Innovation Council"] },
    ],
    focus: [
      "Technology direction",
      "Practical software solutions",
      "Stock & library management systems",
      "Institutional innovation",
      "Mobility, logistics & service sectors",
    ],
  },
  {
    slug: "mohd-anas",
    name: "Mohd Anas",
    initials: "MA",
    title: "Chief Technology Officer (CTO)",
    photo: "/team/mohd-anas.jpg",
    highlights: ["Technologist", "Product Builder", "Systems Architect", "Digital Innovation Professional"],
    bio: [
      "Mr. Mohd Anas is the Chief Technology Officer (CTO) of M-TUK Innovations, where he leads the company's technology vision, product engineering, and digital infrastructure.",
      "He is responsible for translating business goals into reliable, scalable technology solutions, overseeing the design and development of the company's web and mobile platforms, backend systems, and operational tools. His work spans software architecture, cloud deployment, data management, and system security, with a strong focus on performance, usability, and long-term scalability.",
      "Working closely with the founding team, he drives the technical execution of M-TUK Innovations' initiatives in local mobility, transportation, logistics, and digital services, building technology that improves customer convenience, enables local businesses, and supports growth in emerging markets.",
    ],
    roles: [
      {
        title: "Chief Technology Officer (CTO)",
        org: ["M-TUK Innovations", "Engineering, Platform & Product Development"],
      },
    ],
    focus: [
      "Technology strategy & product roadmap",
      "Software architecture & system design",
      "Web & mobile application development",
      "Cloud infrastructure, security & scalability",
      "Data, automation & AI-enabled solutions",
      "Mobility, logistics & digital platforms",
    ],
  },
];

export type Member = {
  slug: string;
  name: string;
  role: string;
  photo: string;
  tags: string[];
  // Optional profile text: the first paragraph shows on the card, the rest under "Read more".
  bio?: string[];
};

export const members: Member[] = [
  {
    slug: "krishna",
    name: "Krishna",
    role: "Social Media Manager & Digital Influencer",
    photo: "/team/krishna.jpg",
    tags: ["Social media", "Digital branding", "Influencer marketing"],
    bio: [
      "Mr. Krishna is the Social Media Manager and Digital Influencer at M-TUK Innovations, where he is responsible for managing the company's social media presence, digital branding, and online audience engagement.",
      "He plays a key role in developing and executing social media strategies across platforms like Instagram and Facebook, creating engaging content, managing brand communication, and strengthening the company's digital identity. His work focuses on content planning, social media growth, trend analysis, influencer marketing, and building meaningful connections with online audiences.",
      "Alongside his role in social media management, he brings experience as an Instagram and Facebook Influencer, understanding audience behavior, content trends, and digital engagement. Working closely with the founding and marketing teams, he aims to enhance M-TUK Innovations' brand visibility, connect with target audiences, promote its services, and build a strong and recognizable digital presence.",
    ],
  },
  {
    slug: "suyash-sharma",
    name: "Suyash Sharma",
    role: "Technical & Social Media",
    photo: "/team/suyash-sharma.jpg",
    tags: ["Technical", "Social media"],
  },
  {
    slug: "manish-sehgal",
    name: "Manish Sehgal",
    role: "Technical & Social Media",
    photo: "/team/manish-sehgal.jpg",
    tags: ["Technical", "Social media"],
  },
];

export const story = {
  intro: "Passengers were waiting on the roadside while drivers circled without a clear next trip.",
  paragraphs: [
    "MTUK Nagar Ride started from that gap. E-rickshaw trips inside a nagar are short, frequent and local, so the fare should be visible, the driver should be known, and nobody should have to bargain at the kerb.",
    "We built one network for both sides. Passengers book and follow the trip live. Drivers apply online, and go online only after our team has checked who they are.",
  ],
};

// How a passenger ride works. Each step is shown with the matching screen of the passenger app.
export const rideSteps = [
  {
    title: "Set pickup and drop",
    body: "GPS fills in where you are. Search a landmark, a market or a past trip for where you are going.",
    image: "/app/search.webp",
    alt: "App screen: searching for City Hospital as the drop",
  },
  {
    title: "Compare both fares, then book",
    body: "Sharing is priced per seat, for 1 to 4 seats. Private books the whole e-rickshaw. You can still switch while you wait for a driver.",
    image: "/app/choose.webp",
    alt: "App screen: Sharing at 15 rupees a seat next to Private at 60 rupees",
  },
  {
    title: "Watch the driver arrive",
    body: "You see the driver's name, vehicle number and distance. Give them your 4-digit OTP when you are seated.",
    image: "/app/track.webp",
    alt: "App screen: driver 3 minutes away, trip OTP and safety tools",
  },
  {
    title: "Pay cash and rate the ride",
    body: "The amount is the one you agreed to at booking. Rate the driver once you reach.",
    image: "/app/done.webp",
    alt: "App screen: ride completed, with a star rating for the driver",
  },
];

export const rideTypes = [
  {
    id: "sharing",
    title: "Sharing",
    tagline: "Pay for your seat",
    points: ["Others going your way may join", "Your fare stays the same when they do", "Suits daily travel, college, office and market trips"],
  },
  {
    id: "private",
    title: "Private",
    tagline: "The whole e-rickshaw",
    points: ["Nobody else is picked up on the way", "Space for your luggage", "Suits urgent and late evening trips"],
  },
] as const;

export const safety = [
  { title: "Drivers are checked first", body: "The MTUK team reviews each driver's identity, licence and vehicle details. Until that is done, they cannot take a ride." },
  { title: "Your trip is live on the map", body: "Follow the driver to your pickup, then follow the trip to your drop." },
  { title: "Share the trip with family", body: "From the app, send a link that shows where you are. They can open it without signing in." },
  { title: "SOS in the app", body: "One button on the ride screen alerts the MTUK team. For police or medical help, call 112." },
  { title: "Driver location on record", body: "While a driver is online, their live location is shared with the MTUK team and can be shared with local traffic police." },
];

export const faqs = [
  {
    q: "How do I book an e-rickshaw?",
    a: `Open Book a ride on this website and sign in with your email. Set your pickup and drop, choose Sharing or Private, and confirm. A nearby verified driver accepts and you can track them live. ${brand.passengerAppUrl ? "The MTUK Nagar Ride app on Google Play works the same way." : "The MTUK Nagar Ride app is coming soon on Google Play."}`,
  },
  {
    q: "What is the difference between Sharing and Private?",
    a: "Sharing is priced per seat, and the driver may pick up other passengers going your way. Private books the whole e-rickshaw for you and costs 4 times the seat fare.",
  },
  {
    q: "How is the fare calculated?",
    a: "A sharing seat costs ₹10 up to 3 km, ₹15 up to 5 km, then ₹5 for every extra km. Private is 4 times that. The fare is fixed when you book and does not change during the ride.",
  },
  {
    q: "How do I pay?",
    a: "In cash, to the driver, when you reach your drop.",
  },
  {
    q: "Can I cancel a ride? Is there a fee?",
    a: "You can cancel from the ride screen until the driver reaches your pickup. There is no cancellation fee right now.",
  },
  {
    q: "What should I do if I feel unsafe?",
    a: `Press SOS on the ride screen in the app to alert the MTUK team, and call 112 for police or medical help. You can also call us on +91 ${brand.phone}.`,
  },
  {
    q: "When does MTUK run?",
    a: `Every day, ${brand.hours.split(" · ")[0]}.`,
  },
  {
    q: "How do I become an MTUK driver?",
    a: "Apply on the Become a partner page with your details and a live photo. After the MTUK team verifies you, sign in to the MTUK Captain app and go online.",
  },
];

export const partnerSteps = [
  { title: "Apply online", body: "Fill in one form and take a live photo on your phone." },
  { title: "We verify you", body: "The MTUK team checks your details and any documents you add." },
  { title: "Sign in to MTUK Captain", body: "Use the email and password from your application." },
  { title: "Go online and earn", body: "Accept nearby requests, start with the passenger's OTP, collect cash at the drop." },
];

// What the partner form asks for. Keep in step with components/site/partner-form.tsx.
export const partnerNeeds = {
  required: [
    "Aadhaar number (we store only the last 4 digits)",
    "Driving licence number and expiry date",
    "Vehicle registration number and model",
    "Your address, mobile number and email",
    "A live photo taken in the form",
  ],
  optional: ["Aadhaar card, front and back", "Driving licence copy", "Vehicle photo with the number plate visible"],
};
