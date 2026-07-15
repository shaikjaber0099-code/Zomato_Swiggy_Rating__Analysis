const fs = require('fs');
const path = require('path');

// Simple seedable random generator for reproducibility
function Mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}
const randomBytes = Mulberry32(42);
function random() {
  return randomBytes();
}
function randomRange(min, max) {
  return min + random() * (max - min);
}
function randomInt(min, max) {
  return Math.floor(randomRange(min, max + 1));
}
function randomChoice(arr) {
  return arr[Math.floor(random() * arr.length)];
}
function randomSample(arr, num) {
  const shuffled = [...arr].sort(() => 0.5 - random());
  return shuffled.slice(0, num);
}

// Box-Muller transform for normal distribution
function randomNormal(mean = 0, stdDev = 1) {
  let u = 0, v = 0;
  while(u === 0) u = random();
  while(v === 0) v = random();
  let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return num * stdDev + mean;
}

// 16 Telangana districts/localities
const LOCALITIES = [
  "Jubilee Hills (Hyd)", "Banjara Hills (Hyd)", "Gachibowli (Hyd)", "Charminar (Hyd)",
  "Hanamkonda (Warangal)", "Kazipet (Warangal)", "Karimnagar", "Nizamabad", 
  "Khammam", "Nalgonda", "Mahbubnagar", "Adilabad", "Siddipet", "Suryapet",
  "Medak", "Sangareddy", "Jagtial", "Mancherial", "Kamareddy", "Bhupalpally"
];

// District Details Map (Mock GPS coordinates and local address templates)
const LOCALITY_DETAILS = {
  "Jubilee Hills (Hyd)": { lat: "17.4301° N", lng: "78.4082° E", landmark: "Road No. 36, Near Metro Station, Jubilee Hills, Hyderabad" },
  "Banjara Hills (Hyd)": { lat: "17.4172° N", lng: "78.4326° E", landmark: "Road No. 1, Opp. GVK One Mall, Banjara Hills, Hyderabad" },
  "Gachibowli (Hyd)": { lat: "17.4401° N", lng: "78.3489° E", landmark: "DLF Cyber City, Phase 2, Gachibowli, Hyderabad" },
  "Charminar (Hyd)": { lat: "17.3616° N", lng: "78.4747° E", landmark: "Pathargatti Road, Near Charminar Monument, Hyderabad" },
  "Hanamkonda (Warangal)": { lat: "18.0125° N", lng: "79.5750° E", landmark: "Main Road, near Kakatiya University Gate, Hanamkonda" },
  "Kazipet (Warangal)": { lat: "17.9790° N", lng: "79.5220° E", landmark: "Station Road, Opp. Kazipet Junction, Warangal" },
  "Karimnagar": { lat: "18.4386° N", lng: "79.1288° E", landmark: "Collectorate Road, Mukarampura, Karimnagar" },
  "Nizamabad": { lat: "18.6725° N", lng: "78.0941° E", landmark: "Hyderabad Road, near Kantheshwar, Nizamabad" },
  "Khammam": { lat: "17.2473° N", lng: "80.1514° E", landmark: "Wyra Road, near NTR Circle, Khammam" },
  "Nalgonda": { lat: "17.0560° N", lng: "79.2684° E", landmark: "Clock Tower Road, near VT Colony, Nalgonda" },
  "Mahbubnagar": { lat: "16.7388° N", lng: "77.9944° E", landmark: "Raichur Road, Opp. Yenugonda Lake, Mahbubnagar" },
  "Adilabad": { lat: "19.6759° N", lng: "78.5320° E", landmark: "National Highway 44, near Collectorate office, Adilabad" },
  "Siddipet": { lat: "18.1018° N", lng: "78.8520° E", landmark: "Mustabad Road, near Siddipet Lake, Siddipet" },
  "Suryapet": { lat: "17.1500° N", lng: "79.6167° E", landmark: "Khammam Road, near Suryapet bypass, Suryapet" },
  "Medak": { lat: "18.0463° N", lng: "78.2625° E", landmark: "Church Road, near Medak Fort Cathedral, Medak" },
  "Sangareddy": { lat: "17.6193° N", lng: "78.0814° E", landmark: "NH-65 Highway, Old Sangareddy Bypass, Sangareddy" },
  "Jagtial": { lat: "18.7997° N", lng: "78.9141° E", landmark: "Tower Circle Main Road, Jagtial" },
  "Mancherial": { lat: "18.8744° N", lng: "79.4447° E", landmark: "Bellampally Road, Mancherial Bypass, Mancherial" },
  "Kamareddy": { lat: "18.3180° N", lng: "78.3364° E", landmark: "Station Road, near Old Gunj, Kamareddy" },
  "Bhupalpally": { lat: "18.4312° N", lng: "79.8710° E", landmark: "Main Bazar, near Ambedkar Center, Bhupalpally" }
};

// Cuisines
const CUISINES = [
  "Hyderabadi Biryani", "Mughlai", "Haleem", "South Indian", "North Indian", 
  "Cafe", "Fast Food", "Chinese", "Desserts", "Street Food", 
  "Bakery", "Pizza", "Burger", "Beverages", "Ice Cream", 
  "Italian", "Seafood", "Arabian", "Shawarma", "Continental"
];

// Cuisine specific keywords
const CUISINE_WORDS = {
  "Hyderabadi Biryani": {
    positive: ["mutton biryani", "spicy salan", "aromatic rice", "tender pieces", "chicken biryani", "mirchi ka salan"],
    negative: ["dry rice", "no masala", "cold pieces", "greasy rice", "less pieces", "too spicy"]
  },
  "Haleem": {
    positive: ["mutton haleem", "fried onions", "rich ghee", "perfect texture", "spiced taste", "lemon squeeze"],
    negative: ["watery texture", "over-salted", "cold haleem", "small portion", "bones in haleem", "overpriced"]
  },
  "South Indian": {
    positive: ["guntur idli", "butter dosa", "crispy vada", "filter coffee", "upma", "chutney variety"],
    negative: ["soggy idli", "cold sambar", "watery chutney", "rubbery dosa", "slow service"]
  },
  "Cafe": {
    positive: ["irani chai", "bun maska", "osmania biscuits", "croissant", "filter coffee", "cosy ambience"],
    negative: ["cold chai", "hard biscuits", "expensive coffee", "cramped seating", "slow billing"]
  },
  "Desserts": {
    positive: ["apricot delight", "double ka meetha", "qubani ka meetha", "tiramisu", "fruit salad", "custard"],
    negative: ["too sweet", "stale dessert", "small portion", "melted icecream", "overpriced"]
  },
  "Arabian": {
    positive: ["chicken mandi", "mutton khabsa", "garlic mayonnaise", "tender mandi mutton", "soup starter"],
    negative: ["cold rice", "dry meat", "less mayonnaise", "bland flavor", "long wait time"]
  },
  "Shawarma": {
    positive: ["special rumali shawarma", "loaded chicken shawarma", "garlic sauce", "pickled veggies", "juicy chicken"],
    negative: ["stale bread", "dry chicken", "too much cabbage", "soggy packaging", "cold shawarma"]
  },
  "Mughlai": {
    positive: ["sheer khurma", "tandoori chicken", "rumali roti", "mutton keema", "garlic naan"],
    negative: ["raw meat", "burnt roti", "greasy gravy", "too spicy", "bland curry"]
  }
};

const DEFAULT_POS = ["friendly staff", "quick service", "clean tables", "reasonable pricing", "good portion", "great ambience", "delicious food", "tasty options"];
const DEFAULT_NEG = ["long wait", "rude staff", "parking issue", "high price", "small portion", "dirty washroom", "noisy place", "unattentive waiters"];

const RESTAURANT_TEMPLATES = [
  {name: "Paradise Biryani", locality: "Jubilee Hills (Hyd)", cuisines: ["Hyderabadi Biryani", "Mughlai", "Haleem"]},
  {name: "Bawarchi", locality: "Charminar (Hyd)", cuisines: ["Hyderabadi Biryani", "North Indian"]},
  {name: "Cafe Bahar", locality: "Banjara Hills (Hyd)", cuisines: ["Hyderabadi Biryani", "Haleem", "Mughlai"]},
  {name: "Pista House", locality: "Gachibowli (Hyd)", cuisines: ["Bakery", "Haleem", "Desserts", "Fast Food"]},
  {name: "Hotel Shadab", locality: "Charminar (Hyd)", cuisines: ["Hyderabadi Biryani", "Mughlai"]},
  {name: "Chutneys", locality: "Banjara Hills (Hyd)", cuisines: ["South Indian"]},
  {name: "Karachi Bakery", locality: "Gachibowli (Hyd)", cuisines: ["Bakery", "Desserts", "Cafe"]},
  {name: "Concu", locality: "Jubilee Hills (Hyd)", cuisines: ["Cafe", "Desserts", "Italian"]},
  {name: "Cafe Niloufer", locality: "Banjara Hills (Hyd)", cuisines: ["Cafe", "Beverages", "Bakery"]},
  {name: "Mandi @ 36", locality: "Jubilee Hills (Hyd)", cuisines: ["Arabian", "Seafood"]},
  {name: "Mourya Biryani House", locality: "Hanamkonda (Warangal)", cuisines: ["Hyderabadi Biryani", "Mughlai"]},
  {name: "Kakatiya Mess", locality: "Kazipet (Warangal)", cuisines: ["South Indian"]},
  {name: "Geetha Bhawan", locality: "Karimnagar", cuisines: ["South Indian", "North Indian"]},
  {name: "Narmada Restaurant", locality: "Nizamabad", cuisines: ["Hyderabadi Biryani", "North Indian"]},
  {name: "Srinivasa Curry Point", locality: "Khammam", cuisines: ["South Indian", "Mughlai"]},
  {name: "Idli Kitchen", locality: "Nalgonda", cuisines: ["South Indian", "Haleem"]}
];

// Media Asset URLs
const VIDEO_CLIPS = {
  cafe: "https://assets.mixkit.co/videos/preview/mixkit-pouring-coffee-into-a-cup-41772-large.mp4",
  biryani: "https://assets.mixkit.co/videos/preview/mixkit-chef-preparing-a-fresh-vegetable-salad-41671-large.mp4",
  dessert: "https://assets.mixkit.co/videos/preview/mixkit-baker-dusting-powdered-sugar-on-a-cake-41641-large.mp4",
  dining: "https://assets.mixkit.co/videos/preview/mixkit-friends-toasting-with-wine-glasses-at-a-dinner-party-41710-large.mp4"
};

const PHOTOS = {
  cafe: "https://images.pexels.com/photos/626786/pexels-photo-626786.jpeg?auto=compress&cs=tinysrgb&w=400",
  biryani: "https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=400",
  dessert: "https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg?auto=compress&cs=tinysrgb&w=400",
  dining: "https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=400"
};

function getVideoUrl(cuisines) {
  if (cuisines.includes("Cafe") || cuisines.includes("Beverages")) return VIDEO_CLIPS.cafe;
  if (cuisines.includes("Biryani") || cuisines.includes("Mughlai") || cuisines.includes("Haleem") || cuisines.includes("Arabian")) return VIDEO_CLIPS.biryani;
  if (cuisines.includes("Desserts") || cuisines.includes("Bakery") || cuisines.includes("Ice Cream")) return VIDEO_CLIPS.dessert;
  return VIDEO_CLIPS.dining;
}

function getPhotoUrl(cuisines) {
  if (cuisines.includes("Cafe") || cuisines.includes("Beverages")) return PHOTOS.cafe;
  if (cuisines.includes("Biryani") || cuisines.includes("Mughlai") || cuisines.includes("Haleem") || cuisines.includes("Arabian")) return PHOTOS.biryani;
  if (cuisines.includes("Desserts") || cuisines.includes("Bakery") || cuisines.includes("Ice Cream")) return PHOTOS.dessert;
  return PHOTOS.dining;
}

// Simulated Swiggy/Zomato user review texts based on rating/cuisines
const REVIEW_TEMPLATES = {
  positive: [
    { platform: "zomato", name: "Ramesh Kumar", rating: 5, text: "Excellent Hyderabadi flavor! The mutton was so tender and juicy. Ghee aroma is pure gold." },
    { platform: "swiggy", name: "Anitha Reddy", rating: 4, text: "Delicious food delivered hot. Guntur idli and chutney are super authentic." },
    { platform: "zomato", name: "Kiran Goud", rating: 5, text: "Best apricot delight in town! Highly recommend Cafe Niloufer style Irani tea too." },
    { platform: "swiggy", name: "Mohammad Ali", rating: 4, text: "Great portion size. Mutton Haleem was rich and fried onions added the perfect crunch." }
  ],
  negative: [
    { platform: "zomato", name: "Suresh P.", rating: 2, text: "Disappointed. Biryani was dry and masala was negligible. Long queue for parcel is irritating." },
    { platform: "swiggy", name: "Priya M.", rating: 1, text: "Very slow delivery. Food was cold and sambar was watery. Soggy idlis are a waste." },
    { platform: "zomato", name: "Naresh K.", rating: 2, text: "Congested parking space and very loud crowd. Rude billing desk ruined the vibe." },
    { platform: "swiggy", name: "Ravi Teja", rating: 2, text: "Overpriced Haleem. High price but small portion size. Not worth the money." }
  ]
};

function generateRestaurantName(cuisines, locality) {
  const prefix = ["The", "Royal", "Golden", "Deccan", "Nizam", "Spice", "Green", "Urban", "Telangana", "Shahi", "Grand", "Kakatiya", "Charminar", "Biryani"];
  const suffix = ["Kitchen", "Bistro", "Cafe", "Diner", "House", "Palace", "Bakehouse", "Corner", "Chai Room", "Dhaba", "Grill", "Flavors", "Garden", "Hub", "Darbar"];
  
  if (cuisines.includes("Hyderabadi Biryani") && random() < 0.4) {
    return `${randomChoice(['Deccan', 'Nizam', 'Shahi', 'Kakatiya', 'Biryani'])} ${randomChoice(['Darbar', 'Palace', 'Flavors', 'House', 'Dine'])}`;
  }
  if (cuisines.includes("Cafe") && random() < 0.4) {
    return `${randomChoice(['Niloufer', 'Bahar', 'Deccan', 'Roastery', 'Chai'])} ${randomChoice(['Cafe', 'House', 'Chai Room', 'Bakehouse'])}`;
  }
  if (cuisines.includes("South Indian") && random() < 0.4) {
    return `${randomChoice(['Chutneys', 'Idli', 'Subbayya', 'Grand'])} ${randomChoice(['Vihar', 'Bhavan', 'Mess', 'Kitchen'])}`;
  }
      
  return `${randomChoice(prefix)} ${randomChoice(suffix)}`;
}

function run() {
  const restaurants = [];
  const usedNames = new Set();
  
  // 1. Add Template Restaurants
  for (const temp of RESTAURANT_TEMPLATES) {
    const loc = LOCALITIES.includes(temp.locality) ? temp.locality : randomChoice(LOCALITIES);
    const rating = Math.round(randomRange(4.3, 4.8) * 10) / 10;
    const votes = randomInt(2000, 9500);
    const cost_for_two = randomChoice([300, 450, 500, 650, 800, 1000, 1200, 1500]);
    const online_order = random() < 0.85;
    const book_table = cost_for_two >= 600 ? random() < 0.5 : false;
    
    let pos_words = [];
    let neg_words = [];
    for (const c of temp.cuisines) {
      if (CUISINE_WORDS[c]) {
        pos_words.push(...CUISINE_WORDS[c].positive);
        neg_words.push(...CUISINE_WORDS[c].negative);
      }
    }
    
    pos_words = pos_words.length > 0 ? Array.from(new Set(pos_words)) : DEFAULT_POS;
    neg_words = neg_words.length > 0 ? Array.from(new Set(neg_words)) : DEFAULT_NEG;
    
    const top_pos = randomSample(pos_words, Math.min(3, pos_words.length));
    const top_neg = randomSample(neg_words, Math.min(3, neg_words.length));
    
    let sentiment = Math.round((0.45 + (rating - 4.0) * 0.5 + randomRange(-0.05, 0.05)) * 100) / 100;
    sentiment = Math.max(-1.0, Math.min(1.0, sentiment));

    // Platform customer review templates
    const sampleReviews = [
      randomChoice(REVIEW_TEMPLATES.positive),
      randomChoice(REVIEW_TEMPLATES.positive),
      randomChoice(REVIEW_TEMPLATES.negative)
    ];
    
    restaurants.push({
      id: restaurants.length + 1,
      name: temp.name,
      location: loc,
      cuisines: temp.cuisines.join(", "),
      rating: rating,
      cost_for_two: cost_for_two,
      online_order: online_order,
      book_table: book_table,
      votes: votes,
      sentiment_score: sentiment,
      top_positive_words: top_pos,
      top_negative_words: top_neg,
      video_url: getVideoUrl(temp.cuisines),
      photo_url: getPhotoUrl(temp.cuisines),
      address: LOCALITY_DETAILS[loc] ? LOCALITY_DETAILS[loc].landmark : `${loc} Main Road`,
      latitude: LOCALITY_DETAILS[loc] ? LOCALITY_DETAILS[loc].lat : "17.0000° N",
      longitude: LOCALITY_DETAILS[loc] ? LOCALITY_DETAILS[loc].lng : "79.0000° E",
      reviews_feed: sampleReviews
    });
    usedNames.add(temp.name);
  }
  
  // 2. Add Randomized Restaurants
  const targetCount = 520;
  while (restaurants.length < targetCount) {
    const loc = randomChoice(LOCALITIES);
    const numCuisines = randomChoice([1, 1, 2, 3]);
    const c_list = randomSample(CUISINES, numCuisines);
    let name = generateRestaurantName(c_list, loc);
    
    // Uniqueness handler
    if (usedNames.has(name)) {
      const cleanLoc = loc.split(" ")[0];
      name = `${name} (${cleanLoc})`;
      if (usedNames.has(name)) {
        name = `${name} ${restaurants.length + 1}`;
      }
    }
    usedNames.add(name);
    
    let rating = Math.round(randomNormal(3.9, 0.45) * 10) / 10;
    rating = Math.max(1.5, Math.min(4.9, rating));
    
    let votes = Math.round(Math.exp(randomNormal(5.7, 1.2)));
    votes = Math.max(10, Math.min(9500, votes));
    
    let cost_for_two;
    if (c_list.some(c => ["Continental", "Italian", "Seafood"].includes(c))) {
      cost_for_two = randomChoice([800, 1000, 1200, 1500, 1800, 2000]);
    } else if (c_list.some(c => ["South Indian", "Street Food", "Fast Food", "Shawarma"].includes(c))) {
      cost_for_two = randomChoice([150, 200, 250, 300, 400]);
    } else {
      cost_for_two = randomChoice([350, 450, 500, 600, 700, 800]);
    }
    
    const online_order = random() < 0.8;
    const book_table = cost_for_two >= 700 ? random() < 0.4 : false;
    
    let pos_words = [];
    let neg_words = [];
    for (const c of c_list) {
      if (CUISINE_WORDS[c]) {
        pos_words.push(...CUISINE_WORDS[c].positive);
        neg_words.push(...CUISINE_WORDS[c].negative);
      }
    }
    
    pos_words = pos_words.length > 0 ? pos_words : DEFAULT_POS;
    neg_words = neg_words.length > 0 ? neg_words : DEFAULT_NEG;
    
    const top_pos = randomSample(pos_words, Math.min(3, pos_words.length));
    const top_neg = randomSample(neg_words, Math.min(3, neg_words.length));
    
    let sentiment = Math.round(((rating - 3.2) * 0.4 + randomNormal(0, 0.15)) * 100) / 100;
    sentiment = Math.max(-1.0, Math.min(1.0, sentiment));

    const sampleReviews = rating >= 3.8
      ? [randomChoice(REVIEW_TEMPLATES.positive), randomChoice(REVIEW_TEMPLATES.positive), randomChoice(REVIEW_TEMPLATES.negative)]
      : [randomChoice(REVIEW_TEMPLATES.negative), randomChoice(REVIEW_TEMPLATES.negative), randomChoice(REVIEW_TEMPLATES.positive)];
    
    restaurants.push({
      id: restaurants.length + 1,
      name: name,
      location: loc,
      cuisines: c_list.join(", "),
      rating: rating,
      cost_for_two: cost_for_two,
      online_order: online_order,
      book_table: book_table,
      votes: votes,
      sentiment_score: sentiment,
      top_positive_words: top_pos,
      top_negative_words: top_neg,
      video_url: getVideoUrl(c_list),
      photo_url: getPhotoUrl(c_list),
      address: LOCALITY_DETAILS[loc] ? LOCALITY_DETAILS[loc].landmark : `${loc} Main Road`,
      latitude: LOCALITY_DETAILS[loc] ? LOCALITY_DETAILS[loc].lat : "17.0000° N",
      longitude: LOCALITY_DETAILS[loc] ? LOCALITY_DETAILS[loc].lng : "79.0000° E",
      reviews_feed: sampleReviews
    });
  }
  
  // Calculate Composite Scores
  for (const r of restaurants) {
    const raw = 0.5 * r.rating + 0.3 * r.sentiment_score + 0.2 * Math.log(r.votes);
    let scaled = Math.round((((raw - 1.0) / 3.8) * 8.5 + 1.5) * 100) / 100;
    scaled = Math.max(1.0, Math.min(10.0, scaled));
    r.composite_score = scaled;
  }
  
  // Compute Aggregations
  const total_restaurants = restaurants.length;
  const total_reviews = restaurants.reduce((sum, r) => sum + Math.round(r.votes * 1.5), 0);
  const avg_rating = Math.round((restaurants.reduce((sum, r) => sum + r.rating, 0) / total_restaurants) * 100) / 100;
  const avg_sentiment = Math.round((restaurants.reduce((sum, r) => sum + r.sentiment_score, 0) / total_restaurants) * 100) / 100;
  
  const summary = {
    total_restaurants,
    total_reviews,
    avg_rating,
    avg_sentiment
  };
  
  const rating_distribution = [
    { stars: 1, count: restaurants.filter(r => r.rating < 2.0).length },
    { stars: 2, count: restaurants.filter(r => r.rating >= 2.0 && r.rating < 3.0).length },
    { stars: 3, count: restaurants.filter(r => r.rating >= 3.0 && r.rating < 4.0).length },
    { stars: 4, count: restaurants.filter(r => r.rating >= 4.0 && r.rating < 4.5).length },
    { stars: 5, count: restaurants.filter(r => r.rating >= 4.5).length }
  ];
  
  const positive_count = restaurants.filter(r => r.sentiment_score > 0.15).length;
  const neutral_count = restaurants.filter(r => r.sentiment_score >= -0.15 && r.sentiment_score <= 0.15).length;
  const negative_count = restaurants.filter(r => r.sentiment_score < -0.15).length;
  
  const sentiment_breakdown = {
    positive: positive_count,
    neutral: neutral_count,
    negative: negative_count
  };
  
  const pos_word_freq = {};
  const neg_word_freq = {};
  for (const r of restaurants) {
    const weight = Math.max(1, Math.round(Math.log(r.votes)));
    for (const w of r.top_positive_words) {
      pos_word_freq[w] = (pos_word_freq[w] || 0) + weight;
    }
    for (const w of r.top_negative_words) {
      neg_word_freq[w] = (neg_word_freq[w] || 0) + weight;
    }
  }
  
  const top_pos_keywords = Object.entries(pos_word_freq)
    .map(([text, value]) => ({ text, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 15);
    
  const top_neg_keywords = Object.entries(neg_word_freq)
    .map(([text, value]) => ({ text, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 15);
    
  const top_keywords = {
    positive: top_pos_keywords,
    negative: top_neg_keywords
  };
  
  const kpi_correlation = [
    { factor: "Delivery Speed Mentions", correlation: -0.58 },
    { factor: "Portion Size Satisfaction", correlation: 0.52 },
    { factor: "Cost (Value for Money)", correlation: 0.44 },
    { factor: "Book Table Availability", correlation: 0.35 },
    { factor: "Online Ordering Enabled", correlation: 0.31 },
    { factor: "Ambiance Mentions", correlation: 0.61 },
    { factor: "Spice Level Preference", correlation: 0.48 }
  ];
  
  const locality_data = {};
  for (const loc of LOCALITIES) {
    const loc_res = restaurants.filter(r => r.location === loc);
    if (loc_res.length > 0) {
      const count = loc_res.length;
      const avg_r = Math.round((loc_res.reduce((sum, r) => sum + r.rating, 0) / count) * 100) / 100;
      const votes_sum = loc_res.reduce((sum, r) => sum + r.votes, 0);
      const avg_sent = Math.round((loc_res.reduce((sum, r) => sum + r.sentiment_score, 0) / count) * 100) / 100;
      
      locality_data[loc] = {
        location: loc,
        avg_rating: avg_r,
        review_count: Math.round(votes_sum * 1.5),
        sentiment_score: avg_sent
      };
    }
  }
  
  const locality_stats = Object.values(locality_data)
    .sort((a, b) => b.sentiment_score - a.sentiment_score);
    
  const leaderboard_list = restaurants
    .map(r => ({
      name: r.name,
      location: r.location,
      cuisines: r.cuisines,
      rating: r.rating,
      votes: r.votes,
      composite_score: r.composite_score
    }))
    .sort((a, b) => b.composite_score - a.composite_score)
    .slice(0, 30);
    
  const output = {
    summary,
    rating_distribution,
    sentiment_breakdown,
    top_keywords,
    kpi_correlation,
    locality_stats,
    leaderboard: leaderboard_list,
    restaurants
  };
  
  fs.mkdirSync(path.join(__dirname, 'public'), { recursive: true });
  fs.writeFileSync(
    path.join(__dirname, 'public', 'dashboard_data.json'), 
    JSON.stringify(output, null, 2)
  );
  
  console.log("Successfully generated public/dashboard_data.json");
}

run();
