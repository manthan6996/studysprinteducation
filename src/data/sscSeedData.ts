import type { OfficialBoardPortal, PlatformContent } from "../types/ssc.ts";

export const OFFICIAL_BOARD_PORTALS: OfficialBoardPortal[] = [
  {
    name: "MSBSHSE Official Board",
    badge: "MSBSHSE",
    url: "https://mahahsscboard.in/",
    description: "Official Maharashtra State Board SSC circulars, timetables, and exam notifications."
  },
  {
    name: "eBalbharati Textbooks",
    badge: "eBalbharati",
    url: "https://ebalbharati.in/",
    description: "Official free Class 10 SSC textbook PDFs in English, Marathi, and Hindi mediums."
  },
  {
    name: "SCERT Maharashtra (MAA)",
    badge: "SCERT MAA",
    url: "https://www.maa.ac.in/",
    description: "Question banks, bridge courses, and academic guidance issued by SCERT Maharashtra."
  },
  {
    name: "SSC Board Results",
    badge: "Board Results",
    url: "https://mahresult.nic.in/",
    description: "Official Maharashtra SSC examination result portal."
  }
];

export const INITIAL_PLATFORM_CONTENT: PlatformContent = {
  "subjects": [
    {
      "id": "english",
      "name": "English",
      "nameMr": "इंग्रजी",
      "shortName": "English",
      "mediumNote": "English Medium / Third Language",
      "boardCode": "SSC-01",
      "totalMarks": 100,
      "writtenMarks": 80,
      "internalMarks": 20,
      "accentColor": "#2563EB",
      "description": "Prose comprehension, poetry appreciation, grammar, and formal writing skills.",
      "chapters": [
        {
          "id": "eng-1",
          "subjectId": "english",
          "number": 1,
          "title": "Where the Mind is Without Fear",
          "titleMr": "निर्भय मनाची कविता",
          "difficulty": "Easy",
          "summary": "Rabindranath Tagore’s prayer for a fearless, knowledgeable, and united nation.",
          "summaryMr": "रवींद्रनाथ टागोर यांची निर्भय, ज्ञानसमृद्ध आणि एकसंध देशासाठी प्रार्थना.",
          "keyPoints": [
            "Theme: freedom of thought",
            "Tone: prayerful and hopeful",
            "Rhyme scheme: free verse"
          ],
          "keyPointsMr": [
            "विषय: विचारस्वातंत्र्य",
            "शैली: प्रार्थनापर",
            "यमक: मुक्तछंद"
          ],
          "textbookQA": [
            {
              "question": "What does the poet mean by \"narrow domestic walls\"?",
              "answer": "Divisions of caste, religion, region, and language that separate people.",
              "marks": 2
            }
          ],
          "importantQuestions": [
            "Write an appreciation of \"Where the Mind is Without Fear\"."
          ]
        },
        {
          "id": "eng-2",
          "subjectId": "english",
          "number": 2,
          "title": "The Thief’s Story",
          "titleMr": "चोराची गोष्ट",
          "difficulty": "Easy",
          "summary": "Ruskin Bond’s story about trust, compassion, and personal transformation.",
          "summaryMr": "रस्किन बाँड यांची विश्वास, करुणा आणि परिवर्तनाची कथा.",
          "keyPoints": [
            "Protagonist: Hari Singh",
            "Mentor: Anil",
            "Key lesson: kindness reforms people"
          ],
          "keyPointsMr": [
            "पात्र: हरी सिंग",
            "मार्गदर्शक: अनिल",
            "संदेश: दयाळूपणाने परिवर्तन होते"
          ],
          "textbookQA": [
            {
              "question": "Why did Hari Singh return the money to Anil?",
              "answer": "He realized that losing Anil’s trust and chance at education mattered more than 600 rupees.",
              "marks": 2
            }
          ],
          "importantQuestions": [
            "Character sketch of Anil."
          ]
        },
        {
          "id": "eng-3",
          "subjectId": "english",
          "number": 3,
          "title": "Connecting the Dots",
          "titleMr": "बिंदू जोडताना",
          "difficulty": "Medium",
          "summary": "Three stories from Steve Jobs’ life about curiosity, loss, and perseverance.",
          "summaryMr": "स्टीव्ह जॉब्स यांच्या जीवनातील जिद्द आणि जिज्ञासेवरील तीन प्रसंग.",
          "keyPoints": [
            "Calligraphy course",
            "Love and loss",
            "Stay hungry, stay foolish"
          ],
          "keyPointsMr": [
            "सुलेखन अभ्यासक्रम",
            "जिद्द आणि प्रेम",
            "शिकत राहण्याची वृत्ती"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Explain the meaning of \"You can’t connect the dots looking forward.\""
          ]
        },
        {
          "id": "eng-4",
          "subjectId": "english",
          "number": 4,
          "title": "Grammar & Writing Skills",
          "titleMr": "व्याकरण व लेखन कौशल्य",
          "difficulty": "Medium",
          "summary": "Figures of speech, voice, speech, question tags, letters, and reports.",
          "summaryMr": "अलंकार, प्रयोग, प्रश्नार्थक टॅग, पत्रलेखन आणि अहवाललेखन.",
          "keyPoints": [
            "Active/Passive voice",
            "Question tags",
            "Formal & informal letter format"
          ],
          "keyPointsMr": [
            "प्रयोग बदल",
            "प्रश्नार्थक टॅग",
            "औपचारिक व अनौपचारिक पत्रलेखन"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Write a formal letter requesting library books for SSC preparation."
          ]
        },
        {
          "id": "eng-5",
          "subjectId": "english",
          "number": 5,
          "title": "All the World’s a Stage",
          "titleMr": "जग हे रंगभूमी",
          "difficulty": "Medium",
          "summary": "Shakespeare’s classic metaphor comparing human life to seven dramatic acts.",
          "summaryMr": "शेक्सपियर यांनी मानवी जीवनाची तुलना सात टप्प्यांतील नाटकाशी केली आहे.",
          "keyPoints": [
            "Extended metaphor",
            "Seven ages of man",
            "Blank verse"
          ],
          "keyPointsMr": [
            "रूपक अलंकार",
            "मानवी जीवनाचे सात टप्पे"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "List the seven stages described in the poem."
          ]
        },
        {
          "id": "eng-6",
          "subjectId": "english",
          "number": 6,
          "title": "Unseen Passages & Summary",
          "titleMr": "अपठित उतारा व सारांश लेखन",
          "difficulty": "Easy",
          "summary": "Reading comprehension strategies and concise summary writing for board exams.",
          "summaryMr": "आकलन क्षमता आणि मुद्देसूद सारांश लेखनाचे तंत्र.",
          "keyPoints": [
            "Identify main idea",
            "Give a crisp title",
            "Stick to one-third length"
          ],
          "keyPointsMr": [
            "मुख्य कल्पना ओळखा",
            "योग्य शीर्षक द्या",
            "एक तृतीयांश संक्षेप करा"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Write a summary of an unseen science passage with a suitable title."
          ]
        },
        {
          "id": "eng-7",
          "subjectId": "english",
          "number": 7,
          "title": "Poetic Appreciation Practice",
          "titleMr": "काव्यसौंदर्य व रसग्रहण",
          "difficulty": "Easy",
          "summary": "Structured 5-point format for scoring full marks on poem appreciation.",
          "summaryMr": "कवितेच्या रसग्रहणात पूर्ण गुण मिळवण्यासाठी ५ मुद्द्यांचा आराखडा.",
          "keyPoints": [
            "Title & Poet",
            "Rhyme scheme",
            "Figures of speech",
            "Central idea"
          ],
          "keyPointsMr": [
            "कवितेचे नाव व कवी",
            "यमक योजना",
            "अलंकार",
            "मध्यवर्ती कल्पना"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Prepare appreciation points for any 3 SSC poems."
          ]
        }
      ]
    },
    {
      "id": "marathi",
      "name": "Marathi",
      "nameMr": "मराठी",
      "shortName": "Marathi",
      "mediumNote": "मराठी अक्षरभारती / कुमारभारती",
      "boardCode": "SSC-02",
      "totalMarks": 100,
      "writtenMarks": 80,
      "internalMarks": 20,
      "accentColor": "#7C3AED",
      "description": "गद्य, पद्य, स्थूलवाचन, व्याकरण (समास, प्रयोग) व उपयोजित लेखन.",
      "chapters": [
        {
          "id": "mar-1",
          "subjectId": "marathi",
          "number": 1,
          "title": "Tu Buddhi De (तू बुद्धी दे)",
          "titleMr": "तू बुद्धी दे",
          "difficulty": "Easy",
          "summary": "Prayer asking for wisdom, sensitivity, and courage to help others.",
          "summaryMr": "ज्ञान, संवेदनशीलता आणि मदतीचे धैर्य मागणारी प्रार्थना.",
          "keyPoints": [
            "कवी: गुरु ठाकूर",
            "मूल्ये: करुणा आणि प्रामाणिकपणा"
          ],
          "keyPointsMr": [
            "कवी: गुरु ठाकूर",
            "मूल्ये: करुणा आणि प्रामाणिकपणा"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "कवितेतील प्रार्थनेचा भावार्थ लिहा."
          ]
        },
        {
          "id": "mar-2",
          "subjectId": "marathi",
          "number": 2,
          "title": "Shal (शाल)",
          "titleMr": "शाल",
          "difficulty": "Easy",
          "summary": "Ra. Ga. Jadhav’s reflective essay on warmth, dignity, and compassion.",
          "summaryMr": "रा. ग. जाधव यांचा माणुसकी व संवेदनशीलतेवरील ललित लेख.",
          "keyPoints": [
            "शालीनता आणि आदर",
            "अनुभव कथन"
          ],
          "keyPointsMr": [
            "शालीनता आणि आदर",
            "अनुभव कथन"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "शाल हे सन्मानाचे आणि मायेचे प्रतीक कसे ठरते?"
          ]
        },
        {
          "id": "mar-3",
          "subjectId": "marathi",
          "number": 3,
          "title": "Upas (उपास)",
          "titleMr": "उपास",
          "difficulty": "Medium",
          "summary": "P. L. Deshpande’s humorous narrative about dieting resolutions.",
          "summaryMr": "पु. ल. देशपांडे यांची वजन कमी करण्याच्या संकल्पावरील विनोदी कथा.",
          "keyPoints": [
            "विनोदी शैली",
            "पात्रांची स्वभावचित्रे"
          ],
          "keyPointsMr": [
            "विनोदी शैली",
            "पात्रांची स्वभावचित्रे"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "‘उपास’ पाठातील विनोद निर्मितीची वैशिष्ट्ये स्पष्ट करा."
          ]
        },
        {
          "id": "mar-4",
          "subjectId": "marathi",
          "number": 4,
          "title": "Stulvachan — Mote Kotha (स्थूलवाचन)",
          "titleMr": "स्थूलवाचन — मोठे होत असलेल्या मुलांनो",
          "difficulty": "Medium",
          "summary": "Dr. Anil Kakodkar’s guidance letter encouraging curiosity and hard work.",
          "summaryMr": "डॉ. अनिल काकोडकर यांचे जिद्द आणि संशोधनासाठी प्रेरणादायी पत्र.",
          "keyPoints": [
            "बी.ए.आर.सी. अनुभव",
            "धैर्य आणि नाविन्य"
          ],
          "keyPointsMr": [
            "बी.ए.आर.सी. अनुभव",
            "धैर्य आणि नाविन्य"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "डॉ. काकोडकर यांनी विद्यार्थ्यांना कोणता संदेश दिला आहे?"
          ]
        },
        {
          "id": "mar-5",
          "subjectId": "marathi",
          "number": 5,
          "title": "Vyakaran — Samas & Prayog",
          "titleMr": "व्याकरण — समास, प्रयोग व वाक्यप्रचार",
          "difficulty": "Medium",
          "summary": "Core Marathi grammar rules for SSC Objective Section.",
          "summaryMr": "अव्ययीभाव, तत्पुरुष, द्वंद्व, बहुव्रीही समास आणि वाक्यरूपांतर.",
          "keyPoints": [
            "समास ओळखा",
            "वाक्यप्रचार व वाक्यात उपयोग"
          ],
          "keyPointsMr": [
            "समास ओळखा",
            "वाक्यप्रचार व वाक्यात उपयोग"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "‘आई-वडील’ आणि ‘यथाशक्ती’ या शब्दांचा समास ओळखा."
          ]
        },
        {
          "id": "mar-6",
          "subjectId": "marathi",
          "number": 6,
          "title": "Upayojit Lekhan (उपयोजित लेखन)",
          "titleMr": "उपयोजित लेखन",
          "difficulty": "Easy",
          "summary": "Letter writing, news reports, story writing, and essay structure.",
          "summaryMr": "पत्रलेखन, बातमीलेखन, कथालेखन आणि निबंधलेखन.",
          "keyPoints": [
            "औपचारिक पत्र आराखडा",
            "शीर्षक आणि तात्पर्य"
          ],
          "keyPointsMr": [
            "औपचारिक पत्र आराखडा",
            "शीर्षक आणि तात्पर्य"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "शाळेतील विज्ञान प्रदर्शनाची बातमी तयार करा."
          ]
        }
      ]
    },
    {
      "id": "hindi",
      "name": "Hindi",
      "nameMr": "हिंदी",
      "shortName": "Hindi",
      "mediumNote": "हिंदी लोकभारती",
      "boardCode": "SSC-03",
      "totalMarks": 100,
      "writtenMarks": 80,
      "internalMarks": 20,
      "accentColor": "#0EA5E9",
      "description": "गद्य, पद्य, पूरक पठन, भाषा अध्ययन (व्याकरण) व रचना विभाग.",
      "chapters": [
        {
          "id": "hin-1",
          "subjectId": "hindi",
          "number": 1,
          "title": "Bharat Mahima (भारत महिमा)",
          "titleMr": "भारत महिमा",
          "difficulty": "Easy",
          "summary": "Poem praising India’s cultural heritage and values.",
          "summaryMr": "भारताच्या सांस्कृतिक वारशाचे गौरवगीत.",
          "keyPoints": [
            "कवि: जयशंकर प्रसाद"
          ],
          "keyPointsMr": [
            "कवि: जयशंकर प्रसाद"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "भारत की दो प्रमुख विशेषताएँ लिखिए।"
          ]
        },
        {
          "id": "hin-2",
          "subjectId": "hindi",
          "number": 2,
          "title": "Lakshmi (लक्ष्मी)",
          "titleMr": "लक्ष्मी",
          "difficulty": "Easy",
          "summary": "Story illustrating love and care toward domestic animals.",
          "summaryMr": "प्राणीप्रेम आणि संवेदनशीलतेची कथा.",
          "keyPoints": [
            "करमली आणि लक्ष्मी"
          ],
          "keyPointsMr": [
            "करमली आणि लक्ष्मी"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "लक्ष्मी के प्रति करमली का प्रेम स्पष्ट कीजिए।"
          ]
        },
        {
          "id": "hin-3",
          "subjectId": "hindi",
          "number": 3,
          "title": "Vah Re Humdard (वाह रे! हमदर्द)",
          "titleMr": "वाह रे! हमदर्द",
          "difficulty": "Medium",
          "summary": "Humorous essay on overly enthusiastic hospital visitors.",
          "summaryMr": "व्यंग्यात्मक निबंध.",
          "keyPoints": [
            "हास्य-व्यंग्य शैली"
          ],
          "keyPointsMr": [
            "हास्य-व्यंग्य शैली"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "लेखक ने अस्पताल के अनुभव का वर्णन कैसे किया?"
          ]
        },
        {
          "id": "hin-4",
          "subjectId": "hindi",
          "number": 4,
          "title": "Gadya Aakalan (गद्य आकलन)",
          "titleMr": "गद्य आकलन",
          "difficulty": "Easy",
          "summary": "Framing precise questions based on unseen Hindi passages.",
          "summaryMr": "उताऱ्यावर आधारित अचूक प्रश्ननिर्मिती.",
          "keyPoints": [
            "4 प्रश्न तयार करा"
          ],
          "keyPointsMr": [
            "4 प्रश्न तयार करा"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "दिए गए परिच्छेद पर चार प्रश्न तैयार कीजिए।"
          ]
        },
        {
          "id": "hin-5",
          "subjectId": "hindi",
          "number": 5,
          "title": "Vyakaran — Muhavare & Sandhi",
          "titleMr": "व्याकरण — मुहावरे व संधि",
          "difficulty": "Medium",
          "summary": "Idioms, sentence correction, tense, and sandhi rules.",
          "summaryMr": "मुहावरे, वाक्य शुद्धीकरण व संधी.",
          "keyPoints": [
            "काल परिवर्तन",
            "संधि विच्छेद"
          ],
          "keyPointsMr": [
            "काल परिवर्तन",
            "संधि विच्छेद"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "‘नौ दो ग्यारह होना’ मुहावरे का वाक्य में प्रयोग कीजिए।"
          ]
        },
        {
          "id": "hin-6",
          "subjectId": "hindi",
          "number": 6,
          "title": "Vigyapan Lekhan (विज्ञापन लेखन)",
          "titleMr": "विज्ञापन लेखन",
          "difficulty": "Easy",
          "summary": "Creating crisp, attractive boxed advertisements for SSC exams.",
          "summaryMr": "आकर्षक जाहिरात लेखन.",
          "keyPoints": [
            "शीर्षक, संपर्क, वैशिष्ट्ये"
          ],
          "keyPointsMr": [
            "शीर्षक, संपर्क, वैशिष्ट्ये"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "पुस्तक प्रदर्शनी के लिए आकर्षक विज्ञापन बनाइए।"
          ]
        },
        {
          "id": "hin-7",
          "subjectId": "hindi",
          "number": 7,
          "title": "Patra & Nibandh Lekhan",
          "titleMr": "पत्र व निबंध लेखन",
          "difficulty": "Easy",
          "summary": "Formal letters and structured essays.",
          "summaryMr": "पत्रलेखन आणि निबंधलेखन.",
          "keyPoints": [
            "आराखडा व भाषा"
          ],
          "keyPointsMr": [
            "आराखडा व भाषा"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "‘विज्ञान के चमत्कार’ विषय पर निबंध लिखिए।"
          ]
        }
      ]
    },
    {
      "id": "maths-1",
      "name": "Algebra",
      "nameMr": "बीजगणित (गणित भाग १)",
      "shortName": "Algebra",
      "mediumNote": "Mathematics Part 1",
      "boardCode": "SSC-M1",
      "totalMarks": 50,
      "writtenMarks": 40,
      "internalMarks": 10,
      "accentColor": "#059669",
      "description": "Linear equations, quadratic equations, AP, financial planning, probability, and statistics.",
      "chapters": [
        {
          "id": "m1-1",
          "subjectId": "maths-1",
          "number": 1,
          "title": "Linear Equations in Two Variables",
          "titleMr": "दोन चलांतील रेषीय समीकरणे",
          "difficulty": "Easy",
          "summary": "Elimination, graphical method, and Cramer’s Rule for 2×2 determinants.",
          "summaryMr": "निराकरण पद्धत, आलेख पद्धत आणि क्रेमरची पद्धत.",
          "keyPoints": [
            "D, Dx, Dy formulas",
            "x = Dx/D, y = Dy/D"
          ],
          "keyPointsMr": [
            "निश्चयक पद्धत"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Solve 3x + 2y = 11 and 2x + 3y = 4."
          ]
        },
        {
          "id": "m1-2",
          "subjectId": "maths-1",
          "number": 2,
          "title": "Quadratic Equations",
          "titleMr": "वर्गसमीकरणे",
          "difficulty": "Medium",
          "summary": "Factorization, formula method, discriminant, and nature of roots.",
          "summaryMr": "अवयव पद्धत, सूत्र पद्धत आणि विवेचक.",
          "keyPoints": [
            "Δ = b² − 4ac",
            "α + β = −b/a",
            "αβ = c/a"
          ],
          "keyPointsMr": [
            "Δ = b² − 4ac"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Find the nature of roots of x² + 6x + 9 = 0."
          ]
        },
        {
          "id": "m1-3",
          "subjectId": "maths-1",
          "number": 3,
          "title": "Arithmetic Progression",
          "titleMr": "अंकगणिती श्रेढी",
          "difficulty": "Easy",
          "summary": "Common difference, nth term, and sum of first n terms.",
          "summaryMr": "सामान्य फरक, n वे पद आणि पहिल्या n पदांची बेरीज.",
          "keyPoints": [
            "tₙ = a + (n − 1)d",
            "Sₙ = n/2 [2a + (n − 1)d]"
          ],
          "keyPointsMr": [
            "tₙ आणि Sₙ सूत्रे"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Find the 10th term of AP with a = 5, d = 3."
          ]
        },
        {
          "id": "m1-4",
          "subjectId": "maths-1",
          "number": 4,
          "title": "Financial Planning",
          "titleMr": "अर्थनियोजन",
          "difficulty": "Medium",
          "summary": "GST, tax invoice, CGST/SGST, shares, mutual funds, and brokerage.",
          "summaryMr": "जीएसटी, कर बीजक, शेअर्स आणि म्युच्युअल फंड.",
          "keyPoints": [
            "CGST = SGST = GST/2",
            "ITC = Output tax − Input tax"
          ],
          "keyPointsMr": [
            "जीएसटी आणि इनपुट टॅक्स क्रेडिट"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Calculate payable GST using Input Tax Credit."
          ]
        },
        {
          "id": "m1-5",
          "subjectId": "maths-1",
          "number": 5,
          "title": "Probability",
          "titleMr": "संभाव्यता",
          "difficulty": "Easy",
          "summary": "Sample space, events, and probability of coin, dice, and card trials.",
          "summaryMr": "नमुना अवकाश, घटना आणि संभाव्यता.",
          "keyPoints": [
            "P(A) = n(A)/n(S)",
            "0 ≤ P(A) ≤ 1"
          ],
          "keyPointsMr": [
            "0 ≤ P(A) ≤ 1"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Two dice are rolled. Find the probability of getting a sum of 7."
          ]
        },
        {
          "id": "m1-6",
          "subjectId": "maths-1",
          "number": 6,
          "title": "Statistics",
          "titleMr": "सांख्यिकी",
          "difficulty": "Medium",
          "summary": "Mean, median, mode for grouped data, histogram, and pie diagram.",
          "summaryMr": "मध्य, मध्यक, बहुलक, स्तंभालेख व वृत्तालेख.",
          "keyPoints": [
            "Direct & assumed mean",
            "Central angle = (f / N) × 360°"
          ],
          "keyPointsMr": [
            "केंद्रीय कोन सूत्र"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Draw a pie diagram for the given monthly budget table."
          ]
        },
        {
          "id": "m1-7",
          "subjectId": "maths-1",
          "number": 7,
          "title": "Board Algebra Revision Set",
          "titleMr": "बीजगणित सराव संच",
          "difficulty": "Hard",
          "summary": "Mixed HOTS questions and past SSC board patterns.",
          "summaryMr": "बोर्ड परीक्षेसाठी महत्त्वाचे संमिश्र प्रश्न.",
          "keyPoints": [
            "Word problems",
            "Activity questions"
          ],
          "keyPointsMr": [
            "कृतीयुक्त प्रश्न"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Solve mixed activity-based equations from Algebra Part 1."
          ]
        }
      ]
    },
    {
      "id": "maths-2",
      "name": "Geometry",
      "nameMr": "भूमिती (गणित भाग २)",
      "shortName": "Geometry",
      "mediumNote": "Mathematics Part 2",
      "boardCode": "SSC-M2",
      "totalMarks": 50,
      "writtenMarks": 40,
      "internalMarks": 10,
      "accentColor": "#D97706",
      "description": "Similarity, Pythagoras theorem, circles, constructions, coordinate geometry, trigonometry, and mensuration.",
      "chapters": [
        {
          "id": "m2-1",
          "subjectId": "maths-2",
          "number": 1,
          "title": "Similarity",
          "titleMr": "समरूपता",
          "difficulty": "Medium",
          "summary": "Basic proportionality theorem (BPT), tests of similarity, and area ratios.",
          "summaryMr": "प्रमाणाचे मूलभूत प्रमेय आणि समरूप त्रिकोणांची क्षेत्रफळे.",
          "keyPoints": [
            "A₁/A₂ = s₁²/s₂²",
            "AA, SSS, SAS tests"
          ],
          "keyPointsMr": [
            "क्षेत्रफळांचे गुणोत्तर"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Prove the Basic Proportionality Theorem."
          ]
        },
        {
          "id": "m2-2",
          "subjectId": "maths-2",
          "number": 2,
          "title": "Pythagoras Theorem",
          "titleMr": "पायथागोरसचे प्रमेय",
          "difficulty": "Easy",
          "summary": "Pythagorean triplets, geometric mean property, and Apollonius theorem.",
          "summaryMr": "पायथागोरसची त्रिकुटे व अपोलोनियसचे प्रमेय.",
          "keyPoints": [
            "a² + b² = c²",
            "30-60-90 & 45-45-90 triangles"
          ],
          "keyPointsMr": [
            "30-60-90 गुणधर्म"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "State and prove the Pythagoras Theorem."
          ]
        },
        {
          "id": "m2-3",
          "subjectId": "maths-2",
          "number": 3,
          "title": "Circle",
          "titleMr": "वर्तुळ",
          "difficulty": "Medium",
          "summary": "Tangent theorem, touching circles, inscribed angle, and cyclic quadrilateral.",
          "summaryMr": "स्पर्शिका प्रमेय, अंतर्लिखित कोन व चक्रीय चौकोन.",
          "keyPoints": [
            "Opposite angles sum to 180°",
            "Tangent ⊥ radius"
          ],
          "keyPointsMr": [
            "चक्रीय चौकोनाचे प्रमेय"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Prove that opposite angles of a cyclic quadrilateral are supplementary."
          ]
        },
        {
          "id": "m2-4",
          "subjectId": "maths-2",
          "number": 4,
          "title": "Geometric Constructions",
          "titleMr": "भौमितिक रचना",
          "difficulty": "Easy",
          "summary": "Constructing similar triangles and tangents to a circle.",
          "summaryMr": "समरूप त्रिकोण व वर्तुळास स्पर्शिका काढणे.",
          "keyPoints": [
            "Use sharp pencil & compass",
            "Mark equal arcs"
          ],
          "keyPointsMr": [
            "अचूक आकृती रचना"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Draw two tangents from an external point 7 cm from the centre."
          ]
        },
        {
          "id": "m2-5",
          "subjectId": "maths-2",
          "number": 5,
          "title": "Coordinate Geometry",
          "titleMr": "निर्देशक भूमिती",
          "difficulty": "Easy",
          "summary": "Distance formula, section formula, midpoint, and slope of a line.",
          "summaryMr": "अंतराचे सूत्र, विभाजन सूत्र व रेषेचा चढ.",
          "keyPoints": [
            "d = √((x₂−x₁)² + (y₂−y₁)²)"
          ],
          "keyPointsMr": [
            "अंतर व मध्यबिंदू सूत्र"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Find distance between A(2, 3) and B(6, 6)."
          ]
        },
        {
          "id": "m2-6",
          "subjectId": "maths-2",
          "number": 6,
          "title": "Trigonometry",
          "titleMr": "त्रिकोणमिती",
          "difficulty": "Hard",
          "summary": "Trigonometric identities, standard angles, and heights & distances.",
          "summaryMr": "त्रिकोणमितीय नित्यसमानता व उंची आणि अंतर.",
          "keyPoints": [
            "sin²θ + cos²θ = 1",
            "1 + tan²θ = sec²θ"
          ],
          "keyPointsMr": [
            "नित्यसमानता"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Prove sin²θ + cos²θ = 1."
          ]
        },
        {
          "id": "m2-7",
          "subjectId": "maths-2",
          "number": 7,
          "title": "Mensuration",
          "titleMr": "महत्त्वमापन",
          "difficulty": "Medium",
          "summary": "Surface area and volume of cylinders, cones, spheres, and sectors.",
          "summaryMr": "दंडगोल, शंकू आणि गोलाचे पृष्ठफळ व घनफळ.",
          "keyPoints": [
            "Arc length & sector area"
          ],
          "keyPointsMr": [
            "घनफळ व पृष्ठफळ सूत्रे"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Find the volume of a cone of radius 7 cm and height 12 cm."
          ]
        }
      ]
    },
    {
      "id": "science-1",
      "name": "Science Part 1",
      "nameMr": "विज्ञान आणि तंत्रज्ञान भाग १",
      "shortName": "Science 1",
      "mediumNote": "Physics & Chemistry",
      "boardCode": "SSC-S1",
      "totalMarks": 50,
      "writtenMarks": 40,
      "internalMarks": 10,
      "accentColor": "#4F46E5",
      "description": "Gravitation, periodic classification, chemical reactions, electricity, light, lenses, metallurgy, carbon, and space.",
      "chapters": [
        {
          "id": "s1-1",
          "subjectId": "science-1",
          "number": 1,
          "title": "Gravitation",
          "titleMr": "गुरुत्वाकर्षण",
          "difficulty": "Medium",
          "summary": "Kepler’s laws, Newton’s universal law of gravitation, free fall, and escape velocity.",
          "summaryMr": "केप्लरचे नियम, न्यूटनचा सिद्धांत आणि मुक्त पतन.",
          "keyPoints": [
            "F = G m₁m₂ / d²",
            "G = 6.67 × 10⁻¹¹ N·m²/kg²"
          ],
          "keyPointsMr": [
            "गुरुत्वीय त्वरण g"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "State Kepler’s three laws of planetary motion."
          ]
        },
        {
          "id": "s1-2",
          "subjectId": "science-1",
          "number": 2,
          "title": "Periodic Classification of Elements",
          "titleMr": "मूलद्रव्यांचे आवर्ती वर्गीकरण",
          "difficulty": "Easy",
          "summary": "Dobereiner, Newlands, Mendeleev, and Modern Periodic Table trends.",
          "summaryMr": "मेंडेलीव्ह व आधुनिक आवर्तसारणी.",
          "keyPoints": [
            "Atomic radius & valency trends"
          ],
          "keyPointsMr": [
            "आवर्ती कल"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Compare Mendeleev’s and Modern Periodic Table."
          ]
        },
        {
          "id": "s1-3",
          "subjectId": "science-1",
          "number": 3,
          "title": "Chemical Reactions and Equations",
          "titleMr": "रासायनिक अभिक्रिया व समीकरणे",
          "difficulty": "Easy",
          "summary": "Balancing equations, combination, displacement, redox, and corrosion.",
          "summaryMr": "समीकरणे संतुलन व अभिक्रियांचे प्रकार.",
          "keyPoints": [
            "Oxidation & Reduction"
          ],
          "keyPointsMr": [
            "ऑक्सिडीकरण व क्षपण"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Define redox reaction with an example."
          ]
        },
        {
          "id": "s1-4",
          "subjectId": "science-1",
          "number": 4,
          "title": "Effects of Electric Current",
          "titleMr": "विद्युतधारेचे परिणाम",
          "difficulty": "Hard",
          "summary": "Heating effect, Joule’s law, magnetic field, Fleming’s rules, and motors.",
          "summaryMr": "विद्युतधारेचा औष्णिक व चुंबकीय परिणाम.",
          "keyPoints": [
            "H = I²Rt",
            "Right-hand thumb rule"
          ],
          "keyPointsMr": [
            "फ्लेमिंगचे नियम"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "State Fleming’s left-hand rule."
          ]
        },
        {
          "id": "s1-5",
          "subjectId": "science-1",
          "number": 5,
          "title": "Heat",
          "titleMr": "उष्णता",
          "difficulty": "Medium",
          "summary": "Latent heat, anomalous behaviour of water, dew point, and specific heat.",
          "summaryMr": "अप्रकट उष्मा व पाण्याचे असंगत आचरण.",
          "keyPoints": [
            "Q = m × c × ΔT"
          ],
          "keyPointsMr": [
            "विशिष्ट उष्माधारकता"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Explain anomalous behaviour of water using Hope’s apparatus."
          ]
        },
        {
          "id": "s1-6",
          "subjectId": "science-1",
          "number": 6,
          "title": "Refraction of Light",
          "titleMr": "प्रकाशाचे अपवर्तन",
          "difficulty": "Medium",
          "summary": "Snell’s law, refractive index, twinkling of stars, and dispersion.",
          "summaryMr": "स्नेलचा नियम, अपवर्तनांक व अपस्करण.",
          "keyPoints": [
            "n = sin i / sin r"
          ],
          "keyPointsMr": [
            "अपवर्तनांक सूत्र"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Why do stars twinkle while planets do not?"
          ]
        },
        {
          "id": "s1-7",
          "subjectId": "science-1",
          "number": 7,
          "title": "Lenses",
          "titleMr": "भिंगे व त्यांचे उपयोग",
          "difficulty": "Medium",
          "summary": "Convex/concave lenses, lens formula, power, and vision defects.",
          "summaryMr": "बहिर्वक्र व अंतर्वक्र भिंगे, दृष्टीदोष.",
          "keyPoints": [
            "1/v − 1/u = 1/f",
            "P = 1/f(m)"
          ],
          "keyPointsMr": [
            "भिंगाची शक्ती (डायऑप्टर)"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Distinguish between myopia and hypermetropia."
          ]
        }
      ]
    },
    {
      "id": "science-2",
      "name": "Science Part 2",
      "nameMr": "विज्ञान आणि तंत्रज्ञान भाग २",
      "shortName": "Science 2",
      "mediumNote": "Biology & Environment",
      "boardCode": "SSC-S2",
      "totalMarks": 50,
      "writtenMarks": 40,
      "internalMarks": 10,
      "accentColor": "#0284C7",
      "description": "Heredity, life processes, environmental management, green energy, animal classification, and biotechnology.",
      "chapters": [
        {
          "id": "s2-1",
          "subjectId": "science-2",
          "number": 1,
          "title": "Heredity and Evolution",
          "titleMr": "आनुवंशिकता व उत्क्रांती",
          "difficulty": "Easy",
          "summary": "Transcription, translation, translocation, mutation, and Darwin’s theory.",
          "summaryMr": "प्रतिलेखन, भाषांतरण, उत्परिवर्तन व उत्क्रांती.",
          "keyPoints": [
            "RNA Polymerase",
            "Evidences of evolution"
          ],
          "keyPointsMr": [
            "उत्क्रांतीचे पुरावे"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Define mutation and explain its significance."
          ]
        },
        {
          "id": "s2-2",
          "subjectId": "science-2",
          "number": 2,
          "title": "Life Processes in Living Organisms 1",
          "titleMr": "सजीवांतील जीवनप्रक्रिया भाग १",
          "difficulty": "Medium",
          "summary": "Cellular respiration (38 ATP), mitosis, and meiosis.",
          "summaryMr": "पेशीय श्वसन आणि पेशीविभाजन.",
          "keyPoints": [
            "Glycolysis, Krebs, ETC",
            "38 ATP per glucose"
          ],
          "keyPointsMr": [
            "सूत्री व अर्धसूत्री विभाजन"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Draw neat labeled phases of mitosis."
          ]
        },
        {
          "id": "s2-3",
          "subjectId": "science-2",
          "number": 3,
          "title": "Life Processes in Living Organisms 2",
          "titleMr": "सजीवांतील जीवनप्रक्रिया भाग २",
          "difficulty": "Medium",
          "summary": "Asexual and sexual reproduction in plants and humans.",
          "summaryMr": "अलैंगिक व लैंगिक प्रजनन.",
          "keyPoints": [
            "Pollination & fertilization"
          ],
          "keyPointsMr": [
            "परागीभवन व फलन"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Explain double fertilization in plants."
          ]
        },
        {
          "id": "s2-4",
          "subjectId": "science-2",
          "number": 4,
          "title": "Environmental Management",
          "titleMr": "पर्यावरणीय व्यवस्थापन",
          "difficulty": "Easy",
          "summary": "Ecosystem balance, biodiversity conservation, and sacred groves.",
          "summaryMr": "परिसंस्था संतुलन व जैवविविधता संवर्धन.",
          "keyPoints": [
            "Reduce, Reuse, Recycle"
          ],
          "keyPointsMr": [
            "देवराई आणि संवर्धन"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "How can students contribute to biodiversity conservation?"
          ]
        },
        {
          "id": "s2-5",
          "subjectId": "science-2",
          "number": 5,
          "title": "Towards Green Energy",
          "titleMr": "हरित ऊर्जेच्या दिशेने",
          "difficulty": "Easy",
          "summary": "Thermal, hydro, wind, solar photovoltaic, and nuclear power generation.",
          "summaryMr": "पर्यावरणपूरक ऊर्जा निर्मिती.",
          "keyPoints": [
            "Clean renewable sources"
          ],
          "keyPointsMr": [
            "सौर व पवन ऊर्जा"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Give advantages of solar photovoltaic cells."
          ]
        },
        {
          "id": "s2-6",
          "subjectId": "science-2",
          "number": 6,
          "title": "Animal Classification",
          "titleMr": "प्राण्यांचे वर्गीकरण",
          "difficulty": "Hard",
          "summary": "Non-chordate and chordate phyla characteristics.",
          "summaryMr": "असमपृष्ठरज्जू व समपृष्ठरज्जू प्राणी.",
          "keyPoints": [
            "Symmetry, coelom, segmentation"
          ],
          "keyPointsMr": [
            "वर्गीकरणाचे आधार"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Write four characteristics of Phylum Arthropoda."
          ]
        },
        {
          "id": "s2-7",
          "subjectId": "science-2",
          "number": 7,
          "title": "Introduction to Microbiology",
          "titleMr": "ओळख सूक्ष्मजीवशास्त्राची",
          "difficulty": "Easy",
          "summary": "Dairy products, probiotics, enzymes, and biofuel production.",
          "summaryMr": "उपयुक्त सूक्ष्मजीव व त्यांचे उपयोग.",
          "keyPoints": [
            "Lactobacillus, yeast"
          ],
          "keyPointsMr": [
            "किण्वन प्रक्रिया"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Explain the role of microbes in dairy products."
          ]
        }
      ]
    },
    {
      "id": "history-polsci",
      "name": "History & Political Science",
      "nameMr": "इतिहास व राज्यशास्त्र",
      "shortName": "History",
      "mediumNote": "Social Sciences Paper 1",
      "boardCode": "SSC-HP",
      "totalMarks": 50,
      "writtenMarks": 40,
      "internalMarks": 10,
      "accentColor": "#EC4899",
      "description": "Historiography, Indian history traditions, applied history, Constitution, elections, and democracy.",
      "chapters": [
        {
          "id": "hp-1",
          "subjectId": "history-polsci",
          "number": 1,
          "title": "Historiography: Development in the West",
          "titleMr": "इतिहासलेखन: पाश्चात्त्य परंपरा",
          "difficulty": "Easy",
          "summary": "Voltaire, Descartes, Hegel, Ranke, and Annales School.",
          "summaryMr": "इतिहासलेखनाची आधुनिक परंपरा.",
          "keyPoints": [
            "Voltaire: founder of modern historiography"
          ],
          "keyPointsMr": [
            "व्हॉल्टेअर व आधुनिक इतिहासलेखन"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Explain Voltaire’s contribution to modern historiography."
          ]
        },
        {
          "id": "hp-2",
          "subjectId": "history-polsci",
          "number": 2,
          "title": "Historiography: Indian Tradition",
          "titleMr": "इतिहासलेखन: भारतीय परंपरा",
          "difficulty": "Easy",
          "summary": "Ancient, medieval, and modern Indian historiography.",
          "summaryMr": "भारतीय इतिहासलेखन परंपरा.",
          "keyPoints": [
            "Bakhar, Kalhana’s Rajatarangini"
          ],
          "keyPointsMr": [
            "बखर व राजतरंगिणी"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Write a short note on Bakhar literature."
          ]
        },
        {
          "id": "hp-3",
          "subjectId": "history-polsci",
          "number": 3,
          "title": "Applied History",
          "titleMr": "उपयोजित इतिहास",
          "difficulty": "Easy",
          "summary": "Heritage management, museums, and cultural preservation.",
          "summaryMr": "वारसा जतन आणि उपयोजित इतिहास.",
          "keyPoints": [
            "Tangible & intangible heritage"
          ],
          "keyPointsMr": [
            "मूर्त आणि अमूर्त वारसा"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "How is applied history useful in heritage conservation?"
          ]
        },
        {
          "id": "hp-4",
          "subjectId": "history-polsci",
          "number": 4,
          "title": "Working of the Constitution",
          "titleMr": "संविधानाची वाटचाल",
          "difficulty": "Easy",
          "summary": "Democratic values, social justice, and judicial review.",
          "summaryMr": "लोकशाही, सामाजिक न्याय व न्यायव्यवस्था.",
          "keyPoints": [
            "Right to Information (2005)"
          ],
          "keyPointsMr": [
            "माहितीचा अधिकार"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Explain the significance of the Right to Information Act."
          ]
        },
        {
          "id": "hp-5",
          "subjectId": "history-polsci",
          "number": 5,
          "title": "The Electoral Process",
          "titleMr": "निवडणूक प्रक्रिया",
          "difficulty": "Easy",
          "summary": "Election Commission of India, constituencies, and free elections.",
          "summaryMr": "निवडणूक आयोग आणि स्वतंत्र निवडणुका.",
          "keyPoints": [
            "Article 324",
            "Model Code of Conduct"
          ],
          "keyPointsMr": [
            "आचारसंहिता"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "What are the main functions of the Election Commission?"
          ]
        },
        {
          "id": "hp-6",
          "subjectId": "history-polsci",
          "number": 6,
          "title": "Challenges Faced by Indian Democracy",
          "titleMr": "भारतीय लोकशाहीसमोरील आव्हाने",
          "difficulty": "Medium",
          "summary": "Communalism, corruption, criminalization, and citizen participation.",
          "summaryMr": "लोकशाहीच्या बळकटीकरणातील आव्हाने.",
          "keyPoints": [
            "Active citizenship strengthens democracy"
          ],
          "keyPointsMr": [
            "नागरिकांचा सहभाग"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "What steps can reduce corruption in public life?"
          ]
        }
      ]
    },
    {
      "id": "geography",
      "name": "Geography",
      "nameMr": "भूगोल",
      "shortName": "Geography",
      "mediumNote": "Social Sciences Paper 2 (India & Brazil)",
      "boardCode": "SSC-GE",
      "totalMarks": 50,
      "writtenMarks": 40,
      "internalMarks": 10,
      "accentColor": "#6D28D9",
      "description": "Field visit, location & extent, physiography, climate, vegetation, population, and economy of India & Brazil.",
      "chapters": [
        {
          "id": "geo-1",
          "subjectId": "geography",
          "number": 1,
          "title": "Field Visit",
          "titleMr": "क्षेत्रभेट",
          "difficulty": "Easy",
          "summary": "Preparation, questionnaire, safety precautions, and report writing.",
          "summaryMr": "क्षेत्रभेटीची तयारी आणि अहवाललेखन.",
          "keyPoints": [
            "Carry map, notebook, first aid"
          ],
          "keyPointsMr": [
            "सुरक्षेची काळजी"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "List precautions to take during a geographical field visit."
          ]
        },
        {
          "id": "geo-2",
          "subjectId": "geography",
          "number": 2,
          "title": "Location and Extent",
          "titleMr": "स्थान आणि विस्तार",
          "difficulty": "Easy",
          "summary": "Comparing latitudes, longitudes, capitals, and hemispheres of India & Brazil.",
          "summaryMr": "भारत आणि ब्राझीलचे स्थान व विस्तार.",
          "keyPoints": [
            "Tropic of Cancer crosses India",
            "Equator crosses Brazil"
          ],
          "keyPointsMr": [
            "कर्कवृत्त व विषुववृत्त"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Compare the hemispheric locations of India and Brazil."
          ]
        },
        {
          "id": "geo-3",
          "subjectId": "geography",
          "number": 3,
          "title": "Physiography and Drainage",
          "titleMr": "प्राकृतिक रचना व जलप्रणाली",
          "difficulty": "Medium",
          "summary": "Himalayas, Deccan Plateau, Amazon Basin, and Escarpment.",
          "summaryMr": "हिमालय, पठार, अ‍ॅमेझॉन खोरे.",
          "keyPoints": [
            "Ganga vs Amazon rivers"
          ],
          "keyPointsMr": [
            "गंगा व अ‍ॅमेझॉन नदी"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Give geographical reasons: Himalayan rivers are perennial."
          ]
        },
        {
          "id": "geo-4",
          "subjectId": "geography",
          "number": 4,
          "title": "Climate",
          "titleMr": "हवामान",
          "difficulty": "Medium",
          "summary": "Monsoon in India, Drought Quadrilateral in Brazil, and rainfall patterns.",
          "summaryMr": "मोसमी वारे आणि पर्जन्यमान.",
          "keyPoints": [
            "South-West Monsoon winds"
          ],
          "keyPointsMr": [
            "नैर्ऋत्य मोसमी वारे"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Why does Konkan receive heavy monsoon rainfall?"
          ]
        },
        {
          "id": "geo-5",
          "subjectId": "geography",
          "number": 5,
          "title": "Natural Vegetation and Wildlife",
          "titleMr": "नैसर्गिक वनस्पती व प्राणी",
          "difficulty": "Easy",
          "summary": "Evergreen rainforests, thorny shrubs, and biodiversity.",
          "summaryMr": "सदाहरित वने व वन्यजीव.",
          "keyPoints": [
            "Lungs of the World: Amazon"
          ],
          "keyPointsMr": [
            "अ‍ॅमेझॉनची वने"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Why are evergreen rainforests called the lungs of the world?"
          ]
        },
        {
          "id": "geo-6",
          "subjectId": "geography",
          "number": 6,
          "title": "Population & Economy",
          "titleMr": "लोकसंख्या व अर्थव्यवस्था",
          "difficulty": "Easy",
          "summary": "Settlement patterns, density maps, and primary-tertiary occupations.",
          "summaryMr": "लोकसंख्या घनता व व्यवसाय.",
          "keyPoints": [
            "Mixed economy in both nations"
          ],
          "keyPointsMr": [
            "मिश्र अर्थव्यवस्था"
          ],
          "textbookQA": [],
          "importantQuestions": [
            "Give reasons for sparse population in the Amazon basin."
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "id": "q-alg-1",
      "subjectId": "maths-1",
      "chapterId": "m1-2",
      "chapterTitle": "Quadratic Equations",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Exam-Style",
      "qualityReviewed": true,
      "question": "Find the discriminant Δ of the quadratic equation x² + 6x + 9 = 0.",
      "options": [
        "0",
        "36",
        "72",
        "-36"
      ],
      "correctOptionIndex": 0,
      "solution": "a = 1, b = 6, c = 9. Δ = b² − 4ac = 36 − 36 = 0."
    },
    {
      "id": "q-alg-2",
      "subjectId": "maths-1",
      "chapterId": "m1-3",
      "chapterTitle": "Arithmetic Progression",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Important",
      "qualityReviewed": true,
      "question": "If a = 5 and d = 3 in an Arithmetic Progression, find t₁₀.",
      "options": [
        "30",
        "32",
        "35",
        "27"
      ],
      "correctOptionIndex": 1,
      "solution": "t₁₀ = a + 9d = 5 + 27 = 32."
    },
    {
      "id": "q-alg-3",
      "subjectId": "maths-1",
      "chapterId": "m1-1",
      "chapterTitle": "Linear Equations in Two Variables",
      "difficulty": "Medium",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Application",
      "qualityReviewed": true,
      "question": "If 3x + 2y = 11 and 2x + 3y = 4, what is x + y?",
      "options": [
        "5",
        "3",
        "7",
        "15"
      ],
      "correctOptionIndex": 1,
      "solution": "Adding both gives 5x + 5y = 15, so x + y = 3."
    },
    {
      "id": "q-geom-1",
      "subjectId": "maths-2",
      "chapterId": "m2-1",
      "chapterTitle": "Similarity",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Important",
      "qualityReviewed": true,
      "question": "If ΔABC ~ ΔPQR and AB : PQ = 3 : 5, what is Area(ΔABC) : Area(ΔPQR)?",
      "options": [
        "3 : 5",
        "9 : 25",
        "6 : 10",
        "27 : 125"
      ],
      "correctOptionIndex": 1,
      "solution": "Ratio of areas equals square of corresponding side ratio: 3² : 5² = 9 : 25."
    },
    {
      "id": "q-geom-2",
      "subjectId": "maths-2",
      "chapterId": "m2-2",
      "chapterTitle": "Pythagoras Theorem",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Conceptual",
      "qualityReviewed": true,
      "question": "Which of the following is a Pythagorean triplet?",
      "options": [
        "(4, 6, 8)",
        "(5, 12, 13)",
        "(6, 7, 8)",
        "(7, 20, 25)"
      ],
      "correctOptionIndex": 1,
      "solution": "5² + 12² = 25 + 144 = 169 = 13²."
    },
    {
      "id": "q-geom-3",
      "subjectId": "maths-2",
      "chapterId": "m2-3",
      "chapterTitle": "Circle",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Exam-Style",
      "qualityReviewed": true,
      "question": "Opposite angles of a cyclic quadrilateral are always:",
      "options": [
        "Complementary (90°)",
        "Supplementary (180°)",
        "Equal",
        "Acute"
      ],
      "correctOptionIndex": 1,
      "solution": "By the Cyclic Quadrilateral Theorem, opposite angles add up to 180°."
    },
    {
      "id": "q-sci1-1",
      "subjectId": "science-1",
      "chapterId": "s1-1",
      "chapterTitle": "Gravitation",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Important",
      "qualityReviewed": true,
      "question": "What is the SI unit of the Universal Gravitational Constant G?",
      "options": [
        "N·m²/kg²",
        "N·kg²/m²",
        "m/s²",
        "kg·m/s"
      ],
      "correctOptionIndex": 0,
      "solution": "From F = G m₁m₂ / d², G has SI unit N·m²/kg²."
    },
    {
      "id": "q-sci1-2",
      "subjectId": "science-1",
      "chapterId": "s1-7",
      "chapterTitle": "Lenses",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Application",
      "qualityReviewed": true,
      "question": "A convex lens has focal length +0.25 m. What is its power?",
      "options": [
        "+2 D",
        "+4 D",
        "-4 D",
        "+0.25 D"
      ],
      "correctOptionIndex": 1,
      "solution": "P = 1 / f(m) = 1 / 0.25 = +4 D."
    },
    {
      "id": "q-sci2-1",
      "subjectId": "science-2",
      "chapterId": "s2-2",
      "chapterTitle": "Life Processes in Living Organisms 1",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Exam-Style",
      "qualityReviewed": true,
      "question": "How many ATP molecules are formed by complete aerobic oxidation of one glucose molecule?",
      "options": [
        "2 ATP",
        "18 ATP",
        "38 ATP",
        "4 ATP"
      ],
      "correctOptionIndex": 2,
      "solution": "Glycolysis, Krebs cycle, and ETC yield 38 ATP per glucose molecule."
    },
    {
      "id": "q-eng-1",
      "subjectId": "english",
      "chapterId": "eng-4",
      "chapterTitle": "Grammar & Writing Skills",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Conceptual",
      "qualityReviewed": true,
      "question": "Identify the figure of speech: \"The waves danced happily against the shore.\"",
      "options": [
        "Simile",
        "Personification",
        "Alliteration",
        "Oxymoron"
      ],
      "correctOptionIndex": 1,
      "solution": "Waves are given the human action of dancing happily: Personification."
    },
    {
      "id": "q-mar-1",
      "subjectId": "marathi",
      "chapterId": "mar-5",
      "chapterTitle": "Vyakaran — Samas & Prayog",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Important",
      "qualityReviewed": true,
      "question": "‘आई-वडील’ या सामासिक शब्दाचा समास ओळखा.",
      "options": [
        "तत्पुरुष समास",
        "द्वंद्व समास",
        "अव्ययीभाव समास",
        "बहुव्रीही समास"
      ],
      "correctOptionIndex": 1,
      "solution": "‘आई आणि वडील’ असा विग्रह होत असल्याने हा इतरेतर द्वंद्व समास आहे."
    },
    {
      "id": "q-hin-1",
      "subjectId": "hindi",
      "chapterId": "hin-5",
      "chapterTitle": "Vyakaran — Muhavare & Sandhi",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Important",
      "qualityReviewed": true,
      "question": "‘नौ दो ग्यारह होना’ मुहावरे का सही अर्थ क्या है?",
      "options": [
        "गिनती करना",
        "भाग जाना",
        "एकत्र होना",
        "हार मान लेना"
      ],
      "correctOptionIndex": 1,
      "solution": "इस मुहावरे का अर्थ ‘तेजी से भाग जाना’ होता है।"
    },
    {
      "id": "q-hp-1",
      "subjectId": "history-polsci",
      "chapterId": "hp-1",
      "chapterTitle": "Historiography: Development in the West",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Important",
      "qualityReviewed": true,
      "question": "Who is regarded as the founder of modern historiography?",
      "options": [
        "Herodotus",
        "René Descartes",
        "Voltaire",
        "Georg Hegel"
      ],
      "correctOptionIndex": 2,
      "solution": "Voltaire stressed studying society, economy, and culture alongside chronology."
    },
    {
      "id": "q-geo-1",
      "subjectId": "geography",
      "chapterId": "geo-2",
      "chapterTitle": "Location and Extent",
      "difficulty": "Easy",
      "kind": "mcq",
      "marks": 2,
      "categoryTag": "Exam-Style",
      "qualityReviewed": true,
      "question": "Which major parallel of latitude passes almost centrally through India?",
      "options": [
        "Equator",
        "Tropic of Capricorn",
        "Tropic of Cancer",
        "Arctic Circle"
      ],
      "correctOptionIndex": 2,
      "solution": "The Tropic of Cancer (23°30′ N) crosses near the center of India."
    }
  ],
  "samplePapers": [
    {
      "id": "sp-alg-1",
      "title": "SSC Algebra Mock Paper — Quadratic Equations & AP",
      "subjectId": "maths-1",
      "difficulty": "Medium",
      "durationMinutes": 20,
      "totalMarks": 20,
      "yearLabel": "2026 Board Pattern",
      "description": "High-weightage objective and activity practice set from Algebra Chapters 1–3.",
      "questionIds": [
        "q-alg-1",
        "q-alg-2",
        "q-alg-3"
      ],
      "createdAt": 1765000000000
    },
    {
      "id": "sp-sci1-1",
      "title": "SSC Science Part 1 Quick Revision Paper",
      "subjectId": "science-1",
      "difficulty": "Easy",
      "durationMinutes": 15,
      "totalMarks": 10,
      "yearLabel": "2026 Board Pattern",
      "description": "Gravitation numericals and lens power board-style MCQs.",
      "questionIds": [
        "q-sci1-1",
        "q-sci1-2"
      ],
      "createdAt": 1765000000000
    }
  ],
  "tutorials": [
    {
      "id": "tut-alg-1",
      "subjectId": "maths-1",
      "chapterId": "m1-2",
      "chapterTitle": "2. Quadratic Equations",
      "title": "Quadratic Equations One-Shot Revision (SSC Class 10)",
      "youtubeUrl": "https://www.youtube.com/watch?v=ReaXS5I9PB0",
      "youtubeId": "ReaXS5I9PB0",
      "duration": "45:00",
      "description": "Factorization, completing the square, formula method, and discriminant problems.",
      "createdAt": 1765000000000
    },
    {
      "id": "tut-sci1-1",
      "subjectId": "science-1",
      "chapterId": "s1-1",
      "chapterTitle": "1. Gravitation",
      "title": "Gravitation Complete Chapter Revision (Maharashtra Board)",
      "youtubeUrl": "https://www.youtube.com/watch?v=V50bHyqxqPE",
      "youtubeId": "V50bHyqxqPE",
      "duration": "48:30",
      "description": "Kepler’s laws, universal law of gravitation, free fall, and numericals.",
      "createdAt": 1765000000000
    }
  ],
  "dailyUpdates": {
    "dateLabel": "Daily SSC Briefing",
    "wordOfTheDay": {
      "word": "Persevere",
      "partOfSpeech": "Verb",
      "pronunciation": "/ˌpɜː.sɪˈvɪər/",
      "meaning": "Continue in a course of action even in the face of difficulty.",
      "marathiMeaning": "अडचणी असूनही चिकाटीने प्रयत्न चालू ठेवणे",
      "example": "Consistent students persevere through tough Geometry proofs."
    },
    "scienceFact": {
      "title": "Why stars twinkle in the night sky",
      "detail": "Atmospheric refraction bends starlight continuously through layers of varying density.",
      "sscLink": "Science Part 1 · Ch. 6 Refraction of Light"
    },
    "generalKnowledge": {
      "title": "Maharashtra & India Geography Tip",
      "detail": "The Western Ghats (Sahyadri) trigger heavy orographic rain on the Konkan coast."
    },
    "studyTip": {
      "title": "Use 25-minute focused study sprints",
      "detail": "Log every study sprint in your dashboard to track genuine hours and minutes studied."
    },
    "currentAffairs": [
      {
        "id": "ca-1",
        "title": "SSC Board Practical & Oral Preparation Reminder",
        "summary": "Complete journal diagrams and internal assignments early to secure full internal marks.",
        "category": "Board Exam Prep",
        "date": "Dec 2026"
      }
    ],
    "dailyQuiz": [
      {
        "id": "dq-seed-1",
        "question": "What is the value of Δ for x² + 6x + 9 = 0?",
        "options": [
          "0",
          "9",
          "36",
          "-9"
        ],
        "correctIndex": 0,
        "explanation": "Δ = b² − 4ac = 36 − 36 = 0.",
        "subjectLabel": "Algebra"
      },
      {
        "id": "dq-seed-2",
        "question": "Which winds bring heavy monsoon rain to the Konkan coast?",
        "options": [
          "North-East winds",
          "South-West Monsoon winds",
          "Polar winds",
          "Westerlies"
        ],
        "correctIndex": 1,
        "explanation": "Moisture-laden South-West Monsoon winds hit the Sahyadri range.",
        "subjectLabel": "Geography"
      }
    ]
  },
  "announcements": [
    {
      "id": "ann-1",
      "title": "Welcome to StudySprint SSC Class 10",
      "body": "All 9 subjects, mock tests, daily quizzes, and study planners are open with zero login required.",
      "tag": "Platform Update",
      "date": "Dec 2026"
    }
  ],
  "scheduledDailyQuizzes": [],
  "dailyChallenges": {},
  "mysteryQuestions": [],
  "contentVersion": 2,
  "updatedAt": 1765000000000
};
