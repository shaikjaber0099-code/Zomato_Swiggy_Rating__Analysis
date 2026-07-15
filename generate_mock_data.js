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
  while(u === 0) u = random(); // Converting [0,1) to (0,1)
  while(v === 0) v = random();
  let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return num * stdDev + mean;
}

// Bangalore Localities
const LOCALITIES = [
  "Koramangala", "Indiranagar", "HSR Layout", "Jayanagar", "JP Nagar", 
  "Whitefield", "Marathahalli", "BTM Layout", "Bannerghatta Road", 
  "Bellandur", "Rajajinagar", "Malleshwaram", "MG Road", "Electronic City", "Kalyan Nagar"
];

// Cuisines
const CUISINES = [
  "South Indian", "North Indian", "Biryani", "Cafe", "Chinese", 
  "Fast Food", "Desserts", "Street Food", "Continental", "Italian", 
  "Mughlai", "Beverages", "American", "Asian", "Bakery", 
  "Ice Cream", "Pizza", "Healthy Food", "Burger", "Seafood"
];

// Cuisine specific dish liked list (for realistic data)
const CUISINE_WORDS = {
  "South Indian": {
    positive: ["filter coffee", "ghee podi idli", "crispy dosa", "vada", "sambar", "kesari bath"],
    negative: ["soggy idli", "watery sambar", "cold chutney", "oily vada", "slow service"]
  },
  "North Indian": {
    positive: ["butter chicken", "garlic naan", "paneer tikka", "dal makhani", "lassi", "tandoori"],
    negative: ["too oily", "bland paneer", "burnt naan", "watery dal", "spicy curry"]
  },
  "Biryani": {
    positive: ["hyderabadi biryani", "basmati rice", "spicy salan", "raita", "tender mutton", "chicken kabab"],
    negative: ["dry rice", "no pieces", "over-spicy", "stale raita", "greasy biryani"]
  },
  "Cafe": {
    positive: ["hot chocolate", "croissant", "cold brew", "pasta", "sandwich", "cosy vibe"],
    negative: ["slow service", "expensive coffee", "dry pastry", "loud music", "cramped seating"]
  },
  "Chinese": {
    positive: ["momos", "hakka noodles", "manchurian", "spring rolls", "chilli chicken", "fried rice"],
    negative: ["too salty", "soggy momos", "msg taste", "greasy noodles", "watery soup"]
  },
  "Fast Food": {
    positive: ["crispy fries", "cheesy burger", "quick bite", "peri peri chicken", "wraps"],
    negative: ["cold fries", "stale bun", "slow delivery", "chewy chicken", "messy packaging"]
  },
  "Desserts": {
    positive: ["waffles", "chocolate fudge", "cheesecake", "brownie", "tiramisu"],
    negative: ["too sweet", "stale cake", "small portion", "melted icecream", "overpriced"]
  },
  "Street Food": {
    positive: ["pani puri", "sev puri", "samosa chat", "pav bhaji", "kachori", "spicy water"],
    negative: ["unhygienic", "stale puri", "watery curd", "crowded lane", "not spicy enough"]
  },
  "Continental": {
    positive: ["steaks", "grilled chicken", "mashed potato", "english breakfast", "garlic bread"],
    negative: ["undercooked", "bland sauce", "cold mash", "tough meat", "slow kitchen"]
  },
  "Italian": {
    positive: ["woodfired pizza", "alfredo pasta", "lasagna", "bruschetta", "tiramisu"],
    negative: ["soggy crust", "dry pasta", "less cheese", "sour tomato sauce", "overcooked pasta"]
  }
};

const DEFAULT_POS = ["friendly staff", "quick service", "clean tables", "reasonable pricing", "good portion", "great ambience", "delicious food", "tasty options"];
const DEFAULT_NEG = ["long wait", "rude staff", "parking issue", "high price", "small portion", "dirty washroom", "noisy place", "unattentive waiters"];

const RESTAURANT_TEMPLATES = [
  {name: "The Rameshwaram Cafe", locality: "Indiranagar", cuisines: ["South Indian", "Street Food"]},
  {name: "Toit", locality: "Indiranagar", cuisines: ["Continental", "Italian", "Beverages"]},
  {name: "Truffles", locality: "Koramangala", cuisines: ["Burger", "Cafe", "Desserts"]},
  {name: "Corner House Ice Cream", locality: "Jayanagar", cuisines: ["Ice Cream", "Desserts"]},
  {name: "Empire Restaurant", locality: "BTM Layout", cuisines: ["Biryani", "North Indian", "Mughlai"]},
  {name: "CTR Shri Sagar", locality: "Malleshwaram", cuisines: ["South Indian"]},
  {name: "MTR (Mavalli Tiffin Room)", locality: "Jayanagar", cuisines: ["South Indian"]},
  {name: "Glen's Bakehouse", locality: "Indiranagar", cuisines: ["Bakery", "Desserts", "Cafe"]},
  {name: "Leon's Burgers & Salad", locality: "HSR Layout", cuisines: ["Burger", "Fast Food"]},
  {name: "Nagarjuna", locality: "Indiranagar", cuisines: ["Biryani", "Seafood"]},
  {name: "Meghana Foods", locality: "Koramangala", cuisines: ["Biryani"]},
  {name: "Chili's Grill & Bar", locality: "Whitefield", cuisines: ["American", "Italian"]},
  {name: "Windmills Craftworks", locality: "Whitefield", cuisines: ["Continental", "Beverages", "American"]},
  {name: "Arbor Brewing Company", locality: "MG Road", cuisines: ["Continental", "Italian", "Beverages"]},
  {name: "Third Wave Coffee", locality: "Koramangala", cuisines: ["Cafe", "Beverages", "Bakery"]},
  {name: "Social", locality: "Koramangala", cuisines: ["Cafe", "Continental", "Beverages"]},
  {name: "Sly Granny", locality: "Indiranagar", cuisines: ["Continental", "Italian"]},
  {name: "Smoke House Deli", locality: "Indiranagar", cuisines: ["Continental", "Italian", "Healthy Food"]}
];

function generateRestaurantName(cuisines) {
  const prefix = ["The", "Royal", "Golden", "Spice", "Green", "Urban", "Delhi", "Udupi", "Street", "Hot", "Sweet", "Grand", "Namma", "Bangalore"];
  const suffix = ["Kitchen", "Bistro", "Cafe", "Diner", "House", "Palace", "Bakehouse", "Corner", "Tiffin Room", "Dhaba", "Grill", "Flavors", "Garden", "Hub"];
  
  if (cuisines.includes("South Indian") && random() < 0.4) {
    return `${randomChoice(['Udupi', 'Namma', 'Sri', 'Mavalli', 'Vidyarthi'])} ${randomChoice(['Tiffin Room', 'Krishna Bhavan', 'Sagar', 'Vihar'])}`;
  }
  if (cuisines.includes("Biryani") && random() < 0.4) {
    return `${randomChoice(['Empire', 'Meghana', 'Ambur', 'Hyderabadi', 'Paradise'])} ${randomChoice(['Biryani', 'Darbar', 'Palace', 'Flavors'])}`;
  }
  if (cuisines.includes("Cafe") && random() < 0.4) {
    return `${randomChoice(['Third Wave', 'Blue Tokai', 'The Roastery', 'Espresso'])} ${randomChoice(['Cafe', 'House', 'Brew', 'Lab'])}`;
  }
      
  return `${randomChoice(prefix)} ${randomChoice(suffix)}`;
}

function run() {
  const restaurants = [];
  const usedNames = new Set();
  
  // 1. Add Template Restaurants
  for (const temp of RESTAURANT_TEMPLATES) {
    const loc = LOCALITIES.includes(temp.locality) ? temp.locality : randomChoice(LOCALITIES);
    const rating = Math.round(randomRange(4.2, 4.8) * 10) / 10;
    const votes = randomInt(1500, 7500);
    const cost_for_two = randomChoice([250, 350, 450, 600, 800, 1000, 1200, 1500]);
    const online_order = random() < 0.75;
    const book_table = cost_for_two >= 600 ? random() < 0.4 : false;
    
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
    
    let sentiment = Math.round((0.4 + (rating - 4.0) * 0.5 + randomRange(-0.1, 0.1)) * 100) / 100;
    sentiment = Math.max(-1.0, Math.min(1.0, sentiment));
    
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
      top_negative_words: top_neg
    });
    usedNames.add(temp.name);
  }
  
  // 2. Add Randomized Restaurants
  const targetCount = 520;
  while (restaurants.length < targetCount) {
    const loc = randomChoice(LOCALITIES);
    const numCuisines = randomChoice([1, 1, 2, 3]);
    const c_list = randomSample(CUISINES, numCuisines);
    const name = generateRestaurantName(c_list);
    if (usedNames.has(name)) {
      continue;
    }
    usedNames.add(name);
    
    let rating = Math.round(randomNormal(3.8, 0.45) * 10) / 10;
    rating = Math.max(1.5, Math.min(4.9, rating));
    
    let votes = Math.round(Math.exp(randomNormal(5.5, 1.2)));
    votes = Math.max(10, Math.min(8000, votes));
    
    let cost_for_two;
    if (c_list.some(c => ["Continental", "Italian", "Seafood"].includes(c))) {
      cost_for_two = randomChoice([800, 1000, 1200, 1500, 1800, 2000]);
    } else if (c_list.some(c => ["South Indian", "Street Food", "Fast Food"].includes(c))) {
      cost_for_two = randomChoice([150, 200, 250, 300, 400]);
    } else {
      cost_for_two = randomChoice([350, 450, 500, 600, 700, 800]);
    }
    
    const online_order = random() < 0.75;
    const book_table = cost_for_two >= 700 ? random() < 0.3 : false;
    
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
      top_negative_words: top_neg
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
    { factor: "Delivery Speed Mentions", correlation: -0.62 },
    { factor: "Portion Size Satisfaction", correlation: 0.54 },
    { factor: "Cost (Value for Money)", correlation: 0.46 },
    { factor: "Book Table Availability", correlation: 0.38 },
    { factor: "Online Ordering Enabled", correlation: 0.29 },
    { factor: "Ambiance Mentions", correlation: 0.58 },
    { factor: "Packaging Quality", correlation: 0.32 }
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
