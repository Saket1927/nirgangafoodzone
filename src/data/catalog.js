export const PACKET_CATEGORIES = [
  {
    id: 'breakfast',
    name: 'Breakfast Packets',
    shortDesc: 'Poha, Upma, Idli, Thepla, Dhokla and morning tea-time combinations.',
    description:
      'Freshly prepared, hygienically packed morning meal packets suited for office shifts, corporate meetings, factory mornings, and institutional events.',
    image: '/images/cat-breakfast.jpg',
    imageAlt: 'Packed Indian breakfast box with masala poha, green chutney, and tea cup',
    sampleItems: [
      'Kanda / Masala Poha',
      'Vegetable Rava Upma',
      'Steamed Idli with Chutney & Sambar',
      'Methi Thepla with Pickle / Curd',
      'Khaman Dhokla with Chutney',
      'Other Custom Breakfast Combinations',
    ],
  },
  {
    id: 'lunch',
    name: 'Lunch Packets',
    shortDesc: 'Complete meal boxes, rice-based meals, roti & sabzi, and dal-rice combinations.',
    description:
      'Balanced, ready-to-serve compartment meal boxes sealed for warmth and leak-proof transit across offices, plants, schools, and large gatherings.',
    image: '/images/cat-lunch.jpg',
    imageAlt: 'Multi-compartment Indian lunch meal packet with rice, dal, sabzi, and rotis',
    sampleItems: [
      'Complete Meal Boxes (Roti, Sabzi, Dal, Rice, Salad)',
      'Rice-Based Meal Packets',
      'Roti and Sabzi Combinations',
      'Dal and Rice Combinations',
      'Custom Executive Meal Combinations',
    ],
  },
  {
    id: 'snacks',
    name: 'Snack Packets',
    shortDesc: 'Samosa, Kachori, Dhokla, Sandwiches, and evening tea-time combinations.',
    description:
      'Convenient, portion-controlled refreshment packets crafted for conferences, training workshops, site briefings, and afternoon tea breaks.',
    image: '/images/cat-snacks.jpg',
    imageAlt: 'Packed Indian snack box with golden samosas, khaman dhokla, and mint chutney',
    sampleItems: [
      'Punjabi / Mini Samosa with Chutney',
      'Dal / Masala Kachori',
      'Khaman Dhokla',
      'Fresh Vegetable / Grilled Sandwiches',
      'Tea-Time Snack Combinations',
    ],
  },
  {
    id: 'custom',
    name: 'Custom Food Packets',
    shortDesc: 'Customised menus, portion sizes, and organisation-specific event packaging.',
    description:
      'Tailored bulk food packets built around your dietary guidelines, portion specifications, packaging format, and scheduled delivery windows.',
    image: '/images/cat-custom.jpg',
    imageAlt: 'Neatly stacked custom meal boxes and tamper-evident sealed meal trays',
    sampleItems: [
      'Customised Multi-Course Menus',
      'Custom Portion Sizes & Tray Formats',
      'Special Event & Festive Packaging',
      'Organisation-Specific Dietary Requirements',
    ],
  },
];

export const REAL_DISH_GALLERY = [
  {
    title: 'Fresh Masala Poha',
    category: 'Breakfast Packets',
    image: '/images/real/poha-cooked.jpg',
    alt: 'Real photograph of freshly prepared yellow Indian poha served with green chutney',
    credit: 'Photo: Gannu03 (Wikimedia Commons, CC BY-SA 4.0)',
  },
  {
    title: 'Steamed Idli & Chutneys',
    category: 'Breakfast Packets',
    image: '/images/real/idli-clean.jpg',
    alt: 'Real photograph of steamed South Indian idlis with sambar and fresh chutneys',
    credit: 'Photo: Ranjithsiji (Wikimedia Commons, CC BY-SA 4.0)',
  },
  {
    title: 'Vegetarian Meal Thali',
    category: 'Lunch Packets',
    image: '/images/real/veg-thali.jpg',
    alt: 'Real photograph of an Indian vegetarian thali meal with rice, chapati, dal, and curries',
    credit: 'Photo: Vis M (Wikimedia Commons, CC BY-SA 4.0)',
  },
  {
    title: 'Crisp Golden Samosa',
    category: 'Snack Packets',
    image: '/images/real/samosa-clean.jpg',
    alt: 'Real photograph of a crisp golden Indian samosa snack',
    credit: 'Photo: Gaurav Dhwaj Khadka (Wikimedia Commons, CC BY-SA 4.0)',
  },
  {
    title: 'Khaman Dhokla',
    category: 'Breakfast & Snacks',
    image: '/images/real/dhokla-clean.jpg',
    alt: 'Real photograph of fresh Gujarati khaman dhokla tempered with mustard seeds and coriander',
    credit: 'Photo: Priya B Anand (Wikimedia Commons, CC BY-SA 4.0)',
  },
];

export const PACKAGING_GALLERY = [
  {
    title: 'Batch-Ready Compartment Meal Trays',
    caption: 'Consistent portioning across bulk corporate and event orders',
    image: '/images/gallery-bulk-trays.jpg',
    alt: 'Rows of freshly packed multi-compartment Indian meal trays on stainless steel table',
  },
  {
    title: 'Hygienic Kitchen Preparation',
    caption: 'Gloved, clean-room portioning and batch quality checks',
    image: '/images/gallery-kitchen-prep.jpg',
    alt: 'Kitchen staff in chef coats and food-safe gloves packing warm meals into trays',
  },
  {
    title: 'Sealed Dispatch & Carry Packaging',
    caption: 'Tamper-evident sealed meal boxes and sturdy bulk carry bags',
    image: '/images/gallery-kraft-boxes.jpg',
    alt: 'Neatly arranged kraft carry bags and sealed food containers ready for delivery',
  },
];

export const INDUSTRIES = [
  {
    id: 'corporate',
    name: 'Corporate Offices',
    description: 'Daily employee breakfasts, working lunches, boardroom packs, and team events.',
    recommended: 'Breakfast, Lunch & Snack Packets',
  },
  {
    id: 'factories',
    name: 'Factories & Industrial Units',
    description: 'Consistent, wholesome shift-wise meal packets for plant staff and workforces.',
    recommended: 'Bulk Lunch & Breakfast Packets',
  },
  {
    id: 'schools',
    name: 'Schools & Colleges',
    description: 'Safe, hygienic meal boxes for campus events, seminars, sports days, and trips.',
    recommended: 'Snack & Custom Meal Packets',
  },
  {
    id: 'hospitals',
    name: 'Hospitals & Healthcare',
    description: 'Clean, light, and custom-portioned meal packets for staff, conferences, and visitors.',
    recommended: 'Custom & Breakfast Packets',
  },
  {
    id: 'events',
    name: 'Events & Weddings',
    description: 'Neatly packed guest welcome boxes, travel kits, and hospitality meal packets.',
    recommended: 'Custom & Snack Packets',
  },
  {
    id: 'construction',
    name: 'Construction & Project Sites',
    description: 'Filling, energy-rich food packets delivered reliably to active project locations.',
    recommended: 'Bulk Lunch & Breakfast Packets',
  },
  {
    id: 'hotels',
    name: 'Hotels & Guest Houses',
    description: 'Dependable external bulk meal-packet support during peak occupancy or group stays.',
    recommended: 'Breakfast & Custom Packets',
  },
  {
    id: 'travel',
    name: 'Travel & Tour Groups',
    description: 'Convenient, leak-proof transit meal boxes packed for group departures and tours.',
    recommended: 'Breakfast, Snack & Lunch Packets',
  },
];

export const TRUST_PILLARS = [
  {
    title: 'Fresh & Quality Food',
    desc: 'Prepared fresh for each scheduled batch using carefully sourced ingredients.',
  },
  {
    title: 'Hygienic Preparation',
    desc: 'Clean kitchen workflows, gloved handling, and food-grade sealed packaging.',
  },
  {
    title: 'On-Time Delivery',
    desc: 'Coordinated dispatch planned around your shift timings, schedules, and events.',
  },
  {
    title: 'Scalable Volumes',
    desc: 'Structured to handle small office gatherings as smoothly as large bulk orders.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Share Requirements',
    description: 'Share your food packet category, expected quantity, date, and delivery location.',
  },
  {
    step: '02',
    title: 'Get a Custom Quote',
    description: 'Our team reviews your menu and volume requirements and prepares transparent pricing.',
  },
  {
    step: '03',
    title: 'Confirm Your Order',
    description: 'Finalise the menu combinations, portion counts, packaging style, and schedule.',
  },
  {
    step: '04',
    title: 'Fresh Preparation & Delivery',
    description: 'Meals are prepared fresh, hygienically sealed, and delivered as agreed.',
  },
];

export const QUANTITY_SHORTCUTS = ['50', '100', '250', '500', '1000+'];
