export const brand = {
  name: "MTUK Nagar Ride",
  short: "MTUK",
  tagline: "Apna Nagar. Apni Ride.",
  description:
    "Live e-rickshaw booking for passengers and verified local service providers. Same app, same network, same fare you see before you ride.",
  email: "mtukride@gmail.com",
  phone: "89798 69805",
  // E.164 form for tel: and WhatsApp links.
  phoneIntl: "+918979869805",
  whatsapp: `https://wa.me/918979869805?text=${encodeURIComponent("Hi MTUK Nagar Ride, I have a question.")}`,
  hours: "6:00 AM – 11:00 PM · All days",
  city: "Your nagar, on demand",
  logo: "/mtuk-logo.png",
  heroImage: "/hero-section.png",
  // Google Play links. Leave empty until the app is live: the site then shows "Coming soon".
  passengerAppUrl: "",
  captainAppUrl: "",
};

export const socials = [
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/share/1dx3p6HboU/" },
  { id: "instagram", label: "Instagram", handle: "@mtuk_ride", href: "https://www.instagram.com/mtuk_ride" },
] as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/book", label: "Book a ride" },
  { href: "/#fares", label: "Fares" },
  { href: "/#faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
  { href: "/partner", label: "Become a partner" },
  { href: "/contact", label: "Contact" },
];

export const company = "M-TUK Innovations";

export const companyAbout = {
  name: "M-TUK Innovations",
  tagline: "Innovation That Moves India.",
  paragraphs: [
    "M-TUK Innovations is an emerging technology-driven venture committed to transforming local mobility, transportation, logistics, and digital services through innovative, affordable, and customer-centric solutions.",
    "Our focus is on leveraging technology to connect customers with local transport operators, businesses, and service providers through smart digital platforms. We aim to simplify everyday transportation, improve service accessibility, support local entrepreneurs, and create new business and employment opportunities, particularly in Tier-2 and Tier-3 cities.",
  ],
  mission:
    "To develop innovative, accessible, and technology-enabled solutions that simplify everyday mobility and digital services, empower local businesses and entrepreneurs, enhance customer convenience, and create sustainable livelihood opportunities across India.",
  vision:
    "To become a trusted innovation-driven venture that transforms local mobility and digital services across India, making technology accessible to every city and community.",
  coreFocus: [
    "Smart Local Mobility Solutions",
    "Technology-Enabled Transportation",
    "Hyperlocal Logistics and Delivery",
    "Digital Platforms and Services",
    "Local Entrepreneurship and Employment Generation",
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
  intro:
    "MTUK Nagar Ride started from a simple gap: passengers waiting on the roadside, and e-rickshaw drivers circling without a clear next trip.",
  paragraphs: [
    "Nagar travel is short, frequent, and local. It should not feel like a black-box taxi app built for another city. Fares should be visible. Drivers should be known. The ride should stay in the neighbourhood it belongs to.",
    "We built one network for both sides. Passengers book in the MTUK Nagar Ride app and watch the trip live. Service providers apply here, submit documents, and go online only after the operations team verifies them. The website and the app share the same accounts, the same vehicles, and the same ride ledger.",
    "The aim is not a marketplace of strangers. It is a trusted nagar fleet — drivers who can earn on every verified trip, and families who can send someone to the market without guessing the fare.",
  ],
  beliefs: [
    { title: "Local first", body: "Routes, pricing and partners are built for nagar trips, not airport runs." },
    { title: "Verify before pickup", body: "A driver goes online only after documents are checked by the admin team." },
    { title: "One platform", body: "The website, the admin desk and the mobile app are the same system." },
  ],
};

// How a passenger ride works, start to finish.
export const rideSteps = [
  { title: "Set pickup and drop", body: "Your GPS location fills the pickup. Search any place, landmark or past trip for the drop." },
  { title: "Choose Sharing or Private", body: "See both fares before you book. Sharing is per seat; Private is the whole e-rickshaw." },
  { title: "Share your OTP", body: "Track the driver live. When they arrive, tell them your 4-digit OTP to start the ride." },
  { title: "Pay cash at the drop", body: "The fare you saw at booking is the fare you pay. No surge, no hidden charges." },
];

export const rideTypes = [
  {
    id: "sharing",
    title: "Sharing",
    tagline: "Cheapest way to travel",
    points: [
      "Pay only for your seat (book 1 to 4 seats)",
      "The driver may pick up others going your way",
      "Your fare never goes up when others join",
    ],
    bestFor: "Daily travel, students, office and market trips",
  },
  {
    id: "private",
    title: "Private",
    tagline: "The whole e-rickshaw, just for you",
    points: [
      "No other passenger on your trip",
      "Room for up to 4 people and luggage",
      "Often picked up faster: the driver earns more",
    ],
    bestFor: "Family, luggage, late evening and urgent trips",
  },
] as const;

export const safety = [
  { title: "Verified drivers", body: "Every driver's identity and documents are checked by the MTUK team before they can take a ride." },
  { title: "OTP on every ride", body: "The trip starts only after you share your OTP, so you always get into the right e-rickshaw." },
  { title: "Live tracking", body: "Watch the driver come to you and follow your trip on the map until the drop." },
  { title: "Location on record", body: "While online, a driver's live location is shared with the MTUK team and local traffic police." },
];

export const faqs = [
  {
    q: "How do I book an e-rickshaw?",
    a: "Open the MTUK Nagar Ride app, set your pickup and drop, choose Sharing or Private, and tap Book. A nearby verified driver accepts and you can track them live.",
  },
  {
    q: "What is the difference between Sharing and Private?",
    a: "Sharing is priced per seat and the driver may pick up other passengers going your way. Private books the whole e-rickshaw for you (up to 4 people) and costs 4 times the seat fare.",
  },
  {
    q: "How is the fare calculated?",
    a: "A sharing seat costs ₹10 up to 3 km, ₹15 up to 5 km, then ₹5 for every extra km. Private is 4 times that. The fare is fixed when you book and does not change during the ride.",
  },
  {
    q: "Can I switch between Sharing and Private after booking?",
    a: "Yes. While you are still waiting for a driver, you can switch on the ride screen. The app shows the new fare before you switch.",
  },
  {
    q: "How do I pay?",
    a: "Pay the driver in cash when you reach your drop.",
  },
  {
    q: "Can I cancel a ride?",
    a: "Yes, from the ride screen, until the driver reaches your pickup. Just pick a reason so we can improve.",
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
  {
    step: "01",
    title: "Apply on this website",
    body: "Share your details and take a live photo. Aadhaar, licence and vehicle photo uploads are optional but speed up approval.",
  },
  {
    step: "02",
    title: "Admin verifies you",
    body: "The operations team reviews your details, live photo and any documents you shared on the same dashboard that runs live rides.",
  },
  {
    step: "03",
    title: "Sign in to MTUK Captain",
    body: "Open the MTUK Captain app and sign in with the email and password from your application. Your profile is already waiting.",
  },
  {
    step: "04",
    title: "Go online and earn",
    body: "Get nearby Private and Sharing requests, start each trip with the passenger's OTP, and collect cash at the drop.",
  },
];
