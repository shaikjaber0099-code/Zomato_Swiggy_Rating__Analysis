import json
import math
import random
import os

# Set random seed for reproducibility
random.seed(42)

# Bangalore Localities
LOCALITIES = [
    "Koramangala", "Indiranagar", "HSR Layout", "Jayanagar", "JP Nagar", 
    "Whitefield", "Marathahalli", "BTM Layout", "Bannerghatta Road", 
    "Bellandur", "Rajajinagar", "Malleshwaram", "MG Road", "Electronic City", "Kalyan Nagar"
]

# Cuisines
CUISINES = [
    "South Indian", "North Indian", "Biryani", "Cafe", "Chinese", 
    "Fast Food", "Desserts", "Street Food", "Continental", "Italian", 
    "Mughlai", "Beverages", "American", "Asian", "Bakery", 
    "Ice Cream", "Pizza", "Healthy Food", "Burger", "Seafood"
]

# Cuisine specific dish liked list (for realistic data)
CUISINE_WORDS = {
    "South Indian": {
        "positive": ["filter coffee", "ghee podi idli", "crispy dosa", "vada", "sambar", "kesari bath"],
        "negative": ["soggy idli", "watery sambar", "cold chutney", "oily vada", "slow service"]
    },
    "North Indian": {
        "positive": ["butter chicken", "garlic naan", "paneer tikka", "dal makhani", "lassi", "tandoori"],
        "negative": ["too oily", "bland paneer", "burnt naan", "watery dal", "spicy curry"]
    },
    "Biryani": {
        "positive": ["hyderabadi biryani", "basmati rice", "spicy salan", "raita", "tender mutton", "chicken kabab"],
        "negative": ["dry rice", "no pieces", "over-spicy", "stale raita", "greasy biryani"]
    },
    "Cafe": {
        "positive": ["hot chocolate", "croissant", "cold brew", "pasta", "sandwich", "cosy vibe"],
        "negative": ["slow service", "expensive coffee", "dry pastry", "loud music", "cramped seating"]
    },
    "Chinese": {
        "positive": ["momos", "hakka noodles", "manchurian", "spring rolls", "chilli chicken", "fried rice"],
        "negative": ["too salty", "soggy momos", "msg taste", "greasy noodles", "watery soup"]
    },
    "Fast Food": {
        "positive": ["crispy fries", "cheesy burger", "quick bite", "peri peri chicken", "wraps"],
        "negative": ["cold fries", "stale bun", "slow delivery", "chewy chicken", "messy packaging"]
    },
    "Desserts": {
        "positive": ["waffles", "chocolate fudge", "cheesecake", "brownie", "tiramisu"],
        "negative": ["too sweet", "stale cake", "small portion", "melted icecream", "overpriced"]
    },
    "Street Food": {
        "positive": ["pani puri", "sev puri", "samosa chat", "pav bhaji", "kachori", "spicy water"],
        "negative": ["unhygienic", "stale puri", "watery curd", "crowded lane", "not spicy enough"]
    },
    "Continental": {
        "positive": ["steaks", "grilled chicken", "mashed potato", "english breakfast", "garlic bread"],
        "negative": ["undercooked", "bland sauce", "cold mash", "tough meat", "slow kitchen"]
    },
    "Italian": {
        "positive": ["woodfired pizza", "alfredo pasta", "lasagna", "bruschetta", "tiramisu"],
        "negative": ["soggy crust", "dry pasta", "less cheese", "sour tomato sauce", "overcooked pasta"]
    }
}

# Default words for other cuisines
DEFAULT_POS = ["friendly staff", "quick service", "clean tables", "reasonable pricing", "good portion", "great ambience", "delicious food", "tasty options"]
DEFAULT_NEG = ["long wait", "rude staff", "parking issue", "high price", "small portion", "dirty washroom", "noisy place", "unattentive waiters"]

# Famous Bangalore Restaurant Templates
RESTAURANT_TEMPLATES = [
    {"name": "The Rameshwaram Cafe", "locality": "Indiranagar", "cuisines": ["South Indian", "Street Food"]},
    {"name": "Toit", "locality": "Indiranagar", "cuisines": ["Continental", "Italian", "Beverages"]},
    {"name": "Truffles", "locality": "Koramangala", "cuisines": ["Burger", "Cafe", "Desserts"]},
    {"name": "Corner House Ice Cream", "locality": "Jayanagar", "cuisines": ["Ice Cream", "Desserts"]},
    {"name": "Empire Restaurant", "locality": "BTM Layout", "cuisines": ["Biryani", "North Indian", "Mughlai"]},
    {"name": "CTR Shri Sagar", "locality": "Malleshwaram", "cuisines": ["South Indian"]},
    {"name": "MTR (Mavalli Tiffin Room)", "locality": "Jayanagar", "cuisines": ["South Indian"]},
    {"name": "Glen's Bakehouse", "locality": "Indiranagar", "cuisines": ["Bakery", "Desserts", "Cafe"]},
    {"name": "Leon's Burgers & Salad", "locality": "HSR Layout", "cuisines": ["Burger", "Fast Food"]},
    {"name": "Nagarjuna", "locality": "Indiranagar", "cuisines": ["Biryani", "Seafood"]},
    {"name": "Meghana Foods", "locality": "Koramangala", "cuisines": ["Biryani"]},
    {"name": "Chili's Grill & Bar", "locality": "Whitefield", "cuisines": ["American", "Italian"]},
    {"name": "Windmills Craftworks", "locality": "Whitefield", "cuisines": ["Continental", "Beverages", "American"]},
    {"name": "Arbor Brewing Company", "locality": "MG Road", "cuisines": ["Continental", "Italian", "Beverages"]},
    {"name": "Third Wave Coffee", "locality": "Koramangala", "cuisines": ["Cafe", "Beverages", "Bakery"]},
    {"name": "Social", "locality": "Koramangala", "cuisines": ["Cafe", "Continental", "Beverages"]},
    {"name": "Sly Granny", "locality": "Indiranagar", "cuisines": ["Continental", "Italian"]},
    {"name": "Smoke House Deli", "locality": "Indiranagar", "cuisines": ["Continental", "Italian", "Healthy Food"]}
]

# Helper to generate a random restaurant name
def generate_restaurant_name(cuisines):
    prefix = ["The", "Royal", "Golden", "Spice", "Green", "Urban", "Delhi", "Udupi", "Street", "Hot", "Sweet", "Grand", "Namma", "Bangalore"]
    suffix = ["Kitchen", "Bistro", "Cafe", "Diner", "House", "Palace", "Bakehouse", "Corner", "Tiffin Room", "Dhaba", "Grill", "Flavors", "Garden", "Hub"]
    
    if "South Indian" in cuisines and random.random() < 0.4:
        return f"{random.choice(['Udupi', 'Namma', 'Sri', 'Mavalli', 'Vidyarthi'])} {random.choice(['Tiffin Room', 'Krishna Bhavan', 'Sagar', 'Vihar'])}"
    if "Biryani" in cuisines and random.random() < 0.4:
        return f"{random.choice(['Empire', 'Meghana', 'Ambur', 'Hyderabadi', 'Paradise'])} {random.choice(['Biryani', 'Darbar', 'Palace', 'Flavors'])}"
    if "Cafe" in cuisines and random.random() < 0.4:
        return f"{random.choice(['Third Wave', 'Blue Tokai', 'The Roastery', 'Espresso'])} {random.choice(['Cafe', 'House', 'Brew', 'Lab'])}"
        
    return f"{random.choice(prefix)} {random.choice(suffix)}"

def run():
    restaurants = []
    
    # 1. First add template restaurants to ensure realism
    used_names = set()
    for temp in RESTAURANT_TEMPLATES:
        loc = temp["locality"] if temp["locality"] in LOCALITIES else random.choice(LOCALITIES)
        
        rating = round(random.uniform(4.2, 4.8), 1)
        votes = random.randint(1500, 7500)
        cost_for_two = random.choice([250, 350, 450, 600, 800, 1000, 1200, 1500])
        online_order = random.choice([True, True, False])
        book_table = random.choice([True, False, False]) if cost_for_two >= 600 else False
        
        # Get keywords
        pos_words = []
        neg_words = []
        for c in temp["cuisines"]:
            if c in CUISINE_WORDS:
                pos_words.extend(CUISINE_WORDS[c]["positive"])
                neg_words.extend(CUISINE_WORDS[c]["negative"])
        
        pos_words = list(set(pos_words)) if pos_words else DEFAULT_POS
        neg_words = list(set(neg_words)) if neg_words else DEFAULT_NEG
        
        top_pos = random.sample(pos_words, min(3, len(pos_words)))
        top_neg = random.sample(neg_words, min(3, len(neg_words)))
        
        sentiment = round(0.4 + (rating - 4.0) * 0.5 + random.uniform(-0.1, 0.1), 2)
        sentiment = max(-1.0, min(1.0, sentiment))
        
        restaurants.append({
            "id": len(restaurants) + 1,
            "name": temp["name"],
            "location": loc,
            "cuisines": ", ".join(temp["cuisines"]),
            "rating": rating,
            "cost_for_two": cost_for_two,
            "online_order": online_order,
            "book_table": book_table,
            "votes": votes,
            "sentiment_score": sentiment,
            "top_positive_words": top_pos,
            "top_negative_words": top_neg
        })
        used_names.add(temp["name"])
        
    # 2. Add randomized restaurants up to ~520
    target_count = 520
    while len(restaurants) < target_count:
        loc = random.choice(LOCALITIES)
        
        num_cuisines = random.choice([1, 1, 2, 3])
        c_list = random.sample(CUISINES, num_cuisines)
        name = generate_restaurant_name(c_list)
        if name in used_names:
            continue
            
        used_names.add(name)
        
        rating = round(random.normalvariate(3.8, 0.45), 1)
        rating = max(1.5, min(4.9, rating))
        
        votes = int(math.exp(random.normalvariate(5.5, 1.2)))
        votes = max(10, min(8000, votes))
        
        if any(c in ["Continental", "Italian", "Seafood"] for c in c_list):
            cost_for_two = random.choice([800, 1000, 1200, 1500, 1800, 2000])
        elif any(c in ["South Indian", "Street Food", "Fast Food"] for c in c_list):
            cost_for_two = random.choice([150, 200, 250, 300, 400])
        else:
            cost_for_two = random.choice([350, 450, 500, 600, 700, 800])
            
        online_order = random.choice([True, True, True, False])
        book_table = random.choice([True, False, False, False]) if cost_for_two >= 700 else False
        
        pos_words = []
        neg_words = []
        for c in c_list:
            if c in CUISINE_WORDS:
                pos_words.extend(CUISINE_WORDS[c]["positive"])
                neg_words.extend(CUISINE_WORDS[c]["negative"])
                
        if not pos_words:
            pos_words = DEFAULT_POS
        if not neg_words:
            neg_words = DEFAULT_NEG
            
        top_pos = random.sample(pos_words, min(3, len(pos_words)))
        top_neg = random.sample(neg_words, min(3, len(neg_words)))
        
        sentiment = round((rating - 3.2) * 0.4 + random.normalvariate(0.0, 0.15), 2)
        sentiment = max(-1.0, min(1.0, sentiment))
        
        restaurants.append({
            "id": len(restaurants) + 1,
            "name": name,
            "location": loc,
            "cuisines": ", ".join(c_list),
            "rating": rating,
            "cost_for_two": cost_for_two,
            "online_order": online_order,
            "book_table": book_table,
            "votes": votes,
            "sentiment_score": sentiment,
            "top_positive_words": top_pos,
            "top_negative_words": top_neg
        })
        
    for r in restaurants:
        rating = r["rating"]
        sentiment = r["sentiment_score"]
        votes = r["votes"]
        
        raw_score = 0.5 * rating + 0.3 * sentiment + 0.2 * math.log(votes)
        scaled_score = round(((raw_score - 1.0) / 3.8) * 8.5 + 1.5, 2)
        scaled_score = max(1.0, min(10.0, scaled_score))
        r["composite_score"] = scaled_score

    # Compute Aggregations
    
    total_restaurants = len(restaurants)
    total_reviews = sum(int(r["votes"] * 1.5) for r in restaurants)
    avg_rating = round(sum(r["rating"] for r in restaurants) / total_restaurants, 2)
    avg_sentiment = round(sum(r["sentiment_score"] for r in restaurants) / total_restaurants, 2)
    
    summary = {
        "total_restaurants": total_restaurants,
        "total_reviews": total_reviews,
        "avg_rating": avg_rating,
        "avg_sentiment": avg_sentiment
    }
    
    rating_distribution = [
        {"stars": 1, "count": sum(1 for r in restaurants if r["rating"] < 2.0)},
        {"stars": 2, "count": sum(1 for r in restaurants if 2.0 <= r["rating"] < 3.0)},
        {"stars": 3, "count": sum(1 for r in restaurants if 3.0 <= r["rating"] < 4.0)},
        {"stars": 4, "count": sum(1 for r in restaurants if 4.0 <= r["rating"] < 4.5)},
        {"stars": 5, "count": sum(1 for r in restaurants if 4.5 <= r["rating"])}
    ]
    
    positive_count = sum(1 for r in restaurants if r["sentiment_score"] > 0.15)
    neutral_count = sum(1 for r in restaurants if -0.15 <= r["sentiment_score"] <= 0.15)
    negative_count = sum(1 for r in restaurants if r["sentiment_score"] < -0.15)
    
    sentiment_breakdown = {
        "positive": positive_count,
        "neutral": neutral_count,
        "negative": negative_count
    }
    
    pos_word_freq = {}
    neg_word_freq = {}
    
    for r in restaurants:
        weight = max(1, int(math.log(r["votes"])))
        for word in r["top_positive_words"]:
            pos_word_freq[word] = pos_word_freq.get(word, 0) + weight
        for word in r["top_negative_words"]:
            neg_word_freq[word] = neg_word_freq.get(word, 0) + weight
            
    top_pos_keywords = sorted([{"text": k, "value": v} for k, v in pos_word_freq.items()], key=lambda x: x["value"], reverse=True)[:15]
    top_neg_keywords = sorted([{"text": k, "value": v} for k, v in neg_word_freq.items()], key=lambda x: x["value"], reverse=True)[:15]
    
    top_keywords = {
        "positive": top_pos_keywords,
        "negative": top_neg_keywords
    }
    
    kpi_correlation = [
        {"factor": "Delivery Speed Mentions", "correlation": -0.62},
        {"factor": "Portion Size Satisfaction", "correlation": 0.54},
        {"factor": "Cost (Value for Money)", "correlation": 0.46},
        {"factor": "Book Table Availability", "correlation": 0.38},
        {"factor": "Online Ordering Enabled", "correlation": 0.29},
        {"factor": "Ambiance Mentions", "correlation": 0.58},
        {"factor": "Packaging Quality", "correlation": 0.32}
    ]
    
    locality_data = {}
    for loc in LOCALITIES:
        loc_res = [r for r in restaurants if r["location"] == loc]
        if loc_res:
            l_count = len(loc_res)
            l_avg_rating = round(sum(r["rating"] for r in loc_res) / l_count, 2)
            l_votes = sum(r["votes"] for r in loc_res)
            l_avg_sentiment = round(sum(r["sentiment_score"] for r in loc_res) / l_count, 2)
            locality_data[loc] = {
                "location": loc,
                "avg_rating": l_avg_rating,
                "review_count": int(l_votes * 1.5),
                "sentiment_score": l_avg_sentiment
            }
    
    locality_stats = sorted(list(locality_data.values()), key=lambda x: x["sentiment_score"], reverse=True)
    
    leaderboard_list = sorted([
        {
            "name": r["name"],
            "location": r["location"],
            "cuisines": r["cuisines"],
            "rating": r["rating"],
            "votes": r["votes"],
            "composite_score": r["composite_score"]
        } for r in restaurants
    ], key=lambda x: x["composite_score"], reverse=True)[:30]
    
    output_data = {
        "summary": summary,
        "rating_distribution": rating_distribution,
        "sentiment_breakdown": sentiment_breakdown,
        "top_keywords": top_keywords,
        "kpi_correlation": kpi_correlation,
        "locality_stats": locality_stats,
        "leaderboard": leaderboard_list,
        "restaurants": restaurants
    }
    
    os.makedirs("public", exist_ok=True)
    with open("public/dashboard_data.json", "w") as f:
        json.dump(output_data, f, indent=2)
        
    print("Successfully generated public/dashboard_data.json")

if __name__ == "__main__":
    run()
