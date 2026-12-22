// Content for the website of Dr. Vijay Prasad Mishra (डा. विजय प्रसाद मिश्र).
// Pure data: edit the text, keep the keys. Every visible string is T("English", "नेपाली").
// How to add a book, an article or photos: see data/CONTENT-NOTES.md (short recipes at the top).
// Nothing here may be invented: if a fact is not known, leave the field out and it will not be shown.
"use strict";

const T = (en, ne) => ({ en, ne });

module.exports = {
  /* ------------------------------------------------------------------ site-wide */
  meta: {
    authorName: T("Dr. Vijay Prasad Mishra", "डा. विजय प्रसाद मिश्र"),
    siteTitle: T("Dr. Vijay Prasad Mishra", "डा. विजय प्रसाद मिश्र"),
    role: T("Historian, researcher, journalist and author", "इतिहासकार, अनुसन्धानकर्ता, पत्रकार र लेखक"),
    tagline: T("Historian, researcher, journalist and author.", "इतिहासकार, अनुसन्धानकर्ता, पत्रकार र लेखक।"),
    description: T(
      "Dr. Vijay Prasad Mishra is a Nepali historian, researcher, journalist and author. Books, research, journalism and training.",
      "नेपाली इतिहासकार, अनुसन्धानकर्ता, पत्रकार र लेखक डा. विजय प्रसाद मिश्रका पुस्तक, अनुसन्धान, पत्रकारिता र प्रशिक्षण।"),
    keywords: {
      en: ["Vijay Prasad Mishra", "Nepali historian", "Madhesh Movement", "Harkabad", "Tribhuvan University", "Nepali journalism", "archival science", "Siraha"],
      ne: ["विजय प्रसाद मिश्र", "नेपाली इतिहासकार", "मधेश आन्दोलन", "हर्कवाद", "त्रिभुवन विश्वविद्यालय", "नेपाली पत्रकारिता", "अभिलेख विज्ञान", "सिरहा"]
    },
    // Public address of the site. Used for canonical links, Open Graph and sitemap.xml. Correct it after deploy.
    siteUrl: "https://writer-azure.vercel.app",
    email: "vijaymishra40@gmail.com",
    copyrightYear: 2026,
    monogram: "मि",
    ogImage: "assets/og.jpg"
  },

  // Switch optional sections on. The gallery is built only when this is true AND gallery.items has photos.
  features: { gallery: false },

  nav: [
    { key: "home", label: T("Home", "गृहपृष्ठ") },
    { key: "about", label: T("About", "परिचय") },
    { key: "books", label: T("Books", "पुस्तक") },
    { key: "themes", label: T("Themes", "विषय") },
    { key: "work", label: T("Work", "कार्य") },
    { key: "articles", label: T("Articles", "लेख") },
    { key: "contact", label: T("Contact", "सम्पर्क") }
  ],

  pages: {
    home: {
      title: T("Dr. Vijay Prasad Mishra | Historian, researcher, journalist and author", "डा. विजय प्रसाद मिश्र | इतिहासकार, अनुसन्धानकर्ता, पत्रकार र लेखक"),
      description: T("Website of Dr. Vijay Prasad Mishra, Nepali historian, researcher, journalist and author: books on Madhesh, archives, politics and development.", "इतिहासकार, अनुसन्धानकर्ता, पत्रकार र लेखक डा. विजय प्रसाद मिश्रको वेबसाइट: मधेश, अभिलेख, राजनीति र विकासका पुस्तक।")
    },
    about: {
      title: T("About Dr. Vijay Prasad Mishra", "डा. विजय प्रसाद मिश्रको परिचय"),
      description: T("Biography of Dr. Vijay Prasad Mishra: Associate Professor of History at Tribhuvan University, researcher on the Madhesh Movement, journalist and trainer.", "त्रिभुवन विश्वविद्यालयका इतिहास सहप्राध्यापक, मधेश आन्दोलनका अनुसन्धानकर्ता, पत्रकार र प्रशिक्षक डा. विजय प्रसाद मिश्रको जीवनी।"),
      heading: T("About", "परिचय"),
      intro: T("A teacher of history, a researcher, a journalist and an author, working between the university, the newsroom and the district.", "इतिहासका शिक्षक, अनुसन्धानकर्ता, पत्रकार र लेखक। विश्वविद्यालय, समाचारकक्ष र जिल्लाहरू तीनै ठाउँमा सक्रिय।")
    },
    books: {
      title: T("Books by Dr. Vijay Prasad Mishra", "डा. विजय प्रसाद मिश्रका पुस्तक"),
      description: T("Eleven books by Dr. Vijay Prasad Mishra on journalism, history and archives, politics and society, and development and training, including Harkabad.", "पत्रकारिता, इतिहास र अभिलेख, राजनीति र समाज तथा विकास र प्रशिक्षणबारे डा. विजय प्रसाद मिश्रका एघार पुस्तक, हर्कवादसहित।"),
      heading: T("Books", "पुस्तक"),
      intro: T("Eleven books on journalism, history, politics and development. Publication details and covers will be added as they are confirmed.", "पत्रकारिता, इतिहास, राजनीति र विकासबारे एघार पुस्तक। प्रकाशनसम्बन्धी विवरण र आवरण पुष्टि हुँदै गएपछि थपिनेछन्।")
    },
    themes: {
      title: T("What Dr. Vijay Prasad Mishra writes about", "डा. विजय प्रसाद मिश्रका लेखनका विषय"),
      description: T("The five fields of his work: Madhesh and Nepal's history, archives and manuscripts, journalism and media, politics and local government, and development research.", "उनको कामका पाँच क्षेत्र: मधेश र नेपालको इतिहास, अभिलेख र पाण्डुलिपि, पत्रकारिता र सञ्चार, राजनीति र स्थानीय सरकार, तथा विकास अनुसन्धान।"),
      heading: T("What he writes about", "लेखनका विषय"),
      intro: T("Five fields run through the books, studies and training: history and archives, journalism, politics and governance, and development research.", "पुस्तक, अध्ययन र प्रशिक्षणमा पाँच क्षेत्र दोहोरिएर आउँछन्: इतिहास र अभिलेख, पत्रकारिता, राजनीति र शासन, र विकास अनुसन्धान।")
    },
    work: {
      title: T("Awards, research, journalism and training | Dr. Vijay Prasad Mishra", "पुरस्कार, अनुसन्धान, पत्रकारिता र प्रशिक्षण | डा. विजय प्रसाद मिश्र"),
      description: T("Three journalism awards, research and impact studies, editing and media roles, and training of journalists and volunteers in more than 50 districts.", "तीन पत्रकारिता पुरस्कार, अनुसन्धान र प्रभाव अध्ययन, सम्पादन तथा सञ्चार क्षेत्रका भूमिका, र ५० भन्दा बढी जिल्लामा गरिएको प्रशिक्षण।"),
      heading: T("Awards and work", "पुरस्कार र कार्य"),
      intro: T("Journalism awards, years in newsrooms, research for national and international organisations, and training across the country.", "पत्रकारिताका पुरस्कार, समाचारकक्षका वर्षहरू, राष्ट्रिय तथा अन्तर्राष्ट्रिय संस्थाका लागि गरिएको अनुसन्धान, र देशभर गरिएको प्रशिक्षण।")
    },
    articles: {
      title: T("Articles and papers | Dr. Vijay Prasad Mishra", "लेख तथा शोधपत्र | डा. विजय प्रसाद मिश्र"),
      description: T("Journal articles and research papers by Dr. Vijay Prasad Mishra, each with a short note and a link to read it where it was published.", "डा. विजय प्रसाद मिश्रका जर्नल लेख र शोधपत्र, प्रत्येकसँग छोटो टिप्पणी र प्रकाशित स्थानमा पढ्ने लिङ्क।"),
      heading: T("Articles", "लेख"),
      intro: T("Journal articles and research papers, each with a short note and a link to the journal where it was published.", "जर्नलमा छापिएका लेख र शोधपत्र, प्रत्येकसँग छोटो टिप्पणी र प्रकाशित जर्नलको लिङ्क।")
    },
    videos: {
      title: T("Talks and interviews | Dr. Vijay Prasad Mishra", "भेटवार्ता र वार्ता | डा. विजय प्रसाद मिश्र"),
      description: T("Interviews, talks and news clips featuring Dr. Vijay Prasad Mishra, with links to the original videos.", "डा. विजय प्रसाद मिश्र सहभागी अन्तर्वार्ता, वार्ता र समाचार क्लिप, मूल भिडियोको लिङ्कसहित।"),
      heading: T("Talks and interviews", "भेटवार्ता र वार्ता"),
      intro: T("Interviews, talks and news clips featuring Dr. Mishra. Press play to watch here, or open the video on YouTube.", "डा. मिश्र सहभागी अन्तर्वार्ता, वार्ता र समाचार क्लिप। यहीँ हेर्न प्ले थिच्नुहोस्, वा युट्युबमा खोल्नुहोस्।")
    },
    gallery: {
      title: T("Photographs | Dr. Vijay Prasad Mishra", "तस्बिर | डा. विजय प्रसाद मिश्र"),
      description: T("Photographs from the work of Dr. Vijay Prasad Mishra.", "डा. विजय प्रसाद मिश्रका कामका तस्बिर।"),
      heading: T("Photographs", "तस्बिर"),
      intro: T("Moments from teaching, research and training.", "अध्यापन, अनुसन्धान र प्रशिक्षणका क्षण।")
    },
    contact: {
      title: T("Contact Dr. Vijay Prasad Mishra", "डा. विजय प्रसाद मिश्रसँग सम्पर्क"),
      description: T("Write to Dr. Vijay Prasad Mishra about research and translation, media and training, or his books.", "अनुसन्धान र अनुवाद, सञ्चार र प्रशिक्षण, वा पुस्तकबारे डा. विजय प्रसाद मिश्रलाई इमेल गर्नुहोस्।"),
      heading: T("Contact", "सम्पर्क"),
      intro: T("For research and translation, media and training, or his books, write by email. Choose the topic that fits and the subject line is filled in for you.", "अनुसन्धान र अनुवाद, सञ्चार र प्रशिक्षण, वा पुस्तकबारे इमेलबाट लेख्नुहोस्। मिल्ने विषय रोज्नुभयो भने इमेलको विषय आफैँ भरिन्छ।")
    },
    notFound: {
      title: T("Page not found | Dr. Vijay Prasad Mishra", "पृष्ठ फेला परेन | डा. विजय प्रसाद मिश्र"),
      description: T("This page could not be found.", "यो पृष्ठ फेला परेन।"),
      heading: T("This page could not be found", "यो पृष्ठ फेला परेन"),
      intro: T("The address may have changed. The links below lead to the main parts of the site.", "ठेगाना फेरिएको हुन सक्छ। तलका लिङ्कबाट वेबसाइटका मुख्य भागमा जान सकिन्छ।")
    }
  },

  /* ------------------------------------------------------------------ interface labels */
  ui: {
    skipLink: T("Skip to main content", "मुख्य सामग्रीमा जानुहोस्"),
    menuOpen: T("Open menu", "मेनु खोल्नुहोस्"),
    menuClose: T("Close menu", "मेनु बन्द गर्नुहोस्"),
    menuLabel: T("Menu", "मेनु"),
    langToggleLabel: T("Language", "भाषा"),
    langEnLabel: T("English", "English"),
    langNeLabel: T("नेपाली", "नेपाली"),
    backToTop: T("Back to top", "माथि जानुहोस्"),
    readMore: T("Read more", "थप पढ्नुहोस्"),
    breadcrumbHome: T("Home", "गृहपृष्ठ"),
    breadcrumbLabel: T("Breadcrumb", "पृष्ठ मार्ग"),
    byAuthor: T("by", "लेखक"),
    allBooks: T("All books", "सबै पुस्तक"),
    allWork: T("Awards and work", "पुरस्कार र कार्य"),
    allThemes: T("All themes", "सबै विषय"),
    allArticles: T("All articles", "सबै लेख"),
    featuredBook: T("Featured book", "प्रमुख पुस्तक"),
    aboutTeaser: T("About", "परिचय"),
    booksHeading: T("Books", "पुस्तक"),
    themesHeading: T("What he writes about", "लेखनका विषय"),
    awardsHeading: T("Awards", "पुरस्कार"),
    researchHeading: T("Research and impact studies", "अनुसन्धान र प्रभाव अध्ययन"),
    mediaHeading: T("Journalism and media", "पत्रकारिता र सञ्चार"),
    trainingHeading: T("Training", "प्रशिक्षण"),
    quickFactsLabel: T("At a glance", "एक नजरमा"),
    timelineLabel: T("Timeline", "जीवनयात्रा"),
    timelineLegend: T("Show", "देखाउनुहोस्"),
    timelineAll: T("Everything", "सबै"),
    bsLabel: T("B.S.", "वि.सं."),
    adLabel: T("A.D.", "सन्"),
    present: T("present", "हालसम्म"),
    kinds: {
      life: T("Life", "जीवन"),
      education: T("Education", "शिक्षा"),
      teaching: T("Teaching", "अध्यापन"),
      journalism: T("Journalism", "पत्रकारिता"),
      award: T("Award", "पुरस्कार")
    },
    portraitPlaceholder: T("Portrait to be added", "तस्बिर थपिनेछ"),
    /* books */
    genreLabel: T("Field", "क्षेत्र"),
    yearLabel: T("Year", "वर्ष"),
    publisherLabel: T("Publisher", "प्रकाशक"),
    pagesLabel: T("Pages", "पृष्ठ"),
    languageLabel: T("Language", "भाषा"),
    isbnLabel: T("ISBN", "आइएसबिएन"),
    nepaliTitleLabel: T("Title in Nepali", "नेपाली शीर्षक"),
    aboutBookLabel: T("About this book", "पुस्तकबारे"),
    editionsLabel: T("Editions", "संस्करण"),
    translationsLabel: T("Available in", "उपलब्ध भाषा"),
    inPreparationLabel: T("In preparation", "तयारीमा"),
    excerptLabel: T("Excerpt", "अंश"),
    moreInField: T("More in this field", "यही क्षेत्रका अरू पुस्तक"),
    moreBooks: T("More books", "अरू पुस्तक"),
    detailsPending: T("Publication details, a cover image and reading links will be added here as they are confirmed.", "प्रकाशनसम्बन्धी विवरण, आवरण तस्बिर र पढ्ने लिङ्क पुष्टि हुँदै गएपछि यहाँ थपिनेछन्।"),
    relatedThemes: T("Related themes", "सम्बन्धित विषय"),
    prevBook: T("Previous book", "अघिल्लो पुस्तक"),
    nextBook: T("Next book", "अर्को पुस्तक"),
    filterAll: T("All", "सबै"),
    filterLabel: T("Filter by field", "क्षेत्रअनुसार छान्नुहोस्"),
    filterCount: T("Showing {shown} of {total} books", "जम्मा {total} मध्ये {shown} पुस्तक"),
    openLink: T("Opens in a new tab", "नयाँ ट्याबमा खुल्छ"),
    /* themes */
    keyWords: T("Keywords", "मुख्य शब्द"),
    relatedBooks: T("Related books", "सम्बन्धित पुस्तक"),
    /* work */
    workIndexLabel: T("On this page", "यस पृष्ठमा"),
    districtsStat: T("districts where he has trained journalists, volunteers and activists", "जिल्लामा उनले पत्रकार, स्वयंसेवक र अभियन्तालाई प्रशिक्षण दिएका छन्"),
    awardsLead: T("Journalism awards.", "पत्रकारिता पुरस्कार।"),
    trainingReceived: T("Training received", "प्राप्त प्रशिक्षण"),
    trainingGiven: T("Training he gives", "उनले दिने प्रशिक्षण"),
    trainingPlaces: T("Some of the places", "केही स्थान"),
    trainingOrganisers: T("Organisers and partners", "आयोजक तथा साझेदार"),
    organisation: T("Organisation", "संस्था"),
    /* articles */
    articlesEmptyTitle: T("Articles will be added here", "यहाँ लेखहरू थपिँदै जानेछन्"),
    articlesEmptyText: T("Dr. Mishra's papers, journal articles and essays will be gathered on this page. Meanwhile, the books and the research record show where the work stands.", "डा. मिश्रका शोधपत्र, जर्नल लेख र निबन्ध यही पृष्ठमा सङ्कलन गरिनेछन्। तबसम्म पुस्तक र अनुसन्धानका विवरणले उनको कामको दायरा देखाउँछन्।"),
    articlesEmptyKinds: T("Papers · Journal articles · Essays", "शोधपत्र · जर्नल लेख · निबन्ध"),
    articleKinds: {
      article: T("Article", "लेख"),
      paper: T("Research paper", "शोधपत्र"),
      essay: T("Essay", "निबन्ध"),
      column: T("Column", "स्तम्भ")
    },
    publishedIn: T("Published in", "प्रकाशित"),
    readArticle: T("Read", "पढ्नुहोस्"),
    openPdf: T("Download PDF", "पिडिएफ डाउनलोड"),
    readOnline: T("Read online", "अनलाइन पढ्नुहोस्"),
    prevArticle: T("Previous article", "अघिल्लो लेख"),
    nextArticle: T("Next article", "अर्को लेख"),
    readOnNepjol: T("Read on NepJOL", "नेपजोलमा पढ्नुहोस्"),
    doiLabel: T("DOI", "डिओआई"),
    journalLabel: T("Journal", "जर्नल"),
    volumeIssueLabel: T("Volume and issue", "खण्ड र अङ्क"),
    volIssueFmt: T("Vol. {v}, No. {n}", "खण्ड {v}, अङ्क {n}"),
    pagesFmt: T("pp. {a}\u2013{b}", "पृ. {a}\u2013{b}"),
    publishedAsLabel: T("Published as", "प्रकाशित नाम"),
    articleLangLabel: T("Language of the article", "लेखको भाषा"),
    citeLabel: T("How to cite", "उद्धरण"),
    articleHostNote: T("The article is published by the journal on NepJOL (Nepal Journals Online). This site links to it and does not host the file.", "लेख जर्नलले नेपजोल (नेपाल जर्नल्स अनलाइन) मा प्रकाशित गरेको हो। यो वेबसाइटले त्यसको लिङ्क मात्र दिन्छ, फाइल राख्दैन।"),
    summaryCredit: T("Summary: site team", "सार: वेबसाइट टोली"),
    themesLabel: T("Themes", "विषय"),
    /* talks and interviews */
    shortsHeading: T("Short clips", "छोटा क्लिप"),
    videosHeading: T("Videos", "भिडियो"),
    playVideo: T("Play video", "भिडियो चलाउनुहोस्"),
    watchOnYoutube: T("Watch on YouTube", "युट्युबमा हेर्नुहोस्"),
    sourceLabel: T("Source", "स्रोत"),
    videoKinds: {
      news: T("News clip", "समाचार क्लिप"),
      interview: T("Interview", "अन्तर्वार्ता"),
      talk: T("Talk", "वार्ता")
    },
    formatShort: T("Short", "छोटो भिडियो"),
    durationLabel: T("Length", "अवधि"),
    videosNote: T("These videos belong to the channels that published them. Nothing is loaded from YouTube until you press play. To ask for a change or a removal, write to", "यी भिडियो प्रकाशक च्यानलका हुन्। प्ले थिच्नुभन्दा अघि युट्युबबाट केही पनि लोड हुँदैन। कुनै परिवर्तन वा हटाउन अनुरोध गर्न यहाँ लेख्नुहोस्:"),
    recentHeading: T("Recent writing and talks", "हालका लेख र वार्ता"),
    allTalks: T("All talks and interviews", "सबै भेटवार्ता र वार्ता"),
    /* gallery */
    openImage: T("Open image", "तस्बिर खोल्नुहोस्"),
    closeImage: T("Close", "बन्द गर्नुहोस्"),
    prevImage: T("Previous image", "अघिल्लो तस्बिर"),
    nextImage: T("Next image", "अर्को तस्बिर"),
    imageCounter: T("{i} of {n}", "{n} मध्ये {i}"),
    photoCreditLabel: T("Photo", "तस्बिर"),
    /* contact */
    emailLabel: T("Email", "इमेल"),
    writeEmail: T("Write an email", "इमेल लेख्नुहोस्"),
    copyEmail: T("Copy address", "ठेगाना प्रतिलिपि गर्नुहोस्"),
    copied: T("Address copied", "ठेगाना प्रतिलिपि भयो"),
    notFoundLinks: T("Go to", "जानुहोस्"),
    noscript: T("Some features, such as the filter on the books page and the copy button, need JavaScript. All content is readable without it.", "पुस्तक पृष्ठको फिल्टर र प्रतिलिपि बटनजस्ता केही सुविधालाई जाभास्क्रिप्ट चाहिन्छ। सबै सामग्री त्यसबिना पनि पढ्न सकिन्छ।")
  },

  /* ------------------------------------------------------------------ home */
  home: {
    eyebrow: T("Historian · Researcher · Journalist · Author", "इतिहासकार · अनुसन्धानकर्ता · पत्रकार · लेखक"),
    subhead: T(
      "Associate Professor of History at Tribhuvan University. He writes on Madhesh and Nepal's history, archives and manuscripts, journalism, politics and local government, and development.",
      "त्रिभुवन विश्वविद्यालयमा इतिहासका सहप्राध्यापक। उनी मधेश र नेपालको इतिहास, अभिलेख र पाण्डुलिपि, पत्रकारिता, राजनीति र स्थानीय सरकार तथा विकासबारे लेख्छन्।"),
    primaryCta: { label: T("Explore the books", "पुस्तक हेर्नुहोस्"), link: "page:books" },
    secondaryCta: { label: T("About Dr. Mishra", "परिचय पढ्नुहोस्"), link: "page:about" },
    featuredBookSlug: "harkabad",
    featuredHook: T(
      "Dr. Mishra's flagship book. It is available in Nepali, Maithili and Nepal Bhasa editions, and a Chinese edition is in preparation.",
      "डा. मिश्रको प्रमुख पुस्तक। यो नेपाली, मैथिली र नेपालभाषा संस्करणमा उपलब्ध छ भने चिनियाँ संस्करण तयारीमा छ।"),
    // Slugs of the books shown in the strip under the featured book (first 4 are used).
    bookStrip: ["modern-history-of-the-world", "archival-science-manuscriptology", "nepali-samajbad", "samachar"],
    themesLead: T("Five fields, one habit: looking closely at sources, places and people.", "पाँच क्षेत्र, एउटै बानी: स्रोत, ठाउँ र मानिसलाई नजिकबाट हेर्ने।"),
    awardsLead: T("Three journalism awards, from 2060 to 2070 B.S.", "वि.सं. २०६० देखि २०७० सम्म तीन पत्रकारिता पुरस्कार।"),
    researchLead: T("Studies for the National Planning Commission, ActionAid Nepal, Save the Children and the Nepal Madhes Foundation, among others.", "राष्ट्रिय योजना आयोग, एक्सनएड नेपाल, सेभ द चिल्ड्रेन र नेपाल मधेश फाउन्डेसनलगायत संस्थाका लागि गरिएका अध्ययन।"),
    // ids from work.research groups
    researchPicks: ["sunsari-morang", "madhes-sources", "volunteerism-thought", "siraha-change"]
  },

  /* ------------------------------------------------------------------ about */
  about: {
    portrait: {
      src: "assets/img/portrait.jpg", width: 682, height: 853,
      alt: T("Portrait of Dr. Vijay Prasad Mishra", "डा. विजय प्रसाद मिश्रको तस्बिर"),
      credit: null // optional T("...", "...")
    },
    shortBio: T(
      "Dr. Vijay Prasad Mishra is a historian, researcher, journalist and author. He is Associate Professor at the Central Department of History, Tribhuvan University, and holds a Ph.D. in History on the Madhesh Movement in Nepal. Alongside teaching he worked as a reporter and editor, and he has trained journalists, volunteers and activists in more than 50 districts.",
      "डा. विजय प्रसाद मिश्र इतिहासका अध्यापक, अनुसन्धानकर्ता, पत्रकार र लेखक हुन्। उनी त्रिभुवन विश्वविद्यालयको इतिहास केन्द्रीय विभागमा सहप्राध्यापक हुन् र नेपालको मधेश आन्दोलनबारे इतिहासमा विद्यावारिधि गरेका छन्। अध्यापनसँगै उनले पत्रकार र सम्पादकका रूपमा काम गरे, र ५० भन्दा बढी जिल्लामा पत्रकार, स्वयंसेवक तथा अभियन्तालाई प्रशिक्षण दिए।"),
    longBio: [
      T("He was born in 2025 B.S. (1968) in Simaltoki village of Vishnupur Katti, in Siraha district, and now lives in Lalitpur. After school at Bastipur Secondary School in Siraha he studied Humanities, took his M.A. in History at Tribhuvan University in 2049 B.S., and completed his Ph.D. in History in 2074 B.S. with a thesis on the Madhesh Movement in Nepal.",
        "उनको जन्म वि.सं. २०२५ (सन् १९६८) मा सिरहा जिल्लाको विष्णुपुर कट्टी, सिमलटोकी गाउँमा भएको हो। हाल उनी ललितपुरमा बस्छन्। सिरहाको बस्तीपुर माध्यमिक विद्यालयमा पढेपछि उनले मानविकी विषयमा अध्ययन गरे, वि.सं. २०४९ मा त्रिभुवन विश्वविद्यालयबाट इतिहासमा एम.ए. गरे, र वि.सं. २०७४ मा नेपालको मधेश आन्दोलनबारे शोध गरेर इतिहासमा विद्यावारिधि पूरा गरे।"),
      T("He began teaching in 2050 B.S. at J.S. Murarka Campus in Lahan. He then taught at Surya Narayan Satya Narayan Morbaita Yadav Multiple Campus in Siraha, at Mahendra Morang Adarsha Multiple Campus in Biratnagar, and at Patan Multiple Campus in Lalitpur. He is now Associate Professor at the Central Department of History, Tribhuvan University, Kirtipur.",
        "उनले वि.सं. २०५० मा लहानको जे.एस. मुरारका क्याम्पसबाट अध्यापन सुरु गरे। त्यसपछि सिरहाको सूर्यनारायण सत्यनारायण मोरबैता यादव बहुमुखी क्याम्पस, विराटनगरको महेन्द्र मोरङ आदर्श बहुमुखी क्याम्पस र ललितपुरको पाटन बहुमुखी क्याम्पसमा पढाए। हाल उनी त्रिभुवन विश्वविद्यालय, कीर्तिपुरको इतिहास केन्द्रीय विभागमा सहप्राध्यापक छन्।"),
      T("His research returns often to Madhesh. He has studied social relations in Sunsari and Morang after the Madhesh Movement, the state of volunteering in Nepal, and the sources of Madhes and the capacity of its people. He has also carried out impact studies and evaluations of development programmes for organisations such as ActionAid Nepal and Save the Children, and has presented papers on Madhesh and Dalit issues at Martin Chautari and elsewhere.",
        "उनको अनुसन्धान बारम्बार मधेशतिर फर्कन्छ। उनले मधेश आन्दोलनपछि सुनसरी र मोरङमा सामाजिक सम्बन्ध, नेपालमा स्वयंसेवाको अवस्था, तथा मधेशका स्रोत र मधेशीको क्षमताबारे अध्ययन गरेका छन्। एक्सनएड नेपाल र सेभ द चिल्ड्रेनजस्ता संस्थाका लागि विकास कार्यक्रमको प्रभाव अध्ययन र मूल्याङ्कन पनि गरेका छन्, र मार्टिन चौतारीलगायत ठाउँमा मधेश र दलितसम्बन्धी शोधपत्र प्रस्तुत गरेका छन्।"),
      T("Journalism has been the other half of his working life. He reported for Kantipur Publications in Siraha, edited the weekly Nawa Jagriti from Lahan from 2049 B.S. until 2072 B.S., and led the Siraha chapter of the Federation of Nepali Journalists. He took part in a two-year training-of-trainers programme run by the Nepal Press Institute and the Danish School of Journalism, and has trained journalists in more than 50 districts. He has received three journalism awards.",
        "पत्रकारिता उनको कार्यजीवनको अर्को आधा भाग हो। उनले सिरहामा कान्तिपुर पब्लिकेशन्सका लागि समाचार सङ्कलन गरे, वि.सं. २०४९ देखि २०७२ सम्म लहानबाट प्रकाशित नव जागृति साप्ताहिकको सम्पादन गरे, र नेपाल पत्रकार महासङ्घको सिरहा शाखाको नेतृत्व गरे। नेपाल प्रेस इन्स्टिच्युट र डेनिस स्कूल अफ जर्नालिजमले सञ्चालन गरेको दुई वर्षे प्रशिक्षक प्रशिक्षण कार्यक्रममा उनी सहभागी भए, र ५० भन्दा बढी जिल्लामा पत्रकारलाई तालिम दिए। उनले पत्रकारिताका तीन पुरस्कार पाएका छन्।"),
      T("He has written research papers for journals and the books listed on this site. His book Harkabad is available in Nepali, Maithili and Nepal Bhasa editions, and a Chinese edition is in preparation. He works in Nepali, Maithili and English.",
        "उनले जर्नलका लागि अनुसन्धानात्मक लेख र यस वेबसाइटमा सूचीबद्ध पुस्तक लेखेका छन्। उनको पुस्तक हर्कवाद नेपाली, मैथिली र नेपालभाषा संस्करणमा उपलब्ध छ भने चिनियाँ संस्करण तयारीमा छ। उनी नेपाली, मैथिली र अङ्ग्रेजी भाषामा काम गर्छन्।")
    ],
    quickFacts: [
      { label: T("Position", "पद"), value: T("Associate Professor of History, Tribhuvan University", "सहप्राध्यापक, इतिहास, त्रिभुवन विश्वविद्यालय") },
      { label: T("Doctorate", "विद्यावारिधि"), value: T("Ph.D. in History, 2074 B.S.: the Madhesh Movement in Nepal", "इतिहासमा, वि.सं. २०७४: नेपालको मधेश आन्दोलन") },
      { label: T("Born", "जन्म"), value: T("2025 B.S. (1968), Siraha", "वि.सं. २०२५ (सन् १९६८), सिरहा") },
      { label: T("Lives in", "बसोबास"), value: T("Lalitpur", "ललितपुर") },
      { label: T("Works in", "कामको भाषा"), value: T("Nepali, Maithili, English", "नेपाली, मैथिली, अङ्ग्रेजी") },
      { label: T("Awards", "पुरस्कार"), value: T("Three journalism awards", "पत्रकारिताका तीन पुरस्कार") },
      { label: T("Training", "प्रशिक्षण"), value: T("Trainer in more than 50 districts", "५० भन्दा बढी जिल्लामा प्रशिक्षक") }
    ],
    // when: { bs: 2049 } | { bs: [2050, 2054] } | { bs: [2074, "present"] } | { text: T(..) }.  kind: life | education | teaching | journalism | award
    timeline: [
      { when: { bs: 2025 }, kind: "life", text: T("Born in Simaltoki village, Vishnupur Katti, Siraha district.", "सिरहा जिल्लाको विष्णुपुर कट्टी, सिमलटोकी गाउँमा जन्म।") },
      { when: { text: T("School", "विद्यालय") }, kind: "education", text: T("School education at Bastipur Secondary School, Siraha.", "सिरहाको बस्तीपुर माध्यमिक विद्यालयमा विद्यालय शिक्षा।") },
      { when: { bs: 2044 }, kind: "education", text: T("Intermediate (PCL) in Humanities.", "मानविकीमा प्रमाणपत्र तह (पीसीएल)।") },
      { when: { bs: 2046 }, kind: "education", text: T("Bachelor's degree in Humanities.", "मानविकीमा स्नातक तह।") },
      { when: { bs: 2049 }, kind: "education", text: T("M.A. in History, Tribhuvan University.", "त्रिभुवन विश्वविद्यालयबाट इतिहासमा एम.ए.।") },
      { when: { bs: [2049, 2072] }, kind: "journalism", text: T("Editor of the weekly Nawa Jagriti, Lahan, Siraha, from 2 Magh 2049.", "लहान, सिरहाबाट प्रकाशित नव जागृति साप्ताहिकको सम्पादक (२०४९ माघ २ देखि)।") },
      { when: { bs: [2050, 2054] }, kind: "teaching", text: T("Assistant Lecturer, J.S. Murarka Campus, Lahan.", "सहायक लेक्चरर, जे.एस. मुरारका क्याम्पस, लहान।") },
      { when: { bs: [2054, 2061] }, kind: "teaching", text: T("Lecturer, Surya Narayan Satya Narayan Morbaita Yadav Multiple Campus, Siraha.", "लेक्चरर, सूर्यनारायण सत्यनारायण मोरबैता यादव बहुमुखी क्याम्पस, सिरहा।") },
      { when: { bs: [2054, 2061] }, kind: "journalism", text: T("Reporter for Kantipur Publications in Siraha.", "सिरहामा कान्तिपुर पब्लिकेशन्सका पत्रकार।") },
      { when: { bs: [2054, 2058] }, kind: "journalism", text: T("District President, Federation of Nepali Journalists, Siraha.", "नेपाल पत्रकार महासङ्घ, सिरहाको जिल्ला सभापति।") },
      { when: { bs: 2060 }, kind: "award", text: T("Sagarmatha Prahari Patrakarita Purskar.", "सगरमाथा प्रहरी पत्रकारिता पुरस्कार।") },
      { when: { bs: [2061, 2074] }, kind: "teaching", text: T("Lecturer, Mahendra Morang Adarsha Multiple Campus, Biratnagar.", "लेक्चरर, महेन्द्र मोरङ आदर्श बहुमुखी क्याम्पस, विराटनगर।") },
      { when: { bs: 2064 }, kind: "award", text: T("Khileshwari Patrakarita Purskar.", "खिलेश्वरी पत्रकारिता पुरस्कार।") },
      { when: { bs: 2070 }, kind: "award", text: T("Subas Darlan Jagaran Rastriya Patrakarita Purskar.", "सुवास दर्लन जागरण राष्ट्रिय पत्रकारिता पुरस्कार।") },
      { when: { bs: 2074 }, kind: "education", text: T("Ph.D. in History, Tribhuvan University: the Madhesh Movement in Nepal.", "त्रिभुवन विश्वविद्यालयबाट इतिहासमा विद्यावारिधि: नेपालको मधेश आन्दोलन।") },
      { when: { bs: [2074, 2080] }, kind: "teaching", text: T("Lecturer, Patan Multiple Campus, Lalitpur (until Kartik 2080).", "लेक्चरर, पाटन बहुमुखी क्याम्पस, ललितपुर (२०८० कात्तिकसम्म)।") },
      { when: { text: T("Now", "हाल") }, kind: "teaching", text: T("Associate Professor, Central Department of History, Tribhuvan University, Kirtipur.", "सहप्राध्यापक, इतिहास केन्द्रीय विभाग, त्रिभुवन विश्वविद्यालय, कीर्तिपुर।") }
    ]
  },

  /* ------------------------------------------------------------------ books */
  // The four fields. `tone` picks the cover colour (CSS classes tone-1..tone-4).
  genres: [
    { id: "journalism", tone: 1, label: T("Journalism and media", "पत्रकारिता र सञ्चार"), short: T("Journalism", "पत्रकारिता") },
    { id: "history", tone: 2, label: T("History and archives", "इतिहास र अभिलेख"), short: T("History", "इतिहास") },
    { id: "politics", tone: 3, label: T("Politics and society", "राजनीति र समाज"), short: T("Politics", "राजनीति") },
    { id: "development", tone: 4, label: T("Development and training", "विकास र प्रशिक्षण"), short: T("Development", "विकास") }
  ],

  // ADD A BOOK: copy one block, give it a new unique `slug`, and fill only what you know.
  // Optional fields (shown only when present): cover ("assets/img/books/x.jpg"), year, publisher, pages, language,
  // isbn, blurb [T,..], excerpt [T,..], pdf ("assets/files/x.pdf" or a URL), links [{label:T, href}],
  // translations [T,..], inPreparation [T,..].  Order here is the order on the site; the CV order is not chronological.
  books: [
    {
      slug: "harkabad", genre: "politics", featured: true,
      title: T("Harkabad (Harkaism)", "हर्कवाद"),
      summary: T("Dr. Mishra's flagship book.", "डा. मिश्रको प्रमुख पुस्तक।"),
      translations: [T("Nepali", "नेपाली"), T("Maithili", "मैथिली"), T("Nepal Bhasa", "नेपालभाषा")],
      inPreparation: [T("Chinese", "चिनियाँ")]
    },
    {
      slug: "bhumi-pariwesh-siraha", genre: "development",
      title: T("Bhumi Pariwesh, Siraha", "भूमि परिवेश, सिरहा"),
      summary: T("A book on the land and environment of Siraha, written for the District Land Rights Forum, Siraha.", "सिरहाको भूमि र परिवेशबारे जिल्ला भूमि अधिकार मञ्च, सिरहाका लागि तयार गरिएको पुस्तक।")
    },
    {
      slug: "samachar", genre: "journalism",
      title: T("Samachar (News)", "समाचार"),
      summary: T("A book on news and journalism.", "समाचार र पत्रकारिताबारे पुस्तक।")
    },
    {
      slug: "nepali-samajbad", genre: "politics",
      title: T("Nepali Samajbad (Nepali Socialism)", "नेपाली समाजवाद"),
      summary: T("A book on socialism in Nepali politics.", "नेपाली राजनीतिमा समाजवादबारे पुस्तक।")
    },
    {
      slug: "adolescent-development-two-decades", genre: "development",
      title: T("Two Decades of Adolescent Development and Community Mobilisation", "किशोर किशोरी विकास र समुदाय परिचालनको दुई दशक"),
      summary: T("On adolescent development and community mobilisation in Siraha, with Save the Children and partner organisations.", "सिरहामा किशोर किशोरी विकास र समुदाय परिचालनबारे, सेभ द चिल्ड्रेन र साझेदार संस्थासँगको कामका आधारमा।")
    },
    {
      slug: "monarchy-101-reasons", genre: "politics",
      title: T("101 Reasons the Monarchy Could Return", "राजतन्त्र फर्किन सक्ने १०१ कारणहरु"),
      summary: T("A political book that sets out 101 reasons why the monarchy could return in Nepal.", "नेपालमा राजतन्त्र फर्किन सक्ने १०१ कारण प्रस्तुत गर्ने राजनीतिक पुस्तक।")
    },
    {
      slug: "livelihood-programme-decade", genre: "development",
      title: T("A Decade of the Livelihood Programme: Impact and Change", "जीविकोपार्जन कार्यक्रमको एक दशक, प्रभाव र परिवर्तन"),
      summary: T("A look at ten years of a livelihood programme, its impact and the change it brought.", "जीविकोपार्जन कार्यक्रमका दस वर्ष, त्यसको प्रभाव र ल्याएको परिवर्तनबारे अध्ययन।")
    },
    {
      slug: "training-programme-guide", genre: "development",
      title: T("Guide to Training and Programme Management", "तालिम तथा कार्यक्रम सञ्चालन मार्गदर्शन"),
      summary: T("A guide to conducting training and running programmes.", "तालिम र कार्यक्रम सञ्चालन गर्ने तरिकाबारे मार्गदर्शन।")
    },
    {
      slug: "modern-history-of-the-world", genre: "history",
      title: T("Modern History of the World", "विश्वको आधुनिक इतिहास"),
      summary: T("A history of the modern world.", "आधुनिक विश्वको इतिहास।")
    },
    {
      slug: "archival-science-manuscriptology", genre: "history",
      title: T("Archival Science and Manuscriptology", "अभिलेख विज्ञान र पाण्डुलिपिशास्त्र"),
      summary: T("A book on archival science and the study of manuscripts.", "अभिलेख विज्ञान र पाण्डुलिपिको अध्ययनबारे पुस्तक।")
    },
    {
      slug: "bpism-local-government", genre: "politics",
      title: T("BPism for Local Government", "स्थानीय सरकारका लागि बीपीवाद"),
      summary: T("A book on BPism for local governments.", "स्थानीय सरकारका लागि बीपीवादबारे पुस्तक।")
    }
  ],

  /* ------------------------------------------------------------------ themes */
  themes: [
    {
      id: "madhesh-history", title: T("Madhesh and Nepal's history", "मधेश र नेपालको इतिहास"),
      keywords: [T("Madhesh Movement", "मधेश आन्दोलन"), T("Social relations", "सामाजिक सम्बन्ध"), T("Dalit issues", "दलित सवाल"), T("Modern history", "आधुनिक इतिहास")],
      summary: T("His doctoral research examined the Madhesh Movement in Nepal, and later studies looked at what followed it in society.", "उनको विद्यावारिधि अनुसन्धानले नेपालको मधेश आन्दोलनको अध्ययन गर्यो, र पछिका अध्ययनले त्यसपछि समाजमा के भयो भन्नेतिर हेरे।"),
      body: [
        T("History, for Dr. Mishra, begins close to home. His Ph.D. at Tribhuvan University took the Madhesh Movement as its subject, and he has since studied social relations in Sunsari and Morang after the movement, and the sources of Madhes and the capacity of Madhesi people.",
          "डा. मिश्रका लागि इतिहास आफू बसेको ठाउँबाटै सुरु हुन्छ। त्रिभुवन विश्वविद्यालयमा उनको विद्यावारिधिको विषय मधेश आन्दोलन थियो, र त्यसपछि उनले आन्दोलनपछि सुनसरी र मोरङमा सामाजिक सम्बन्ध, तथा मधेशका स्रोत र मधेशीको क्षमताबारे अध्ययन गरेका छन्।"),
        T("He has presented papers on Madhesh and Dalit issues at Martin Chautari and other organisations, and he has written a book on the history of the modern world.",
          "उनले मार्टिन चौतारी र अन्य संस्थामा मधेश र दलित सवालबारे शोधपत्र प्रस्तुत गरेका छन्, र आधुनिक विश्वको इतिहासबारे उनले एउटा पुस्तक पनि लेखेका छन्।")
      ],
      bookSlugs: ["modern-history-of-the-world", "bhumi-pariwesh-siraha"]
    },
    {
      id: "archives-manuscripts", title: T("Archives and manuscripts", "अभिलेख र पाण्डुलिपि"),
      keywords: [T("Archival science", "अभिलेख विज्ञान"), T("Manuscriptology", "पाण्डुलिपिशास्त्र"), T("Primary sources", "प्राथमिक स्रोत")],
      summary: T("Archives and manuscripts are the raw material of history, and he has written a book on how they are studied.", "अभिलेख र पाण्डुलिपि इतिहासका कच्चा सामग्री हुन्, र तिनको अध्ययन कसरी गरिन्छ भन्नेबारे उनले पुस्तक लेखेका छन्।"),
      body: [
        T("Historians depend on documents that someone kept, catalogued or copied by hand. His book Archival Science and Manuscriptology is a work in this field.",
          "इतिहासकारले कसैले जोगाएका, सूचीकरण गरेका वा हातले प्रतिलिपि गरेका कागजातमा भर पर्नुपर्छ। उनको पुस्तक अभिलेख विज्ञान र पाण्डुलिपिशास्त्र यही क्षेत्रको काम हो।")
      ],
      bookSlugs: ["archival-science-manuscriptology"]
    },
    {
      id: "journalism-media", title: T("Journalism and media", "पत्रकारिता र सञ्चार"),
      keywords: [T("News reporting", "समाचार लेखन"), T("Press law", "प्रेस कानुन"), T("Training", "तालिम")],
      summary: T("Reporter, editor and trainer of journalists, with three journalism awards.", "पत्रकार, सम्पादक र पत्रकारका प्रशिक्षक; पत्रकारिताका तीन पुरस्कारका विजेता।"),
      body: [
        T("He reported for Kantipur Publications from Siraha and edited the weekly Nawa Jagriti for more than two decades. His book Samachar is about news itself.",
          "उनले सिरहाबाट कान्तिपुर पब्लिकेशन्सका लागि समाचार लेखे र दुई दशकभन्दा बढी समय नव जागृति साप्ताहिकको सम्पादन गरे। उनको पुस्तक समाचार समाचारकै बारेमा हो।"),
        T("As a trainer he has taught pro-active news reporting (also in Maithili), feature and election reporting, rural and child journalism and press law. An investigation fellowship in 2013 looked at political killings in Saptari district.",
          "प्रशिक्षकका रूपमा उनले सक्रिय समाचार लेखन (मैथिलीमा समेत), फिचर र निर्वाचन रिपोर्टिङ, ग्रामीण तथा बाल पत्रकारिता र प्रेस कानुन सिकाएका छन्। सन् २०१३ को एउटा अनुसन्धानमूलक फेलोसिपमा उनले सप्तरी जिल्लाका राजनीतिक हत्याको अध्ययन गरे।")
      ],
      bookSlugs: ["samachar", "training-programme-guide"]
    },
    {
      id: "politics-governance", title: T("Politics, governance and local government", "राजनीति, शासन र स्थानीय सरकार"),
      keywords: [T("Nepali socialism", "नेपाली समाजवाद"), T("Local government", "स्थानीय सरकार"), T("Monarchy", "राजतन्त्र"), T("Harkabad", "हर्कवाद")],
      summary: T("Books on political ideas in Nepal, from socialism and the monarchy to BPism for local governments, and Harkabad.", "नेपालका राजनीतिक विचारबारे पुस्तक: समाजवाद र राजतन्त्रदेखि स्थानीय सरकारका लागि बीपीवादसम्म, र हर्कवाद।"),
      body: [
        T("Several of his books address political questions directly: Nepali Samajbad, 101 Reasons the Monarchy Could Return, and BPism for Local Government. His flagship book, Harkabad, is also listed in this field.",
          "उनका केही पुस्तकले राजनीतिक प्रश्नलाई सीधै सम्बोधन गर्छन्: नेपाली समाजवाद, राजतन्त्र फर्किन सक्ने १०१ कारणहरु, र स्थानीय सरकारका लागि बीपीवाद। उनको प्रमुख पुस्तक हर्कवाद पनि यही क्षेत्रमा राखिएको छ।"),
        T("He has also worked on governance in practice: assessing the Minimum Conditions of four village development committees in Morang, and leading training on human rights, democracy and conflict management.",
          "उनले शासनलाई व्यवहारमा पनि हेरेका छन्: मोरङका चार गाउँ विकास समितिको न्यूनतम सर्त मूल्याङ्कन, र मानव अधिकार, लोकतन्त्र तथा द्वन्द्व व्यवस्थापनसम्बन्धी तालिम।")
      ],
      bookSlugs: ["harkabad", "nepali-samajbad", "monarchy-101-reasons", "bpism-local-government"]
    },
    {
      id: "development-research", title: T("Development research and training", "विकास अनुसन्धान र प्रशिक्षण"),
      keywords: [T("Impact studies", "प्रभाव अध्ययन"), T("Volunteerism", "स्वयंसेवा"), T("Adolescents", "किशोर किशोरी"), T("Land rights", "भूमि अधिकार")],
      summary: T("Impact studies, evaluations and training for development organisations.", "विकास संस्थाका लागि गरिएका प्रभाव अध्ययन, मूल्याङ्कन र प्रशिक्षण।"),
      body: [
        T("Dr. Mishra has studied what development programmes actually change. His impact studies cover work by ActionAid Nepal in Sarlahi, Saptari, Parsa and Bara, and by Save the Children in Siraha, and for the National Planning Commission he studied volunteering in Nepal.",
          "विकास कार्यक्रमले साँच्चै के बदल्छ भन्ने डा. मिश्रले अध्ययन गरेका छन्। उनका प्रभाव अध्ययनले सर्लाही, सप्तरी, पर्सा र बाराका एक्सनएड नेपालका काम तथा सिरहाका सेभ द चिल्ड्रेनका काम समेटेका छन्, र राष्ट्रिय योजना आयोगका लागि उनले नेपालमा स्वयंसेवाको अध्ययन गरे।"),
        T("Some of this work became books: Bhumi Pariwesh, Siraha; the two-decade account of adolescent development and community mobilisation; the decade of a livelihood programme; and a guide to training and programme management.",
          "यसमध्ये केही काम पुस्तक बने: भूमि परिवेश, सिरहा; किशोर किशोरी विकास र समुदाय परिचालनको दुई दशक; जीविकोपार्जन कार्यक्रमको एक दशक; र तालिम तथा कार्यक्रम सञ्चालन मार्गदर्शन।")
      ],
      bookSlugs: ["bhumi-pariwesh-siraha", "adolescent-development-two-decades", "livelihood-programme-decade", "training-programme-guide"]
    }
  ],

  /* ------------------------------------------------------------------ work: awards, media, research, training */
  work: {
    // when: { bs: 2070 } | { bs: [a, b] } | { ad: 2013 } | { ad: [2003, 2007] } | { text: T(..) }
    awards: [
      { id: "subas-darlan", when: { bs: 2070 }, name: T("Subas Darlan Jagaran Rastriya Patrakarita Purskar", "सुवास दर्लन जागरण राष्ट्रिय पत्रकारिता पुरस्कार") },
      { id: "khileshwari", when: { bs: 2064 }, name: T("Khileshwari Patrakarita Purskar", "खिलेश्वरी पत्रकारिता पुरस्कार") },
      { id: "sagarmatha-prahari", when: { bs: 2060 }, name: T("Sagarmatha Prahari Patrakarita Purskar", "सगरमाथा प्रहरी पत्रकारिता पुरस्कार") }
    ],
    mediaGroups: [
      {
        id: "newsroom", title: T("Reporting and editing", "समाचार सङ्कलन र सम्पादन"),
        items: [
          { when: { bs: [2049, 2072] }, title: T("Editor, Nawa Jagriti weekly, Lahan, Siraha (from 2 Magh 2049)", "सम्पादक, नव जागृति साप्ताहिक, लहान, सिरहा (२०४९ माघ २ देखि)") },
          { when: { bs: [2054, 2061] }, title: T("Reporter, Kantipur Publications, Siraha (about seven years)", "पत्रकार, कान्तिपुर पब्लिकेशन्स, सिरहा (करिब सात वर्ष)") }
        ]
      },
      {
        id: "organisations", title: T("Roles in media organisations", "सञ्चार संस्थामा भूमिका"),
        items: [
          { when: { bs: [2054, 2058] }, title: T("District President, Federation of Nepali Journalists, Siraha", "जिल्ला सभापति, नेपाल पत्रकार महासङ्घ, सिरहा") },
          { when: { bs: [2062, 2064] }, title: T("Member of the training department, Nepal Press Union; training coordinator in 2064", "नेपाल प्रेस युनियनको तालिम विभागका सदस्य; २०६४ मा तालिम संयोजक") },
          { when: { bs: [2062, 2064] }, title: T("Board member, RMRC, Biratnagar", "सञ्चालक समिति सदस्य, आरएमआरसी, विराटनगर") },
          { when: { bs: [2065, 2071] }, title: T("Media adviser, Biratnagar Eye Hospital (from Kartik 2065)", "सञ्चार सल्लाहकार, विराटनगर आँखा अस्पताल (२०६५ कात्तिकदेखि)") },
          { when: { bs: [2065, 2067] }, title: T("Coordinator, Amnesty International Nepal, Group 11", "संयोजक, एमनेस्टी इन्टरनेशनल नेपाल, समूह ११") }
        ]
      },
      {
        id: "fellowships", title: T("Fellowships and courses", "फेलोसिप र पाठ्यक्रम"),
        items: [
          { when: { text: T("1 Aug to 30 Oct 2013", "सन् २०१३ अगस्ट १ देखि अक्टोबर ३० सम्म") }, title: T("Investigation fellowship on political killings in Saptari district, Khoj Patrakarita Kendra", "सप्तरी जिल्लाका राजनीतिक हत्याबारे अनुसन्धानमूलक फेलोसिप, खोज पत्रकारिता केन्द्र") },
          { when: { text: T("Feb to Oct 2006", "सन् २००६ फेब्रुअरीदेखि अक्टोबरसम्म") }, title: T("Patrakarita Pathshala journalism course, Khoj Patrakarita Kendra", "पत्रकारिता पाठशाला पाठ्यक्रम, खोज पत्रकारिता केन्द्र") },
          { when: null, title: T("Papers on Madhesh and Dalit issues presented at Martin Chautari and other organisations", "मार्टिन चौतारी र अन्य संस्थामा मधेश र दलित सवालबारे शोधपत्र प्रस्तुति") }
        ]
      }
    ],
    researchGroups: [
      {
        id: "madhesh-society", title: T("Madhesh and society", "मधेश र समाज"),
        items: [
          { id: "sunsari-morang", when: { bs: [2069, 2070] }, title: T("Social relations in Sunsari and Morang after the Madhesh Movement", "मधेश आन्दोलनपछि सुनसरी र मोरङमा सामाजिक सम्बन्ध"), org: T("Nepal Madhes Foundation", "नेपाल मधेश फाउन्डेसन") },
          { id: "madhes-sources", when: { text: T("Asar 2071 B.S.", "वि.सं. २०७१ असार") }, title: T("Sources of Madhes and the capacity of Madhesi people", "मधेशका स्रोत र मधेशीको क्षमता"), org: T("National Planning Commission", "राष्ट्रिय योजना आयोग") }
        ]
      },
      {
        id: "volunteering-governance", title: T("Volunteering and local governance", "स्वयंसेवा र स्थानीय शासन"),
        items: [
          { id: "volunteerism-thought", when: { text: T("Asar 2072 B.S.", "वि.सं. २०७२ असार") }, title: T("Nepali people's thought on volunteerism", "स्वयंसेवाबारे नेपालीको सोचाइ"), org: T("National Planning Commission", "राष्ट्रिय योजना आयोग") },
          { id: "volunteers-situation", when: { text: T("Falgun 2070 B.S.", "वि.सं. २०७० फागुन") }, title: T("Situation of volunteers in Nepal", "नेपालमा स्वयंसेवकको अवस्था"), org: T("National Planning Commission", "राष्ट्रिय योजना आयोग") },
          { id: "minimum-conditions", when: { bs: 2069 }, title: T("Minimum Conditions assessment of four village development committees in Morang: Pokhariya, Bhathigachha, Majhare and Budhnagar", "मोरङका चार गाउँ विकास समिति (पोखरिया, भथिगाछा, मझारे र बुधनगर) को न्यूनतम सर्त मूल्याङ्कन") }
        ]
      },
      {
        id: "actionaid", title: T("Impact studies for ActionAid Nepal", "एक्सनएड नेपालका लागि प्रभाव अध्ययन"),
        items: [
          { when: { text: T("Nov to Dec 2008", "सन् २००८ नोभेम्बर–डिसेम्बर") }, title: T("PRERNA, Sarlahi", "प्रेरणा, सर्लाही") },
          { when: { text: T("Feb to Mar 2008", "सन् २००८ फेब्रुअरी–मार्च") }, title: T("Saraswati Samudayik Bikas Manch, Saptari", "सरस्वती सामुदायिक विकास मञ्च, सप्तरी") },
          { when: { text: T("Sep to Nov 2010", "सन् २०१० सेप्टेम्बर–नोभेम्बर") }, title: T("Dibya Yuba Club and Arunodaya Yuba Club, Parsa", "दिव्य युवा क्लब र अरुणोदय युवा क्लब, पर्सा") },
          { when: { text: T("Sep to Nov 2011", "सन् २०११ सेप्टेम्बर–नोभेम्बर") }, title: T("Local partner NGOs, Bara", "स्थानीय साझेदार गैरसरकारी संस्था, बारा") }
        ]
      },
      {
        id: "save-children", title: T("Impact studies for Save the Children", "सेभ द चिल्ड्रेनका लागि प्रभाव अध्ययन"),
        items: [
          { when: { bs: 2072 }, title: T("Srijana Samudayik Bikas Kendra, Siraha: twenty years of partnership", "सृजना सामुदायिक विकास केन्द्र, सिरहा: बीस वर्षको साझेदारी") },
          { id: "siraha-change", when: { text: T("Oct to Dec 2015", "सन् २०१५ अक्टोबर–डिसेम्बर") }, title: T("Change in Siraha: a decade of adolescent development and community mobilisation with partner NGOs", "सिरहामा परिवर्तन: साझेदार संस्थासँग किशोर किशोरी विकास र समुदाय परिचालनको एक दशक") }
        ]
      },
      {
        id: "monitoring-strategy", title: T("Monitoring, strategy papers and manuals", "अनुगमन, रणनीति पत्र र पुस्तिका"),
        items: [
          { when: { text: T("June 2004", "सन् २००४ जुन") }, title: T("Monitoring and reporting: Udaya Yuba Club and Samaj Kalyan Samiti, Siraha", "अनुगमन तथा प्रतिवेदन: उदय युवा क्लब र समाज कल्याण समिति, सिरहा") },
          { when: null, title: T("Monitoring and reporting on Save the Children partner NGOs in Siraha after the first Madhesh movement", "पहिलो मधेश आन्दोलनपछि सिरहाका सेभ द चिल्ड्रेन साझेदार संस्थाको अनुगमन तथा प्रतिवेदन") },
          { when: null, title: T("Strategy paper for the District Land Rights Forum, Siraha", "जिल्ला भूमि अधिकार मञ्च, सिरहाका लागि रणनीति पत्र") },
          { when: null, title: T("Case-study book for Srijana Samudayik Bikas Kendra", "सृजना सामुदायिक विकास केन्द्रका लागि घटना अध्ययन पुस्तक") },
          { when: null, title: T("Five-year strategy for the Saptari District Child Welfare Committee", "सप्तरी जिल्ला बाल कल्याण समितिका लागि पाँच वर्षे रणनीति") },
          { when: null, title: T("Child Wall Newspaper training manual, for the Nepal Press Institute and Save the Children", "बाल भित्ते पत्रिका तालिम पुस्तिका, नेपाल प्रेस इन्स्टिच्युट र सेभ द चिल्ड्रेनका लागि") }
        ]
      }
    ],
    training: {
      districts: 50,
      received: [
        { when: { ad: [2003, 2007] }, title: T("Journalism training of trainers", "पत्रकारिता प्रशिक्षक प्रशिक्षण"), org: T("Danish School of Journalism and Nepal Press Institute", "डेनिस स्कूल अफ जर्नालिजम र नेपाल प्रेस इन्स्टिच्युट") },
        { when: { text: T("Aug 2002", "सन् २००२ अगस्ट") }, title: T("Peace journalism training of trainers", "शान्ति पत्रकारिता प्रशिक्षक प्रशिक्षण"), org: T("GTZ and Nepal Press Institute; trainers Annabel McGoldrick and Jake Lynch", "जीटीजेड र नेपाल प्रेस इन्स्टिच्युट; प्रशिक्षक एनाबेल म्याकगोल्डरिक र जेक लिन्च") },
        { when: { ad: 2002 }, title: T("Gender and media training of trainers", "लैङ्गिकता र सञ्चारसम्बन्धी प्रशिक्षक प्रशिक्षण") },
        { when: { ad: 2001 }, title: T("Diploma in training of trainers", "प्रशिक्षक प्रशिक्षणको डिप्लोमा"), org: T("Baltic Media Centre", "बाल्टिक मिडिया सेन्टर") },
        { when: { text: T("Feb 2013", "सन् २०१३ फेब्रुअरी") }, title: T("Training for journalism educators", "पत्रकारिता शिक्षकका लागि प्रशिक्षण"), org: T("UNDP", "यूएनडीपी") },
        { when: { bs: 2064 }, title: T("Election-monitoring master training of trainers", "निर्वाचन अनुगमनसम्बन्धी मास्टर प्रशिक्षक प्रशिक्षण") },
        { when: { ad: 2016 }, title: T("Entrepreneurship development training of trainers", "उद्यमशीलता विकास प्रशिक्षक प्रशिक्षण") }
      ],
      topics: [
        T("Pro-active news reporting, also in Maithili", "सक्रिय समाचार लेखन (मैथिलीमा समेत)"),
        T("Feature and election reporting", "फिचर र निर्वाचन रिपोर्टिङ"),
        T("Rural and child journalism", "ग्रामीण र बाल पत्रकारिता"),
        T("Press law", "प्रेस कानुन"),
        T("Human rights, democracy and conflict management", "मानव अधिकार, लोकतन्त्र र द्वन्द्व व्यवस्थापन"),
        T("Activist and advocacy training, including for landless people", "अभियन्ता र पैरवी तालिम (भूमिहीनका लागि समेत)"),
        T("Writing proposals, reports and case studies", "प्रस्ताव, प्रतिवेदन र घटना अध्ययन लेखन"),
        T("Strategy-paper writing", "रणनीति पत्र लेखन"),
        T("Social audit", "सामाजिक परीक्षण"),
        T("Leadership and advocacy for disaster management", "विपद् व्यवस्थापनका लागि नेतृत्व र पैरवी")
      ],
      places: [T("Janakpur", "जनकपुर"), T("Sarlahi", "सर्लाही"), T("Lahan", "लहान"), T("Damak", "दमक"), T("Palpa", "पाल्पा"), T("Udayapur", "उदयपुर"), T("Dhankuta", "धनकुटा"), T("Saptari", "सप्तरी"), T("Butwal", "बुटवल"), T("Dang", "दाङ"), T("Hetauda", "हेटौँडा"), T("Kailali", "कैलाली"), T("Nuwakot", "नुवाकोट"), T("Biratnagar", "विराटनगर"), T("Nepalganj", "नेपालगञ्ज"), T("Jumla", "जुम्ला"), T("Darchula", "दार्चुला")],
      organisers: [T("Nepal Press Institute", "नेपाल प्रेस इन्स्टिच्युट"), T("Nepal Press Union", "नेपाल प्रेस युनियन"), T("UNDP", "यूएनडीपी"), T("National Planning Commission", "राष्ट्रिय योजना आयोग"), T("Save the Children", "सेभ द चिल्ड्रेन"), T("ActionAid Nepal", "एक्सनएड नेपाल"), T("RMRC", "आरएमआरसी")]
    }
  },

  /* ------------------------------------------------------------------ articles */
  // ADD AN ARTICLE: copy a block below (recipe in data/CONTENT-NOTES.md). Newest first.
  // status: "published" (default) or "hold" (kept here, not built, listed by `node build.js --check`).
  // Required to publish: slug, title, summary, venue, year, url (NepJOL/DOI page). Check-rules: doi must look like 10.xxxx/..., url host must be
  // nepjol.info, doi.org or youtube.com; set verified: true when the name spelling differs or there is a co-author.
  // Optional: kind (article | paper | essay | column), genre (journalism | history | politics | development: colours the card),
  // volume, issue, pages "156-166", issn, doi, date "2022-07-04", publishedAs, citeTitle, lang ("ne" | "en"), themeIds, bookSlug, tags, body, pdf (+ rightsNote).
  articles: [
    {
      slug: "pashupatinath-modern-history", status: "published", verified: true,
      kind: "article", genre: "history", lang: "ne",
      title: T("The Modern-Period History of Pashupatinath", "पशुपतिनाथको आधुनिककालीन इतिहास"),
      citeTitle: "पशुपतिनाथको आधुनिककालीन इतिहास",
      summary: T(
        "Asks how the rulers of modern Nepal treated Pashupatinath as the country's chief deity, and how the Shah rulers saw the temple as their protector. It also covers gifts made to the temple, and how its festivals and riverside ghats are run today by the Pashupati Area Development Trust.",
        "आधुनिक कालका शासकले पशुपतिनाथलाई देशको मुख्य देवता मान्ने गरेको र शाह शासकले मन्दिरलाई आफ्नो रक्षक ठान्ने गरेको सन्दर्भ यस लेखले खोजेको छ। मन्दिरमा भएका दान तथा अहिले पशुपति क्षेत्र विकास कोषले चाडपर्व र घाटको व्यवस्थापन कसरी गर्छ भन्ने विषय पनि यसमा छन्।"),
      venue: T("HISAN: Journal of History Association of Nepal", "हिसान: जर्नल अफ हिस्ट्री एसोसिएसन अफ नेपाल"),
      venueEn: "HISAN: Journal of History Association of Nepal", issn: "2091-2900",
      volume: "11", issue: "1", pages: "156-166", year: 2025,
      doi: "10.3126/hisan.v11i1.92798",
      url: "https://www.nepjol.info/index.php/hisan/article/view/92798",
      publishedAs: "Vijaya Prasad Mishra",
      themeIds: []
    },
    {
      slug: "labchi-buddhist-culture-milarepa", status: "published", verified: true,
      kind: "paper", genre: "history", lang: "ne",
      title: T("Buddhist Culture of the Labchi Area and Milarepa", "लाब्छी क्षेत्रको बौद्ध संस्कृति र मिलारेपा"),
      citeTitle: "लाब्छी क्षेत्रको बौद्ध संस्कृति र मिलारेपा",
      summary: T(
        "Studies how Buddhist religion and culture in the Labchi area of northern Dolakha took shape after Milarepa came there, using interviews, published works and news reports. It describes his long meditation in the area, the caves known as places of practice, local reverence for him, and the growth of pilgrimage and tourism.",
        "दोलखा उत्तरतर्फको लाब्छी क्षेत्रमा मिलारेपा आएपछि त्यहाँको बौद्ध धर्म र संस्कृति कसरी बन्दै गयो भन्ने कुरा यस लेखले अन्तर्वार्ता, प्रकाशित सामग्री र समाचारका आधारमा अध्ययन गरेको छ। उनले त्यहाँ लामो समय ध्यान गरेको, गुफाहरू साधनास्थलका रूपमा चिनिएको, स्थानीयले उनीप्रति आस्था राख्ने गरेको र तीर्थाटन तथा पर्यटन बढेको विषय यसमा छन्।"),
      venue: T("Journal of Buddhist Studies (T.U.)", "जर्नल अफ बुद्धिस्ट स्टडिज (त्रि.वि.)"),
      venueEn: "Journal of Buddhist Studies (T.U.)", issn: "3021-9973",
      volume: "2", issue: "2", pages: "154-165", year: 2025, date: "2025-09-15",
      doi: "10.3126/jbuddhists.v2i2.84101",
      url: "https://www.nepjol.info/index.php/jbuddhists/article/view/84101",
      // The journal prints the first name as "Bijaya"; Dr. Mishra's name is Vijaya/Vijay. The site says so honestly in the "Published as" row only.
      publishedAs: "Bijaya Prasad Mishra", publishedAsNote: T("as printed in the journal", "जर्नलमा छापिएबमोजिम"), coauthors: ["Kalpana Parajuli"],
      themeIds: []
    },
    {
      slug: "terai-madhesh-term", status: "published", verified: true,
      kind: "paper", genre: "history", lang: "ne",
      title: T("Historical Analysis of the Term Terai Madhesh", "तराई मधेस शब्दको ऐतिहासिक विश्लेषण"),
      citeTitle: "Historical Analysis of the Term Terai Madhesh",
      summary: T(
        "Compares the two names for the plains south of the Churia range, Madhesh and Terai, through the way Nepali dictionaries define them and the way older documents use them. It notes that Madhesh was popularised by the Madhesh movement and is now in official use, while Terai appears in the historical record through the Sugauli Treaty of 1815 and a document of 1816.",
        "चुरे श्रृङ्खलाको दक्षिणका समथर भूभागका दुई नाम, मधेश र तराईलाई नेपाली शब्दकोशले गरेको परिभाषा र पुराना कागजातमा भएको प्रयोगका आधारमा यस लेखले तुलना गर्छ। मधेश शब्द मधेश आन्दोलनपछि चलनचल्तीमा आएको र अहिले आधिकारिक प्रयोगमा रहेको तथा तराई शब्द सन् १८१५ को सुगौली सन्धि र सन् १८१६ को एउटा कागजमार्फत ऐतिहासिक अभिलेखमा देखिएको कुरा यसमा उल्लेख छ।"),
      venue: T("Historical Journal", "हिस्टोरिकल जर्नल"),
      venueEn: "Historical Journal", issn: "2467-9216",
      volume: "13", issue: "1", pages: "57-64", year: 2022, date: "2022-07-04",
      doi: "10.3126/hj.v13i1.46225",
      url: "https://www.nepjol.info/index.php/hj/article/view/46225",
      publishedAs: "Vijaya Prasad Mishra",
      themeIds: ["madhesh-history"]
    }
  ],

  /* ------------------------------------------------------------------ talks and interviews (videos) */
  // ADD A VIDEO: copy a block below (recipe in data/CONTENT-NOTES.md). Newest first. The "Talks and interviews" page and its menu link
  // appear by themselves once at least one video is published.
  // Required: id (slug), youtubeId (11 characters), format ("video" | "short"), title, channel, date "YYYY-MM-DD", duration "m:ss" or "h:mm:ss",
  // summary (one line), kind (news | interview | talk), credit, verified: true (you have watched it and it is him), status.
  // Optional: thumb "assets/img/video/<youtubeId>.jpg" + thumbW + thumbH (a credited still, 9:16 for shorts, 16:9 otherwise; without it a designed poster card is shown), themeIds.
  videos: [
    {
      id: "swatantra-aawaj-interview", status: "published", verified: true,
      youtubeId: "6NEFf7FfXus", format: "video", kind: "interview",
      title: T("Interview with Dr. Vijay Mishra (Swatantra Aawaj)", "डा. विजय मिश्रसँगको अन्तर्वार्ता (स्वतन्त्र आवाज)"),
      channel: T("Swatantra Aawaj", "स्वतन्त्र आवाज"),
      date: "2026-12-13", duration: "25:06",
      summary: T("An interview with Dr. Mishra on the Swatantra Aawaj channel.", "स्वतन्त्र आवाज च्यानलमा प्रसारित डा. मिश्रसँगको अन्तर्वार्ता।"),
      credit: T("Source: Swatantra Aawaj (YouTube)", "स्रोत: स्वतन्त्र आवाज (युट्युब)"),
      themeIds: []
    },
    {
      id: "everest-nepal-army-salute", status: "published", verified: true,
      youtubeId: "qxezRGb6GwU", format: "short", kind: "news",
      title: T("Salute to the Nepali Army: Dr. Vijay Mishra", "नेपाली सेनालाई स्यालुट छ - डा. विजय मिश्र"),
      channel: T("Everest Nepal", "एभरेस्ट नेपाल"),
      date: "2026-08-29", duration: "0:31",
      summary: T("A 31-second news clip from Everest Nepal featuring Dr. Mishra.", "एभरेस्ट नेपालको ३१ सेकेन्डको समाचार क्लिप, जसमा डा. मिश्र सहभागी छन्।"),
      credit: T("Source: Everest Nepal (YouTube)", "स्रोत: एभरेस्ट नेपाल (युट्युब)"),
      themeIds: []
    },
    {
      id: "prime-sambadh-harkabad", status: "published", verified: true,
      youtubeId: "hyIAYtuPO5A", format: "video", kind: "interview",
      title: T("What is Harkabad? Dr. Vijay Mishra (Prime Sambadh)", "के हो हर्कवाद? डा. विजय मिश्र (प्राइम सम्वाद)"),
      channel: T("Prime TV HD", "प्राइम टिभी एचडी"),
      date: "2026-04-26", duration: "31:17",
      summary: T("An interview on Prime Sambadh (Prime TV HD) about Dr. Mishra's book Harkabad.", "प्राइम टिभी एचडीको प्राइम सम्वाद कार्यक्रममा डा. मिश्रको पुस्तक हर्कवादबारे भएको अन्तर्वार्ता।"),
      credit: T("Source: Prime TV HD (YouTube)", "स्रोत: प्राइम टिभी एचडी (युट्युब)"),
      themeIds: ["politics-governance"]
    }
  ],

  /* ------------------------------------------------------------------ gallery (off for now) */
  // ADD PHOTOS: put files in assets/img/gallery/, add items here, and set features.gallery = true.
  // { id: "teaching-1", src: "assets/img/gallery/teaching-1.jpg", width: 1600, height: 1067,
  //   alt: T("Describe the photo", "तस्बिरको वर्णन"), caption: T("Caption", "शीर्षक"), credit: T("Photographer", "फोटोग्राफर") }
  gallery: { items: [] },

  /* ------------------------------------------------------------------ contact */
  contact: {
    topics: [
      {
        id: "research",
        label: T("Research and translation", "अनुसन्धान र अनुवाद"),
        note: T("Questions about his research on Madhesh and Nepal's history, requests to cite or translate his work, and academic collaboration.", "मधेश र नेपालको इतिहाससम्बन्धी अनुसन्धानबारे जिज्ञासा, उनको कामको उद्धरण वा अनुवादको अनुरोध, र शैक्षिक सहकार्य।"),
        subject: T("Research and translation", "अनुसन्धान र अनुवाद")
      },
      {
        id: "media",
        label: T("Media and training", "सञ्चार र प्रशिक्षण"),
        note: T("Interviews, comment on Nepali history and politics, and training in journalism, reporting or programme management.", "अन्तर्वार्ता, नेपालको इतिहास र राजनीतिबारे टिप्पणी, तथा पत्रकारिता, समाचार लेखन वा कार्यक्रम सञ्चालनसम्बन्धी प्रशिक्षण।"),
        subject: T("Media and training", "सञ्चार र प्रशिक्षण")
      },
      {
        id: "books",
        label: T("Book enquiries", "पुस्तकसम्बन्धी जिज्ञासा"),
        note: T("Questions about his books, editions and translations, including Harkabad.", "उनका पुस्तक, संस्करण र अनुवादबारे जिज्ञासा, हर्कवादसमेत।"),
        subject: T("Book enquiry", "पुस्तकसम्बन्धी जिज्ञासा")
      }
    ]
  },

  footer: {
    copyright: T("Dr. Vijay Prasad Mishra. All rights reserved.", "डा. विजय प्रसाद मिश्र। सर्वाधिकार सुरक्षित।")
  }
};
