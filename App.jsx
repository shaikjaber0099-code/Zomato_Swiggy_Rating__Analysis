import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Component imports
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import SkeletonLoader from './components/SkeletonLoader';
import LoginModal from './components/LoginModal';

// Page imports
import Overview from './pages/Overview';
import SentimentExplorer from './pages/SentimentExplorer';
import LocalityComparison from './pages/LocalityComparison';
import RestaurantLeaderboard from './pages/RestaurantLeaderboard';
import AiInsights from './pages/AiInsights';
import PipelineViewer from './pages/PipelineViewer';

const TRANSLATIONS = {
  en: {
    overview: "Overview",
    sentiment: "Sentiment Explorer",
    locality: "Locality Comparison",
    leaderboard: "Restaurant Leaderboard",
    ai: "AI Insights",
    pipeline: "Pipeline Code",
    
    // Overview page
    titleOverview: "Telangana Market Overview",
    subOverview: "Real-time analytics and review sentiment indicators across Telangana restaurants.",
    restaurants: "Restaurants",
    reviews: "Reviews Analyzed",
    avgRating: "Average Rating",
    netSentiment: "Net Sentiment",
    ratingDist: "Rating Distribution",
    sentimentDist: "Sentiment Distribution",
    activeCount: "Dataset Active: {count} Rest.",
    regBiz: "Registered businesses",
    explodedText: "Exploded text reviews",
    starMax: "/ 5.0",
    mostReviewedOutlets: "Top Outlets by Review Volume",
    reviewVolDesc: "Top restaurants sorted by total customer reviews count (votes).",
    votes: "reviews",

    // Sentiment Page
    titleSentiment: "Sentiment & Keyword Explorer",
    subSentiment: "Explore key topics extracted from text reviews and identify primary drivers of restaurant ratings.",
    praises: "Customer Praises",
    complaints: "Customer Complaints",
    kpiMatrix: "KPI Correlation Matrix",
    howToRead: "How to read this chart?",
    praisesSub: "Top recurring positive keywords weighted by review votes.",
    complaintsSub: "Top recurring negative keywords weighted by review votes.",
    kpiSub: "Correlation coefficient (R-value) of specific factors against overall ratings.",

    // Locality page
    titleLocality: "Locality Benchmarking",
    subLocality: "Compare aggregated customer ratings and sentiment scores across Telangana cities and hubs.",
    topLoc: "Top Localities by Sentiment",
    bottomLoc: "Bottom Localities by Sentiment",
    insightsTable: "Locality Insights Table",
    insightsTableSub: "Interactive statistics showing average business performance by area.",
    locality: "Locality / City",
    restCount: "Restaurants",
    reviewsCount: "Reviews Count",
    sentScore: "Sentiment Score",
    showingLoc: "Showing {count} regions",

    // Leaderboard page
    titleLeaderboard: "Restaurant Leaderboard",
    subLeaderboard: "Browse and search top-ranked Telangana restaurants, sort by composite index, and submit feedback.",
    searchPlaceholder: "Search restaurant by name...",
    matchingFilter: "Showing {count} of {total} restaurants matching filters",
    restName: "Restaurant Name",
    compositeScore: "Composite Score",
    details: "Restaurant Details",
    costForTwo: "Cost for Two:",
    onlineOrders: "Online Orders:",
    tableBookings: "Table Bookings:",
    whatPraised: "What Customers Praise",
    whatDisliked: "What Customers Dislike",
    lockFeedback: "Please Log In at the top right header to submit ratings and participate in the real-time scoring simulation.",
    submitFeedback: "Rate & Write Opinion",
    yourRating: "Your Rating:",
    feedbackSuccess: "Feedback Submitted Successfully!",
    feedbackSuccessSub: "Your rating has been compiled. In-memory dashboard charts and composite scores have updated reactively.",

    // AI page
    titleAi: "AI Ratings Diagnostics",
    subAi: "Simulate advanced NLP analysis and review diagnosis on the Telangana restaurant network.",
    aiSummary: "AI Market Summary",
    aiSummarySub: "Automated analytics queries derived from the active dataset subset.",
    ratingConsensus: "Rating Consensus",
    improvementAlert: "Locality Improvement Alert",
    recommendation: "Recommendation",
    botHeader: "Deccan AI Chatbot Assistant",
    botPlaceholder: "Ask Deccan AI: 'best in Warangal' or 'reviews for Bawarchi'...",
    selectQuery: "Select a data query to ask AI:"
  },
  te: {
    overview: "అవలోకనం",
    sentiment: "సెంటిమెంట్ విశ్లేషణ",
    locality: "ప్రాంతాల పోలిక",
    leaderboard: "టాప్ రెస్టారెంట్లు",
    ai: "AI విశ్లేషణ",
    pipeline: "పైప్‌లైన్ కోడ్",

    // Overview page
    titleOverview: "తెలంగాణ మార్కెట్ అవలోకనం",
    subOverview: "తెలంగాణ వ్యాప్తంగా ఉన్న రెస్టారెంట్ల రేటింగ్స్ మరియు సెంటిమెంట్ విశ్లేషణ.",
    restaurants: "రెస్టారెంట్లు",
    reviews: "సమీక్షలు",
    avgRating: "సగటు రేటింగ్",
    netSentiment: "నికర సెంటిమెంట్",
    ratingDist: "రేటింగ్ల పంపిణీ",
    sentimentDist: "సెంటిమెంట్ వర్గీకరణ",
    activeCount: "సక్రియ రెస్టారెంట్లు: {count}",
    regBiz: "నమోదిత వ్యాపారాలు",
    explodedText: "టెక్స్ట్ సమీక్షలు",
    starMax: "/ 5.0",
    mostReviewedOutlets: "ఎక్కువ సమీక్షలు ఉన్న రెస్టారెంట్లు",
    reviewVolDesc: "ఎక్కువ సమీక్షలు పొందిన మొదటి ఐదు రెస్టారెంట్ల వివరాలు.",
    votes: "సమీక్షలు",

    // Sentiment Page
    titleSentiment: "సెంటిమెంట్ & కీవర్డ్ విశ్లేషణ",
    subSentiment: "వినియోగదారుల సమీక్షల నుండి ముఖ్యమైన పదాలు మరియు రేటింగ్‌లను ప్రభావితం చేసే అంశాలు.",
    praises: "కస్టమర్ల ప్రశంసలు",
    complaints: "కస్టమర్ల ఫిర్యాదులు",
    kpiMatrix: "KPIల మధ్య పరస్పర సంబంధం",
    howToRead: "ఈ చార్ట్‌ను ఎలా చదవాలి?",
    praisesSub: "ఓట్ల బరువు ఆధారంగా ప్రశంసించబడిన ముఖ్యమైన పదాలు.",
    complaintsSub: "ఓట్ల బరువు ఆధారంగా ఫిర్యాదు చేయబడిన ముఖ్యమైన పదాలు.",
    kpiSub: "సమగ్ర రేటింగ్‌తో వివిధ కారకాలకు గల సంబంధం.",

    // Locality page
    titleLocality: "ప్రాంతాల బెంచ్‌మార్కింగ్",
    subLocality: "తెలంగాణ నగరాలు మరియు ముఖ్య ప్రాంతాలలో కస్టమర్ రేటింగ్స్ మరియు సెంటిమెంట్ పోలిక.",
    topLoc: "అత్యుత్తమ సెంటిమెంట్ ఉన్న ప్రాంతాలు",
    bottomLoc: "తక్కువ సెంటిమెంట్ ఉన్న ప్రాంతాలు",
    insightsTable: "ప్రాంతాల వారీగా వివరాల పట్టిక",
    insightsTableSub: "ప్రాంతాల వారీగా సగటు వ్యాపార పనితీరు వివరాలు.",
    locality: "ప్రాంతం / నగరం",
    restCount: "రెస్టారెంట్లు",
    reviewsCount: "సమీక్షల సంఖ్య",
    sentScore: "సెంటిమెంట్ స్కోరు",
    showingLoc: "చూపిస్తున్న ప్రాంతాలు: {count}",

    // Leaderboard page
    titleLeaderboard: "టాప్ రెస్టారెంట్ల లీడర్‌బోర్డ్",
    subLeaderboard: "తెలంగాణలో అగ్రశ్రేణి రెస్టారెంట్ల జాబితా మరియు మీ అభిప్రాయాన్ని సమర్పించే వేదిక.",
    searchPlaceholder: "రెస్టారెంట్ పేరుతో వెతకండి...",
    matchingFilter: "ఫిల్టర్లకు సరిపోలుతున్న రెస్టారెంట్లు {count} / {total}",
    restName: "రెస్టారెంట్ పేరు",
    compositeScore: "సమగ్ర స్కోరు",
    details: "రెస్టారెంట్ వివరాలు",
    costForTwo: "ఇద్దరికి అయ్యే ఖర్చు:",
    onlineOrders: "ఆన్‌లైన్ ఆర్డర్లు:",
    tableBookings: "టేబుల్ బుకింగ్:",
    whatPraised: "కస్టమర్లు మెచ్చినవి",
    whatDisliked: "కస్టమర్లు నచ్చనివి",
    lockFeedback: "సమీక్ష రాయడానికి మరియు స్కోరింగ్‌లో పాల్గొనడానికి దయచేసి లాగిన్ అవ్వండి.",
    submitFeedback: "రేటింగ్ మరియు సమీక్ష సమర్పించండి",
    yourRating: "మీ రేటింగ్:",
    feedbackSuccess: "అభిప్రాయం విజయవంతంగా సమర్పించబడింది!",
    feedbackSuccessSub: "మీ రేటింగ్ జోడించబడింది. మార్కెట్ చార్ట్‌లు తదనుగుణంగా నవీకరించబడ్డాయి.",

    // AI page
    titleAi: "AI విశ్లేషణా కేంద్రం",
    subAi: "తెలంగాణ రెస్టారెంట్ల డేటాపై అధునాతన NLP విశ్లేషణను అనుకరించండి.",
    aiSummary: "AI మార్కెట్ సారాంశం",
    aiSummarySub: "సక్రియ డేటా ఆధారంగా ఆటోమేటిక్ AI సారాంశం.",
    ratingConsensus: "రేటింగ్ సమ్మతి",
    improvementAlert: "మెరుగుదల హెచ్చరిక",
    recommendation: "AI సిఫార్సు",
    botHeader: "AI చాట్‌బాట్ సహాయకుడు",
    botPlaceholder: "AI ని అడగండి: 'best in Warangal' లేదా 'reviews for Bawarchi'...",
    selectQuery: "అడగడానికి ఒక ప్రశ్నను ఎంచుకోండి:"
  },
  hi: {
    overview: "अवलोकन",
    sentiment: "सेंटीमेंट विश्लेषण",
    locality: "स्थान तुलना",
    leaderboard: "लीडरबोर्ड",
    ai: "AI विश्लेषण",
    pipeline: "पाइपलाइन कोड",

    // Overview page
    titleOverview: "तेलंगाना बाजार अवलोकन",
    subOverview: "तेलंगाना के सभी रेस्तरां की रेटिंग और समीक्षाओं का रीयल-टाइम डेटा विश्लेषण।",
    restaurants: "रेस्तरां",
    reviews: "कुल समीक्षाएं",
    avgRating: "औसत रेटिंग",
    netSentiment: "नेट सेंटीमेंट",
    ratingDist: "रेटिंग वितरण",
    sentimentDist: "सेंटीमेंट विश्लेषण",
    activeCount: "सक्रिय रेस्तरां: {count}",
    regBiz: "पंजीकृत व्यवसाय",
    explodedText: "समीक्षा टेक्स्ट संख्या",
    starMax: "/ 5.0",
    mostReviewedOutlets: "सर्वाधिक समीक्षित रेस्तरां",
    reviewVolDesc: "कुल ग्राहक समीक्षाओं (वोट) के आधार पर शीर्ष 5 रेस्तरां।",
    votes: "समीक्षाएं",

    // Sentiment Page
    titleSentiment: "सेंटीमेंट और कीवर्ड विश्लेषण",
    subSentiment: "टेक्स्ट समीक्षाओं से महत्वपूर्ण विषयों को समझें और रेटिंग चालकों की पहचान करें।",
    praises: "ग्राहकों की प्रशंसा",
    complaints: "ग्राहकों की शिकायतें",
    kpiMatrix: "KPI सहसंबंध मैट्रिक्स",
    howToRead: "इस चार्ट को कैसे समझें?",
    praisesSub: "वोट के आधार पर शीर्ष सकारात्मक कीवर्ड की आवृत्ति।",
    complaintsSub: "वोट के आधार पर शीर्ष नकारात्मक कीवर्ड की आवृत्ति।",
    kpiSub: "कुल रेटिंग के साथ विभिन्न कारकों का सहसंबंध (R-Value)।",

    // Locality page
    titleLocality: "क्षेत्रीय तुलना",
    subLocality: "तेलंगाना के विभिन्न शहरों और क्षेत्रों में ग्राहक रेटिंग और सेंटीमेंट स्कोर की तुलना।",
    topLoc: "सर्वोत्तम सेंटीमेंट वाले क्षेत्र",
    bottomLoc: "न्यूनतम सेंटीमेंट वाले क्षेत्र",
    insightsTable: "क्षेत्रीय अंतर्दृष्टि तालिका",
    insightsTableSub: "क्षेत्रों के अनुसार औसत रेस्तरां प्रदर्शन के आंकड़े।",
    locality: "क्षेत्र / शहर",
    restCount: "रेस्तरां",
    reviewsCount: "समीक्षा संख्या",
    sentScore: "सेंटीमेंट स्कोर",
    showingLoc: "दिखाए जा रहे क्षेत्र: {count}",

    // Leaderboard page
    titleLeaderboard: "रेस्तरां लीडरबोर्ड",
    subLeaderboard: "तेलंगाना के शीर्ष रेस्तरां की सूची, रेटिंग सॉर्टिंग और समीक्षा सबमिशन पोर्टल।",
    searchPlaceholder: "नाम से रेस्तरां खोजें...",
    matchingFilter: "फिल्टर से मेल खाते रेस्तरां {count} / {total}",
    restName: "रेस्तरां का नाम",
    compositeScore: "समग्र स्कोर",
    details: "रेस्तरां विवरण",
    costForTwo: "दो लोगों के लिए लागत:",
    onlineOrders: "ऑनलाइन ऑर्डर:",
    tableBookings: "टेबल बुकिंग:",
    whatPraised: "ग्राहकों को क्या पसंद आया",
    whatDisliked: "ग्राहकों को क्या पसंद नहीं आया",
    lockFeedback: "समीक्षा लिखने और लाइव रेटिंग सिमुलेशन में भाग लेने के लिए कृपया लॉग इन करें।",
    submitFeedback: "रेटिंग और समीक्षा सबमिट करें",
    yourRating: "आपकी रेटिंग:",
    feedbackSuccess: "प्रतिक्रिया सफलतापूर्वक सबमिट की गई!",
    feedbackSuccessSub: "आपकी रेटिंग जोड़ दी गई है। लाइव डेटा चार्ट तदनुसार अपडेट हो गए हैं।",

    // AI page
    titleAi: "एआई रेटिंग डायग्नोस्टिक्स",
    subAi: "तेलंगाना रेस्तरां नेटवर्क पर उन्नत एनएलपी विश्लेषण का अनुकरण करें।",
    aiSummary: "एआई बाजार अवलोकन",
    aiSummarySub: "सक्रिय डेटा से प्राप्त एआई सारांश बिंदु।",
    ratingConsensus: "रेटिंग सहमति",
    improvementAlert: "सुधार चेतावनी",
    recommendation: "एआई सिफारिश",
    botHeader: "एआई चैटबॉट सहायक",
    botPlaceholder: "एआई से पूछें: 'best in Warangal' या 'reviews for Bawarchi'...",
    selectQuery: "पूछने के लिए एक प्रश्न चुनें:"
  }
};

export default function App() {
  const [data, setData] = useState(null);
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [lang, setLang] = useState('en'); // Multi-language state

  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Filters State
  const [selectedLocality, setSelectedLocality] = useState('all');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [selectedCostRange, setSelectedCostRange] = useState('all');

  // Lists for Filter Dropdowns
  const [localitiesList, setLocalitiesList] = useState([]);
  const [cuisinesList, setCuisinesList] = useState([]);

  // Translation helper function
  const t = (key, replaceObj = {}) => {
    let str = TRANSLATIONS[lang][key] || TRANSLATIONS['en'][key] || key;
    Object.entries(replaceObj).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, v);
    });
    return str;
  };

  // 1. Fetch data & routing setup
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const validTabs = ['overview', 'sentiment', 'locality', 'leaderboard', 'ai', 'pipeline'];
      if (validTabs.includes(hash)) {
        setActiveTab(hash);
      } else {
        window.location.hash = 'overview';
        setActiveTab('overview');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    fetch('/dashboard_data.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load dashboard data');
        }
        return res.json();
      })
      .then((jsonData) => {
        setData(jsonData);
        const rawRestaurants = jsonData.restaurants || [];
        setRestaurantsList(rawRestaurants);
        
        // Extract filter values
        const locSet = new Set(rawRestaurants.map(r => r.location).filter(Boolean));
        setLocalitiesList(Array.from(locSet).sort());
        
        const cuisineSet = new Set();
        rawRestaurants.forEach(r => {
          if (r.cuisines) {
            r.cuisines.split(',').forEach(c => {
              const trimmed = c.trim();
              if (trimmed) cuisineSet.add(trimmed);
            });
          }
        });
        setCuisinesList(Array.from(cuisineSet).sort());

        // Simulated skeleton load delay
        setTimeout(() => {
          setLoading(false);
        }, 1200);
      })
      .catch((err) => {
        console.error('Error fetching dashboard data:', err);
        setLoading(false);
      });

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // 2. Clear filters helper
  const handleResetFilters = () => {
    setSelectedLocality('all');
    setSelectedCuisine('all');
    setSelectedCostRange('all');
  };

  // 3. User Authentication callbacks
  const handleLoginSuccess = (userObj) => {
    setCurrentUser(userObj);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // 4. Client-side NLP sentiment parser
  const analyzeSentimentLocal = (text) => {
    const lowercase = text.toLowerCase();
    let score = 0;
    
    const positiveWords = ["delicious", "excellent", "love", "good", "perfect", "amazing", "tasty", "friendly", "quick", "clean", "hygienic", "great", "authentic", "guntur", "haleem", "biryani", "chai", "crispy", "juicy", "awesome"];
    const negativeWords = ["bad", "worst", "slow", "dirty", "delay", "rude", "cold", "soggy", "unhygienic", "expensive", "overpriced", "crowded", "spicy", "bones", "greasy", "oily", "waste", "stale"];
    
    positiveWords.forEach(w => {
      if (lowercase.includes(w)) score += 0.35;
    });
    negativeWords.forEach(w => {
      if (lowercase.includes(w)) score -= 0.35;
    });
    
    return Math.max(-1.0, Math.min(1.0, score));
  };

  // Extract review keywords to add dynamically
  const extractReviewKeywords = (text, sentiment) => {
    const words = text.toLowerCase().split(/\s+/);
    const keyTerms = [];
    const targets = sentiment > 0.15 
      ? ["biryani", "haleem", "chai", "dosa", "idli", "service", "ambience", "taste", "mayo", "rumali"]
      : ["delay", "wait", "queue", "oily", "spicy", "price", "crowd", "cold", "stale", "portion"];

    words.forEach(w => {
      if (targets.includes(w) && !keyTerms.includes(w)) {
        keyTerms.push(w);
      }
    });

    if (keyTerms.length === 0) {
      keyTerms.push(sentiment > 0.15 ? "good taste" : "slow service");
    }

    return keyTerms;
  };

  // 5. Submit dynamic review callback
  const handleAddReview = (restaurantId, ratingVal, reviewText) => {
    const parsedRating = parseFloat(ratingVal);
    const textSentiment = analyzeSentimentLocal(reviewText);
    const extractedWords = extractReviewKeywords(reviewText, textSentiment);

    setRestaurantsList(prevList => {
      return prevList.map(res => {
        if (res.id === restaurantId) {
          const oldVotes = res.votes;
          const newVotes = oldVotes + 1;
          
          // Math recalculations
          const newRating = Math.round((((res.rating * oldVotes) + parsedRating) / newVotes) * 10) / 10;
          const newSentiment = Math.round((((res.sentiment_score * oldVotes) + textSentiment) / newVotes) * 100) / 100;
          
          // Keywords updates
          let updatedPosWords = [...res.top_positive_words];
          let updatedNegWords = [...res.top_negative_words];

          if (textSentiment > 0.15) {
            extractedWords.forEach(w => {
              if (!updatedPosWords.includes(w)) updatedPosWords.unshift(w);
            });
            updatedPosWords = updatedPosWords.slice(0, 4);
          } else if (textSentiment < -0.15) {
            extractedWords.forEach(w => {
              if (!updatedNegWords.includes(w)) updatedNegWords.unshift(w);
            });
            updatedNegWords = updatedNegWords.slice(0, 4);
          }

          // Composite index formula math
          const rawComposite = 0.5 * newRating + 0.3 * newSentiment + 0.2 * Math.log(newVotes);
          let scaledScore = Math.round((((rawComposite - 1.0) / 3.8) * 8.5 + 1.5) * 100) / 100;
          scaledScore = Math.max(1.0, Math.min(10.0, scaledScore));

          const userSubmittedReview = {
            platform: Math.random() < 0.5 ? "zomato" : "swiggy",
            name: currentUser ? currentUser.username : "Guest User",
            rating: parsedRating,
            text: reviewText
          };

          return {
            ...res,
            rating: newRating,
            votes: newVotes,
            sentiment_score: newSentiment,
            top_positive_words: updatedPosWords,
            top_negative_words: updatedNegWords,
            composite_score: scaledScore,
            reviews_feed: [userSubmittedReview, ...(res.reviews_feed || [])]
          };
        }
        return res;
      });
    });
  };

  // 6. Dynamic filtration
  const getFilteredRestaurants = () => {
    return restaurantsList.filter((res) => {
      if (selectedLocality !== 'all' && res.location !== selectedLocality) return false;

      if (selectedCuisine !== 'all') {
        const cuisines = res.cuisines ? res.cuisines.split(',').map(c => c.trim()) : [];
        if (!cuisines.includes(selectedCuisine)) return false;
      }

      if (selectedCostRange !== 'all') {
        const cost = res.cost_for_two;
        if (selectedCostRange === 'budget' && cost >= 400) return false;
        if (selectedCostRange === 'mid' && (cost < 400 || cost > 800)) return false;
        if (selectedCostRange === 'premium' && cost <= 800) return false;
      }

      return true;
    });
  };

  const filteredRestaurants = getFilteredRestaurants();

  // Render Page Selection
  const renderPage = () => {
    if (!data) return null;

    switch (activeTab) {
      case 'overview':
        return <Overview restaurants={filteredRestaurants} t={t} />;
      case 'sentiment':
        return (
          <SentimentExplorer 
            restaurants={filteredRestaurants} 
            kpiCorrelation={data.kpi_correlation} 
            t={t}
          />
        );
      case 'locality':
        return <LocalityComparison restaurants={filteredRestaurants} t={t} />;
      case 'leaderboard':
        return (
          <RestaurantLeaderboard 
            restaurants={filteredRestaurants} 
            currentUser={currentUser}
            onAddReview={handleAddReview}
            t={t}
          />
        );
      case 'ai':
        return <AiInsights restaurants={filteredRestaurants} t={t} />;
      case 'pipeline':
        return <PipelineViewer t={t} />;
      default:
        return <Overview restaurants={filteredRestaurants} t={t} />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col justify-between">
      <div>
        {/* Navbar */}
        <Navbar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          currentUser={currentUser}
          onLoginClick={() => setLoginModalOpen(true)}
          onLogout={handleLogout}
          lang={lang}
          setLang={setLang}
          t={t}
        />

        {/* Global Filter Bar */}
        {activeTab !== 'pipeline' && data && (
          <FilterBar
            selectedLocality={selectedLocality}
            setSelectedLocality={setSelectedLocality}
            localitiesList={localitiesList}
            selectedCuisine={selectedCuisine}
            setSelectedCuisine={setSelectedCuisine}
            cuisinesList={cuisinesList}
            selectedCostRange={selectedCostRange}
            setSelectedCostRange={setSelectedCostRange}
            onResetFilters={handleResetFilters}
          />
        )}

        {/* Content */}
        <main className="flex-grow">
          {loading ? (
            <SkeletonLoader />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + `-${filteredRestaurants.length}-${lang}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Login Modal Overlay */}
      <AnimatePresence>
        {loginModalOpen && (
          <LoginModal
            isOpen={loginModalOpen}
            onClose={() => setLoginModalOpen(false)}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="w-full py-6 border-t border-brand-border/20 text-center text-xs text-slate-500 bg-brand-card/20 mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Ratings Intelligence Dashboard. Academic Portfolio Project. Designed and built by Shaik Jaber.</p>
          <p className="mt-1 text-slate-600">Built using React, Tailwind CSS, Framer Motion, and Recharts.</p>
        </div>
      </footer>
    </div>
  );
}
