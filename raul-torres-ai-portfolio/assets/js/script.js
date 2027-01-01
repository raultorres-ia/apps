// Language copy lives here so the static HTML stays simple to edit.
const translations = {
  en: {
    "nav.skip": "Skip to films",
    "nav.menu": "Menu",
    "nav.awards": "Awards",
    "nav.credentials": "Jury and partners",
    "hero.reel": "Video portfolio",
    "hero.credit": "Frame from",
    "works.series": "Web series",
    "works.shorts": "Short films",
    "film.blocked": "Your browser does not allow the film to play here. You can watch it on YouTube.",
    "film.play": "Watch the film",
    "elevator.nominee1Certificate": "Certificate",
    "film.close": "Close",
    "film.previous": "Previous",
    "film.next": "Next",
    "film.youtube": "Open on YouTube",
    "film.series": "Watch the episodes",
    "film.certificate": "Certificate",
    "buzz.makingOf": "Making of BUZZ",
    "awards.title": "Festival recognition",
    "awards.all": "All",
    "awards.award": "Awards",
    "awards.honorable": "Honorable mentions",
    "awards.nominee": "Nominations",
    "awards.finalist": "Finalist",
    "awards.semifinalist": "Semi-finalist",
    "awards.selection": "Official selection",
    "awards.one.award": "Award",
    "awards.one.honorable": "Honorable mention",
    "awards.one.nominee": "Nomination",
    "awards.one.finalist": "Finalist",
    "awards.one.semifinalist": "Semi-finalist",
    "awards.one.selection": "Official selection",
    "awards.cardOne": "1 award",
    "awards.cardMany": "{n} awards",
    "awards.cardFestivals": "Recognized at festivals",
    "about.more": "Read more about my work",
    "credentials.title": "Jury and partners",
    "credentials.laaimpa": "International jury member, 2026",
    "credentials.dreamina": "Creative Partner Program (CPP)",
    "credentials.kling": "Elite Creators Program",
    "credentials.shoowai": "Founding Creator",
    "credentials.shaike": "Certified Creator",
    "oneTake.description1": "Each episode is a single shot, with no cuts.",
    "oneTake.tech7": "Sound effects by ElevenLabs",
    "works.eyebrow": "WORKS",
    "buzz.title": "BUZZ",
    "buzz.description1": "A mother and her eight-year-old son cross the desert on foot and take shelter in an abandoned factory. A war-horror short with a single whispered line, shot entirely in virtual reality.",
    "buzz.watch": "WATCH VIDEO",
    "buzz.meta.type": "Virtual Production",
    "buzz.meta.duration": "3m 34s",
    "buzz.meta.genre": "War Horror",
    "buzz.meta.year": "2026",
    "buzz.techTitle": "Technologies used",
    "buzz.tech1": "Virtual Production by Blender, Meta Quest 3 & OnSetVR",
    "buzz.tech2": "AI Video Generation Model by Seedance 2.5",
    "buzz.tech3": "Character & Environment Design by GPT 2.6, Seedream 5.5, Nano Banana 2.1 & Ideogram 4.5",
    "buzz.tech4": "AI Generation Platform: Magnific",
    "buzz.tech5": "Sound by ElevenLabs",
    "buzz.tech6": "Editing & Color by DaVinci Resolve",
    "buzz.tech7": "AI Production Assistant: Claude by Anthropic",
    "buzz.creditsTitle": "Credits",
    "buzz.credit1": "A film by Raül Torres",
    "oneTake.title": "ONE TAKE",
    "oneTake.meta.type": "Narrative",
    "oneTake.meta.duration": "30 to 45s per episode",
    "oneTake.meta.genre": "Anthology / Drama",
    "oneTake.meta.year": "2026–2027",
    "oneTake.webseriesLink": "WEB SERIES LINK",
    "oneTake.techTitle": "Technologies used",
    "oneTake.tech1": "Assisted by Claude",
    "oneTake.tech2": "Character & Environment Design by Seedream 5.5 and GPT Image",
    "oneTake.tech3": "3D Blockout & Previsualization by Blender",
    "oneTake.tech4": "Camera operated with OnSetMobile, a tool created by Raül Torres",
    "oneTake.tech5": "AI Video Generation Models by HappyWan and Seedance 2.5",
    "oneTake.tech6": "Editing, Color and Sound Mix by DaVinci Resolve Studio",
    "neverSleepAgain.title": "NEVER SLEEP AGAIN",
    "neverSleepAgain.meta.type": "Narrative",
    "neverSleepAgain.meta.duration": "30s per episode",
    "neverSleepAgain.meta.genre": "Horror / Psychological Thriller",
    "neverSleepAgain.meta.year": "2026",
    "neverSleepAgain.webseriesLink": "WEB SERIES LINK",
    "neverSleepAgain.techTitle": "Technologies used",
    "neverSleepAgain.tech1": "Assisted by Claude Opus 5.5",
    "neverSleepAgain.tech2": "Character & Environment Design by Midjourney 8.2",
    "neverSleepAgain.tech3": "Character & Environment Consistency by GPT Image 2.5",
    "neverSleepAgain.tech4": "3D Blockouts & Previsualization by Blender",
    "neverSleepAgain.tech5": "AI Video Generation Model by Seedance 2.5",
    "neverSleepAgain.tech6": "Music and Sound by ElevenLabs",
    "neverSleepAgain.tech7": "Editing by DaVinci Resolve Studio",
    "meta.title": "Film details",
    "meta.filmType": "Film type",
    "meta.duration": "Duration",
    "meta.genre": "Genre",
    "meta.subGenre": "Sub-Genre",
    "meta.year": "Year",
    "andSpring.meta.type": "Narrative",
    "andSpring.meta.duration": "8m 8s",
    "andSpring.meta.genre": "Dance Drama / Experimental",
    "andSpring.meta.year": "2026",
    "friday.meta.type": "Animation",
    "friday.meta.duration": "2m 12s",
    "friday.meta.genre": "Nostalgic Drama",
    "friday.meta.year": "2026",
    "unfurnished.meta.type": "Narrative",
    "unfurnished.meta.duration": "1m 30s",
    "unfurnished.meta.genre": "Romantic Drama",
    "unfurnished.meta.year": "2026",
    "strange.meta.type": "Narrative",
    "strange.meta.duration": "1m 30s",
    "strange.meta.genre": "Thriller",
    "strange.meta.subGenre": "Suspense",
    "strange.meta.year": "2026",
    "reviver.meta.type": "Narrative",
    "reviver.meta.duration": "1m",
    "reviver.meta.genre": "Drama",
    "reviver.meta.subGenre": "Existential Drama",
    "reviver.meta.year": "2026",
    "elevator.meta.type": "Narrative",
    "elevator.meta.duration": "4m",
    "elevator.meta.genre": "Horror",
    "elevator.meta.subGenre": "Psychological Horror",
    "elevator.meta.year": "2026",
    "project.meta.type": "Narrative",
    "project.meta.duration": "2m",
    "project.meta.genre": "Drama",
    "project.meta.subGenre": "Social Impact",
    "project.meta.year": "2026",
    "nav.home": "Home",
    "nav.about": "About",
    "nav.jury": "Jury Member",
    "nav.works": "Films",
    "nav.partnerships": "Creative Partnerships",
    "nav.platform": "Platform",
    "nav.contact": "Contact",
    "hero.eyebrow": "Raül Torres",
    "hero.title": "Creative Portfolio",
    "hero.subtitle": "AI filmmaker, educator and film festival jury member",
    "hero.cta": "Watch the films",
    "about.eyebrow": "About",
    "about.title": "An Idea. A Story. A New Language.",
    "about.p1": "I am a filmmaker exploring the intersection of <strong>cinema, artificial intelligence, and human creativity</strong>.",
    "about.p2": "My relationship with filmmaking began more than two decades ago, creating <strong>independent, low-budget productions</strong> driven by a conviction that remains at the heart of my work today: <strong>ideas, emotion, and storytelling should always come before technology.</strong>",
    "about.p3": "After years of working with traditional filmmaking and audiovisual creation, generative artificial intelligence has opened a new chapter in that journey. It has given me new creative and production tools to bring to the screen stories, worlds, and images that once could exist only in my imagination.",
    "about.p4": "My work is particularly focused on <strong>visual storytelling, atmosphere, and emotion</strong>. Through my films, I explore themes such as human behavior, loneliness, identity, social disconnection, memory, love, loss, transformation, and the contradictions of contemporary society.",
    "about.p5": "Projects such as <strong>“… and spring”</strong>, one of my most personal and intimate films, reflect this approach by combining visual storytelling, dance, music, symbolism, and emotion to explore human relationships and the process of accepting change and loss.",
    "about.p6": "I am interested in AI not as the source of creativity, but as a tool that can expand the possibilities of filmmaking while remaining in service of a distinctly human vision.",
    "about.p7": "My short films have been <strong>selected, nominated, and awarded at international film festivals</strong>, receiving Best AI Film awards, official selections, nominations, and finalist recognition in international competitions.",
    "about.p8": "Beyond my work as a filmmaker, I am actively involved in the emerging AI filmmaking community as a <strong>Film Festival Jury Member, Dreamina Creative Partner, Kling AI Elite Creator, Shaike Certified Creator, and Founding Creator at Shoowai</strong>.",
    "about.p9": "Alongside my filmmaking practice, I bring more than <strong>20 years of experience in education and teacher training</strong>. This dual perspective allows me not only to create with emerging technologies, but also to research, teach, and critically reflect on how they are transforming creativity, audiovisual language, and the filmmaking process itself.",
    "about.p10": "For me, <strong>AI filmmaking is not about pressing a button and generating content.</strong>",
    "about.p11": "It is about imagining and writing.<br>Directing and making choices.<br>Experimenting and discovering.<br>Editing, sound, rhythm, and silence.<br>Failing, iterating, and starting again.",
    "about.p12": "And, above all, <strong>having something to say.</strong>",
    "about.quote": "\"GenAI tools expire quickly, but storytelling lasts forever\"",
    "about.noteLabel": "Creative Focus",
    "about.note": "Visual storytelling · Human emotion · Social reflection · Atmosphere · Experimental narrative · AI-assisted filmmaking",
    "andSpring.title": "... AND SPRING",
    "andSpring.description1": "Through the body, dance, and the changing seasons, a woman journeys through an emotional landscape in constant transformation. Each season leaves a mark, each movement, a memory. And after winter, spring always returns.",
    "andSpring.watch": "WATCH VIDEO",
    "andSpring.techTitle": "Technologies used",
    "andSpring.tech1": "Assisted by ChatGPT 5.6 Sol",
    "andSpring.tech2": "Character & Environment Design by Midjourney 8.2",
    "andSpring.tech3": "Character & Environment Consistency by GPT Image 2.5",
    "andSpring.tech4": "AI Video Generation Model by Seedance 2.5",
    "andSpring.tech5": "Music by Suno",
    "andSpring.tech6": "Editing by DaVinci Resolve Studio",
    "andSpring.awardsTitle": "AWARDS",
    "andSpring.award1": "Clown International Film Festival 2026 - Paris",
    "andSpring.award2": "Los Angeles Film and Documentary Awards 2026",
    "andSpring.award3": "Hollywood Stage Script Film Competition 2026",
    "andSpring.honorableMentionTitle": "HONORABLE MENTION",
    "andSpring.honorableMention1": "Athens International Monthly Art Film Festival 2026",
    "andSpring.honorableMention2": "Los Angeles Short Film Awards 2026",
    "andSpring.honorableMention3": "Tokyo Film and Screenplay Awards 2026",
    "andSpring.nomineeTitle": "NOMINEE",
    "andSpring.nominee1": "LAAIMPA 2026 - Los Angeles",
    "andSpring.nominee2": "The North Film Festival Madrid 2027 - Spain",
    "andSpring.certificate": "Certificate",
    "andSpring.finalistTitle": "FINALIST",
    "andSpring.finalist1": "Elegant International Film Festival 2026 - India",
    "andSpring.finalist2": "Zeal International Film Festival 2026 - Paris",
    "andSpring.finalist3": "Spring Time International Film Festival 2026 - India",
    "andSpring.officialSelectionTitle": "OFFICIAL SELECTION",
    "andSpring.officialSelection1": "Humro Cinema Film Fest 2026 - Nepal",
    "project.title": "POWER OFF",
    "project.description1": "On one side, a mother and daughter survive war. On the other, they live in peace, unaware. Same moments. Two realities in sync… until everything breaks.",
    "project.watch": "WATCH VIDEO",
    "project.awardsTitle": "Awards",
    "project.award1Text": "LAAIMPA WINNERS APRIL 2026 - Los Angeles",
    "project.award1Certificate": "Certificate",
    "project.award2Text": "Zeal International Film Festival 2026 - Paris",
    "project.award2Certificate": "Certificate",
    "project.award3Text": "Hollywood Hype International Film Festival",
    "project.award3Certificate": "Certificate",
    "project.award4Text": "FilmNest International Film Festival - 2026 - India",
    "project.award4Certificate": "Certificate",
    "project.award5Text": "Script Symphony Award 2026 - India",
    "project.award5Certificate": "Certificate",
    "project.award6": "Berlin Short Film Awards 2026",
    "project.award6Certificate": "Certificate",
    "project.awardInterview": "Watch the POWER OFF interview",
    "project.finalistTitle": "Finalist",
    "project.finalist1": "Finalist AI Movie Awards - Mallorca",
    "project.finalist2": "Quarter-Finalist AI Film Awards INDIA",
    "project.finalist3": "Finalist AI London Film Festival 2026",
    "project.finalist4": "Filmovia International Film Festival 2026 - India",
    "project.finalist5Text": "Humro Cinema Film Fest 2026 - Nepal - Best AI Film",
    "project.finalist5Certificate": "Certificate",
    "project.finalist6Text": "Cinevista Oasis Film Awards 2026 - Best AI Film",
    "project.finalist6Certificate": "Certificate",
    "project.nominationTitle": "NOMINATION",
    "project.nomination1": "BAIFF - Burano Artificial Intelligence Film Festival",
    "project.nomination1Certificate": "Certificate",
    "project.nomination2": "38th Girona Film Festival 2026",
    "project.nomination2Certificate": "Certificate",
    "project.officialSelectionTitle": "OFFICIAL SELECTION",
    "project.officialSelection1": "AI Film Awards & AI Ads Awards in Cannes 2026",
    "project.officialSelection2": "TODO ES PROMPT - Chile",
    "project.officialSelection3": "IA en CORTO - Chile",
    "project.officialSelection4": "ICJ International Film Award - Ukraine",
    "project.officialSelection5": "SEOUL INTERNATIONAL AI Film Festival",
    "project.officialSelection6": "Max Sir International Film Festival 2026 - Ukraine",
    "project.officialSelection7": "AI Film 3 - AI Film and Art Festival Arizona Year III - 2026",
    "project.officialSelection8": "Future Frames: Corfu International AI & Film Fest 2026",
    "project.officialSelection9": "38th Girona Film Festival 2026",
    "project.semiFinalistTitle": "SEMI-FINALIST",
    "project.semiFinalist1": "Cine Vista Oasis Film Awards 2026 - Indonesia",
    "project.platformsTitle": "Platforms where POWER OFF is featured",
    "project.platform1Name": "JAMESDRAKE TV",
    "project.platform1Description": "James Drake TV (JDTV) is a creative platform and YouTube channel focused on the dissemination of art, history, and science through the use of artificial intelligence to create cinematic narratives.",
    "project.platform2Name": "Cinferno",
    "project.platform2Description": "Selected to be part of the showcase of the year's top 100 AI films.",
    "project.culturalRecognitionTitle": "Cultural & Educational Recognition",
    "project.culturalRecognitionFestival": "Max Sir International Film Festival — Ukraine",
    "project.culturalRecognitionCertificate": "Certificate for Significant Cultural Contribution",
    "project.culturalRecognitionDescription1": "<em>POWER OFF</em> was recognized by the Max Sir International Film Festival for its contribution to cinema and its support of the festival’s educational initiative.",
    "project.culturalRecognitionDescription2": "As part of this project, <em>POWER OFF</em> will have the opportunity to be screened within cultural and educational programs across Ukraine, bringing cinema to young audiences in cities, towns, and villages and encouraging critical thinking, creativity, and interest in art and culture.",
    "project.culturalRecognitionLink": "View certificate",
    "project.techTitle": "Technologies used",
    "project.tech1": "Character and Environment Consistency by Nano Banana Pro",
    "project.tech2": "AI Video Generation Model by Kling 3.0",
    "project.tech3": "Sound by ElevenLabs",
    "project.tech4": "Music by Suno AI",
    "project.tech5": "Editing by Filmora 14",
    "friday.title": "FRIDAY",
    "friday.description1": "On an ordinary Friday, a teenager leaves home following an old routine. But something has changed. The streets are still there, the places feel familiar… and yet, things are not the way they used to be.",
    "friday.watch": "WATCH VIDEO",
    "friday.techTitle": "Technologies used",
    "friday.tech1": "Assisted by ChatGPT 5.5",
    "friday.tech2": "Character & Environment Design by Midjourney 8.1",
    "friday.tech3": "Character & Environment Consistency by GPT Image 2.0",
    "friday.tech4": "AI Video Generation Model by Seedance 2.0",
    "friday.tech5": "Music by Suno",
    "friday.tech6": "Editing by DaVinci Resolve",
    "friday.tech7": "Post-Production & Visual Effects by Adobe Photoshop & After Effects",
    "friday.creditsTitle": "Credits",
    "friday.credit1": "Concept, script, & direction: Raül Torres",
    "friday.credit2": "Character & Environment: Jordi Serra",
    "friday.officialSelectionTitle": "OFFICIAL SELECTION",
    "friday.officialSelection1Prefix": "LAAIMPA Los Angeles AI Motion Pictures Awards September 2026",
    "friday.officialSelection1Certificate": "Certificate",
    "unfurnished.title": "UNFURNISHED",
    "unfurnished.description1": "A couple buys an unfurnished apartment to begin a new chapter of their lives together. As the empty space gradually fills with furniture, memories, and everyday objects, the home evolves alongside the life they build within its walls.",
    "unfurnished.watch": "WATCH VIDEO",
    "unfurnished.semiFinalistTitle": "SEMI-FINALIST",
    "unfurnished.semiFinalist1Text": "Zeal International Film Festival 2026 - Paris",
    "unfurnished.semiFinalist1Certificate": "Certificate",
    "unfurnished.techTitle": "Technologies used",
    "unfurnished.tech1": "Assisted by ChatGPT 5.5",
    "unfurnished.tech2": "Character & Environment Consistency by GPT Image 2.0",
    "unfurnished.tech3": "AI Video Generation Model by Seedance 2.0 (Dreamina AI)",
    "unfurnished.tech4": "Editing by DaVinci Resolve",
    "strange.title": "STRANGE",
    "strange.description1": "In an abandoned factory, an unknown presence flees relentlessly to avoid capture. A relentless pursuit where fear and uncertainty shadow every step.",
    "strange.watch": "WATCH VIDEO",
    "strange.techTitle": "Technologies used",
    "strange.tech1": "Assisted by ChatGPT 5.5",
    "strange.tech2": "Character & Environment Design by Midjourney 8.1",
    "strange.tech3": "Character & Environment Consistency by GPT Image 2.0",
    "strange.tech4": "AI Video Generation Model by Seedance 2.0",
    "strange.tech5": "Music by Suno AI",
    "strange.tech6": "Editing by DaVinci Resolve",
    "reviver.title": "REVIVER",
    "reviver.description1": "REVIVEЯ is a reflection on the fragility of human decisions, the weight of fate, and the profound impact of those fleeting moments that can change a life forever.",
    "reviver.description2": "An intimate story about hope, second chances, and the thin line between an ordinary moment and an irreversible turning point.",
    "reviver.watch": "WATCH VIDEO",
    "reviver.techTitle": "Technologies used",
    "reviver.tech1": "Assisted by ChatGPT 5.5",
    "reviver.tech2": "Character & Environment Design by Midjourney 8.1",
    "reviver.tech3": "Character & Environment Consistency by GPT Image 2.0",
    "reviver.tech4": "AI Video Generation Model by Seedance 2.0",
    "reviver.tech5": "Music by Suno AI",
    "reviver.tech6": "Editing by Filmora 14",
    "elevator.title": "ELEVATOR",
    "elevator.description1": "A man enters an old elevator on a rainy night.",
    "elevator.description2": "As it descends, an unsettling sense of strangeness begins to take hold of him.",
    "elevator.description3": "Through silence, lingering glances, and an increasingly oppressive atmosphere, the journey leads him toward a place where nothing is quite as familiar as it seems.",
    "elevator.watch": "WATCH VIDEO",
    "elevator.finalistTitle": "Finalist",
    "elevator.finalist1": "SEOUL INTERNATIONAL AI Film Festival 2026",
    "elevator.finalist2": "Finalist AI London Film Festival 2026",
    "elevator.finalist3Text": "Zeal International Film Festival 2026 - Paris",
    "elevator.finalist3Certificate": "Certificate",
    "elevator.finalist4Text": "FilmNest International Film Festival - 2026",
    "elevator.finalist4Certificate": "Certificate",
    "elevator.finalist5": "Future Frames: Corfu International AI & Film Fest 2026",
    "elevator.finalist6": "Filmovia International Film Festival 2026 - India",
    "elevator.finalist7Text": "Script Symphony Award 2026 - India",
    "elevator.finalist7Certificate": "Certificate",
    "elevator.nomineeTitle": "Nomination",
    "elevator.nominee1Link": "Best Horror",
    "elevator.nominee1Rest": "Best Horror: LAAIMPA JUNE 2026 - Los Angeles",
    "elevator.techTitle": "Technologies used",
    "elevator.tech1": "Assisted by ChatGPT 5.5",
    "elevator.tech2": "Character and Environment Design by Midjourney 8.1",
    "elevator.tech3": "Character and Environment Consistency by GPT Image 2.0",
    "elevator.tech4": "AI Video Generation Model by Seedance 2.0",
    "elevator.tech5": "Music by Suno AI",
    "elevator.tech6": "Editing by Filmora 14",
    "jury.eyebrow": "Jury Member",
    "jury.title": "Jury Member - LAAIMPA Festival 2026",
    "jury.description": "Served as an international jury member for the 2026 edition of the festival, contributing to the evaluation and selection of AI-generated films alongside industry professionals.",
    "jury.certificate": "Official certificate issued by the LAAIMPA Festival Organizing Committee (May 2026).",
    "partnerships.eyebrow": "Creative Partnerships",
    "partnerships.title": "Official member of the Dreamina Creative Partner Program (CPP)",
    "partnerships.p1Start": "Selected as an official",
    "partnerships.linkText": "Dreamina Creative Partner",
    "partnerships.p1Rest": "in recognition of my creative portfolio and work in AI filmmaking. This partnership provides access to advanced tools, early releases and new opportunities for creative collaboration.",
    "partnerships.klingTitle": "Official member of the Kling AI Elite Creators Program",
    "partnerships.klingP1Start": "Selected by",
    "partnerships.klingBrand": "Kling AI",
    "partnerships.klingP1Rest": "in recognition of my creative work in AI filmmaking. As an Elite Creator, I have access to exclusive creator benefits, early access to new features, direct communication with the Kling team, and opportunities to collaborate within a global community of creators.",
    "platform.eyebrow": "Platform",
    "platform.title": "Shoowai Founding Creator",
    "platform.p1": "I have been invited to join Shoowai as a Founding Creator, an international platform dedicated to creators and filmmakers working with artificial intelligence.",
    "platform.p2": "Shoowai is designed as a curated and professional space where creators can showcase their projects, connect with other professionals, offer creative services, and share digital assets within a community focused on quality, innovation, and the new possibilities of AI filmmaking.",
    "platform.cta": "Visit Shoowai",
    "platform.shaikeTitle": "Shaike Certified Creator",
    "platform.shaikeP1Start": "I have been officially recognized as a ",
    "platform.shaikeP1Link": "Shaike Certified Creator",
    "platform.shaikeP1End": ", joining a curated community of AI filmmakers, visual artists, and creative storytellers whose work has been selected for its quality, originality, and innovation in AI-generated content.",
    "platform.shaikeP2": "Shaike is a platform dedicated to showcasing outstanding AI films and visual storytelling projects, connecting creators with a global audience interested in the future of artificial intelligence and creative expression.",
    "platform.shaikeP3": "Through this recognition, I share my work alongside other creators exploring the boundaries of generative filmmaking, AI-assisted storytelling, digital art, and emerging creative technologies.",
    "platform.shaikeCta": "Visit Shaike",
    "contact.eyebrow": "Contact",
    "contact.title": "Follow my work",
    "contact.linkedin": "LinkedIn",
    "contact.instagram": "Instagram",
    "contact.x": "X",
    "contact.tiktok": "TikTok",
    "contact.youtube": "YouTube",
    "footer.copyright": "© 2027 Raül Torres. Creative Portfolio.",
    "footer.tagline": "Cinema with AI, human perspective."
  },
  es: {
    "nav.skip": "Ir a las obras",
    "nav.menu": "Menú",
    "nav.awards": "Premios",
    "nav.credentials": "Jurado y colaboraciones",
    "hero.reel": "Videoportfolio",
    "hero.credit": "Fotograma de",
    "works.series": "Webseries",
    "works.shorts": "Cortometrajes",
    "film.blocked": "Tu navegador no permite verlo aquí. Puedes verlo en YouTube.",
    "film.play": "Ver el corto",
    "elevator.nominee1Certificate": "Certificado",
    "film.close": "Cerrar",
    "film.previous": "Anterior",
    "film.next": "Siguiente",
    "film.youtube": "Abrir en YouTube",
    "film.series": "Ver los capítulos",
    "film.certificate": "Certificado",
    "buzz.makingOf": "Cómo se hizo BUZZ",
    "awards.title": "Reconocimientos en festivales",
    "awards.all": "Todos",
    "awards.award": "Premios",
    "awards.honorable": "Menciones honoríficas",
    "awards.nominee": "Nominaciones",
    "awards.finalist": "Finalista",
    "awards.semifinalist": "Semifinalista",
    "awards.selection": "Selección oficial",
    "awards.one.award": "Premio",
    "awards.one.honorable": "Mención honorífica",
    "awards.one.nominee": "Nominación",
    "awards.one.finalist": "Finalista",
    "awards.one.semifinalist": "Semifinalista",
    "awards.one.selection": "Selección oficial",
    "awards.cardOne": "1 premio",
    "awards.cardMany": "{n} premios",
    "awards.cardFestivals": "Reconocido en festivales",
    "about.more": "Leer más sobre mi trabajo",
    "credentials.title": "Jurado y colaboraciones",
    "credentials.laaimpa": "Miembro del jurado internacional, 2026",
    "credentials.dreamina": "Programa Creative Partner (CPP)",
    "credentials.kling": "Programa Elite Creators",
    "credentials.shoowai": "Creador fundador",
    "credentials.shaike": "Creador certificado",
    "oneTake.description1": "Cada capítulo es un único plano secuencia, sin cortes.",
    "oneTake.tech7": "Efectos de sonido con ElevenLabs",
    "works.eyebrow": "OBRAS",
    "buzz.title": "BUZZ",
    "buzz.description1": "Una madre y su hijo de ocho años cruzan el desierto a pie y se refugian en una fábrica abandonada. Un cortometraje de terror bélico con una sola frase susurrada, rodado íntegramente en realidad virtual.",
    "buzz.watch": "VER VÍDEO",
    "buzz.meta.type": "Producción virtual",
    "buzz.meta.duration": "3 min 34 s",
    "buzz.meta.genre": "Terror bélico",
    "buzz.meta.year": "2026",
    "buzz.techTitle": "Tecnologías utilizadas",
    "buzz.tech1": "Producción virtual con Blender, Meta Quest 3 y OnSetVR",
    "buzz.tech2": "Modelo de generación de vídeo con IA: Seedance 2.5",
    "buzz.tech3": "Diseño de personajes y entornos con GPT 2.6, Seedream 5.5, Nano Banana 2.1 e Ideogram 4.5",
    "buzz.tech4": "Plataforma de generación con IA: Magnific",
    "buzz.tech5": "Sonido con ElevenLabs",
    "buzz.tech6": "Montaje y color con DaVinci Resolve",
    "buzz.tech7": "Asistente de producción con IA: Claude de Anthropic",
    "buzz.creditsTitle": "Créditos",
    "buzz.credit1": "Un cortometraje de Raül Torres",
    "oneTake.title": "ONE TAKE",
    "oneTake.meta.type": "Narrativa",
    "oneTake.meta.duration": "30 a 45 s por capítulo",
    "oneTake.meta.genre": "Antología / Drama",
    "oneTake.meta.year": "2026-2027",
    "oneTake.webseriesLink": "ENLACE DE LA WEBSERIE",
    "oneTake.techTitle": "Tecnologías utilizadas",
    "oneTake.tech1": "Asistido por Claude",
    "oneTake.tech2": "Diseño de personajes y entornos por Seedream 5.5 y GPT Image",
    "oneTake.tech3": "Maqueta 3D y previsualización con Blender",
    "oneTake.tech4": "Cámara operada con OnSetMobile, una herramienta creada por Raül Torres",
    "oneTake.tech5": "Modelos de generación de vídeo IA: HappyWan y Seedance 2.5",
    "oneTake.tech6": "Edición, color y mezcla de sonido con DaVinci Resolve Studio",
    "neverSleepAgain.title": "NEVER SLEEP AGAIN",
    "neverSleepAgain.meta.type": "Narrativa",
    "neverSleepAgain.meta.duration": "30 s por episodio",
    "neverSleepAgain.meta.genre": "Terror / Thriller psicológico",
    "neverSleepAgain.meta.year": "2026",
    "neverSleepAgain.webseriesLink": "ENLACE DE LA WEBSERIE",
    "neverSleepAgain.techTitle": "Tecnologías utilizadas",
    "neverSleepAgain.tech1": "Asistido por Claude Opus 5.5",
    "neverSleepAgain.tech2": "Diseño de personajes y entornos por Midjourney 8.2",
    "neverSleepAgain.tech3": "Consistencia de personajes y entornos por GPT Image 2.5",
    "neverSleepAgain.tech4": "Maquetas 3D y previsualización con Blender",
    "neverSleepAgain.tech5": "Modelo de generación de vídeo IA por Seedance 2.5",
    "neverSleepAgain.tech6": "Música y sonido por ElevenLabs",
    "neverSleepAgain.tech7": "Edición por DaVinci Resolve Studio",
    "meta.title": "Datos de la pieza",
    "meta.filmType": "Tipo",
    "meta.duration": "Duración",
    "meta.genre": "Género",
    "meta.subGenre": "Subgénero",
    "meta.year": "Año",
    "andSpring.meta.type": "Narrativo",
    "andSpring.meta.duration": "8 min 8 s",
    "andSpring.meta.genre": "Drama de danza / Experimental",
    "andSpring.meta.year": "2026",
    "friday.meta.type": "Animación",
    "friday.meta.duration": "2 min 12 s",
    "friday.meta.genre": "Drama nostálgico",
    "friday.meta.year": "2026",
    "unfurnished.meta.type": "Narrativo",
    "unfurnished.meta.duration": "1 min 30 s",
    "unfurnished.meta.genre": "Drama romántico",
    "unfurnished.meta.year": "2026",
    "strange.meta.type": "Narrativo",
    "strange.meta.duration": "1 min 30 s",
    "strange.meta.genre": "Thriller",
    "strange.meta.subGenre": "Suspense",
    "strange.meta.year": "2026",
    "reviver.meta.type": "Narrativo",
    "reviver.meta.duration": "1 min",
    "reviver.meta.genre": "Drama",
    "reviver.meta.subGenre": "Drama existencial",
    "reviver.meta.year": "2026",
    "elevator.meta.type": "Narrativo",
    "elevator.meta.duration": "4 min",
    "elevator.meta.genre": "Terror",
    "elevator.meta.subGenre": "Terror psicológico",
    "elevator.meta.year": "2026",
    "project.meta.type": "Narrativo",
    "project.meta.duration": "2 min",
    "project.meta.genre": "Drama",
    "project.meta.subGenre": "Impacto social",
    "project.meta.year": "2026",
    "nav.home": "Inicio",
    "nav.about": "Sobre mí",
    "nav.jury": "Jurado",
    "nav.works": "Obras",
    "nav.partnerships": "Colaboraciones",
    "nav.platform": "Plataforma",
    "nav.contact": "Contacto",
    "hero.eyebrow": "Raül Torres",
    "hero.title": "Portfolio Creativo",
    "hero.subtitle": "Cineasta con IA, educador y jurado de festivales de cine",
    "hero.cta": "Ver las obras",
    "about.eyebrow": "Sobre mí",
    "about.title": "Una idea. Una historia. Un nuevo lenguaje.",
    "about.p1": "Soy un cineasta que explora la intersección entre <strong>el cine, la inteligencia artificial y la creatividad humana</strong>.",
    "about.p2": "Mi relación con el cine comenzó hace más de dos décadas, creando <strong>producciones independientes de bajo presupuesto</strong> impulsadas por una convicción que hoy sigue ocupando un lugar central en mi trabajo: <strong>las ideas, la emoción y la narrativa siempre deben estar por encima de la tecnología.</strong>",
    "about.p3": "Después de años trabajando con el cine tradicional y la creación audiovisual, la inteligencia artificial generativa ha abierto un nuevo capítulo en ese recorrido. Me ha proporcionado nuevas herramientas creativas y de producción para llevar a la pantalla historias, mundos e imágenes que antes solo podían existir en mi imaginación.",
    "about.p4": "Mi trabajo se centra especialmente en <strong>la narrativa visual, la atmósfera y la emoción</strong>. A través de mis películas, exploro temas como el comportamiento humano, la soledad, la identidad, la desconexión social, la memoria, el amor, la pérdida, la transformación y las contradicciones de la sociedad contemporánea.",
    "about.p5": "Proyectos como <strong>“… and spring”</strong>, una de mis películas más personales e íntimas, reflejan este enfoque al combinar narrativa visual, danza, música, simbolismo y emoción para explorar las relaciones humanas y el proceso de aceptar el cambio y la pérdida.",
    "about.p6": "Me interesa la IA no como fuente de creatividad, sino como una herramienta capaz de ampliar las posibilidades del cine sin dejar de estar al servicio de una visión claramente humana.",
    "about.p7": "Mis cortometrajes han sido <strong>seleccionados, nominados y premiados en festivales internacionales de cine</strong>, obteniendo premios a la Mejor Película de IA, selecciones oficiales, nominaciones y reconocimientos como finalista en competiciones internacionales.",
    "about.p8": "Más allá de mi trabajo como cineasta, participo activamente en la comunidad emergente del cine con IA como <strong>miembro del jurado de festivales de cine, socio creativo de Dreamina, creador de élite de Kling AI, creador certificado de Shaike y creador fundador de Shoowai</strong>.",
    "about.p9": "Paralelamente a mi práctica cinematográfica, aporto más de <strong>20 años de experiencia en educación y formación docente</strong>. Esta doble perspectiva me permite no solo crear con tecnologías emergentes, sino también investigar, enseñar y reflexionar críticamente sobre cómo están transformando la creatividad, el lenguaje audiovisual y el propio proceso cinematográfico.",
    "about.p10": "Para mí, <strong>hacer cine con IA no consiste en pulsar un botón y generar contenido.</strong>",
    "about.p11": "Se trata de imaginar y escribir.<br>Dirigir y tomar decisiones.<br>Experimentar y descubrir.<br>Editar, trabajar el sonido, el ritmo y el silencio.<br>Fallar, iterar y volver a empezar.",
    "about.p12": "Y, sobre todo, <strong>tener algo que decir.</strong>",
    "about.quote": "\"Las herramientas de IA generativa caducan rápido, pero las historias perduran para siempre\"",
    "about.noteLabel": "Enfoque creativo",
    "about.note": "Narrativa visual · Emoción humana · Reflexión social · Atmósfera · Narrativa experimental · Cine asistido por IA",
    "andSpring.title": "... AND SPRING",
    "andSpring.description1": "A través del cuerpo, la danza y el cambio de las estaciones, una mujer recorre un paisaje emocional en constante transformación. Cada estación deja una huella; cada movimiento, un recuerdo. Y después del invierno, la primavera siempre regresa.",
    "andSpring.watch": "VER VÍDEO",
    "andSpring.techTitle": "Tecnologías utilizadas",
    "andSpring.tech1": "Asistido por ChatGPT 5.6 Sol",
    "andSpring.tech2": "Diseño de personajes y entornos por Midjourney 8.2",
    "andSpring.tech3": "Consistencia de personajes y entornos por GPT Image 2.5",
    "andSpring.tech4": "Modelo de generación de vídeo IA por Seedance 2.5",
    "andSpring.tech5": "Música por Suno",
    "andSpring.tech6": "Edición por DaVinci Resolve Studio",
    "andSpring.awardsTitle": "PREMIOS",
    "andSpring.award1": "Clown International Film Festival 2026 - París",
    "andSpring.award2": "Los Angeles Film and Documentary Awards 2026",
    "andSpring.award3": "Hollywood Stage Script Film Competition 2026",
    "andSpring.honorableMentionTitle": "MENCIÓN HONORÍFICA",
    "andSpring.honorableMention1": "Athens International Monthly Art Film Festival 2026",
    "andSpring.honorableMention2": "Los Angeles Short Film Awards 2026",
    "andSpring.honorableMention3": "Tokyo Film and Screenplay Awards 2026",
    "andSpring.nomineeTitle": "NOMINADO",
    "andSpring.nominee1": "LAAIMPA 2026 - Los Ángeles",
    "andSpring.nominee2": "The North Film Festival Madrid 2027 - España",
    "andSpring.certificate": "Certificado",
    "andSpring.finalistTitle": "FINALISTA",
    "andSpring.finalist1": "Elegant International Film Festival 2026 - India",
    "andSpring.finalist2": "Zeal International Film Festival 2026 - París",
    "andSpring.finalist3": "Spring Time International Film Festival 2026 - India",
    "andSpring.officialSelectionTitle": "SELECCIÓN OFICIAL",
    "andSpring.officialSelection1": "Humro Cinema Film Fest 2026 - Nepal",
    "project.title": "POWER OFF",
    "project.description1": "Por un lado, madre e hija sobreviven a la guerra. Por otro, viven en paz, ajenas. Los mismos momentos. Dos realidades sincronizadas… hasta que todo se rompe.",
    "project.watch": "VER VÍDEO",
    "project.awardsTitle": "Premios",
    "project.award1Text": "LAAIMPA WINNERS APRIL 2026 - Los Ángeles",
    "project.award1Certificate": "Certificado",
    "project.award2Text": "Zeal International Film Festival 2026 - París",
    "project.award2Certificate": "Certificado",
    "project.award3Text": "Hollywood Hype International Film Festival",
    "project.award3Certificate": "Certificado",
    "project.award4Text": "FilmNest International Film Festival - 2026 - India",
    "project.award4Certificate": "Certificado",
    "project.award5Text": "Script Symphony Award 2026 - India",
    "project.award5Certificate": "Certificado",
    "project.award6": "Berlin Short Film Awards 2026",
    "project.award6Certificate": "Certificado",
    "project.awardInterview": "Ver la entrevista de POWER OFF",
    "project.finalistTitle": "Finalista",
    "project.finalist1": "Finalista en AI Movie Awards - Mallorca",
    "project.finalist2": "Cuartofinalista en AI Film Awards India",
    "project.finalist3": "Finalista en AI London Film Festival 2026",
    "project.finalist4": "Filmovia International Film Festival 2026 - India",
    "project.finalist5Text": "Humro Cinema Film Fest 2026 - Nepal - Mejor Película de IA",
    "project.finalist5Certificate": "Certificado",
    "project.finalist6Text": "Cinevista Oasis Film Awards 2026 - Mejor Película de IA",
    "project.finalist6Certificate": "Certificado",
    "project.nominationTitle": "NOMINACIONES",
    "project.nomination1": "BAIFF - Burano Artificial Intelligence Film Festival",
    "project.nomination1Certificate": "Certificado",
    "project.nomination2": "38 Girona Film Festival 2026",
    "project.nomination2Certificate": "Certificado",
    "project.officialSelectionTitle": "SELECCIÓN OFICIAL",
    "project.officialSelection1": "AI Film Awards & AI Ads Awards in Cannes 2026",
    "project.officialSelection2": "TODO ES PROMPT - Chile",
    "project.officialSelection3": "IA en CORTO - Chile",
    "project.officialSelection4": "ICJ International Film Award - Ucrania",
    "project.officialSelection5": "SEOUL INTERNATIONAL AI Film Festival",
    "project.officialSelection6": "Max Sir International Film Festival 2026 - Ucrania",
    "project.officialSelection7": "AI Film 3 - AI Film and Art Festival Arizona Year III - 2026",
    "project.officialSelection8": "Future Frames: Corfu International AI & Film Fest 2026",
    "project.officialSelection9": "38 Girona Film Festival 2026",
    "project.semiFinalistTitle": "SEMIFINALISTA",
    "project.semiFinalist1": "Cine Vista Oasis Film Awards 2026 - Indonesia",
    "project.platformsTitle": "Plataformas donde aparece POWER OFF",
    "project.platform1Name": "JAMESDRAKE TV",
    "project.platform1Description": "James Drake TV (JDTV) es una plataforma creativa y canal de YouTube centrado en la difusión del arte, la historia y la ciencia mediante el uso de inteligencia artificial para crear narrativas cinematográficas.",
    "project.platform2Name": "Cinferno",
    "project.platform2Description": "Seleccionado para formar parte del escaparate de las 100 mejores películas de IA del año.",
    "project.culturalRecognitionTitle": "Reconocimiento cultural y educativo",
    "project.culturalRecognitionFestival": "Max Sir International Film Festival — Ucrania",
    "project.culturalRecognitionCertificate": "Certificado por una contribución cultural significativa",
    "project.culturalRecognitionDescription1": "<em>POWER OFF</em> fue reconocida por el Max Sir International Film Festival por su contribución al cine y su apoyo a la iniciativa educativa del festival.",
    "project.culturalRecognitionDescription2": "Como parte de este proyecto, <em>POWER OFF</em> tendrá la oportunidad de proyectarse en programas culturales y educativos de toda Ucrania, acercando el cine al público joven de ciudades, pueblos y aldeas, y fomentando el pensamiento crítico, la creatividad y el interés por el arte y la cultura.",
    "project.culturalRecognitionLink": "Ver certificado",
    "project.techTitle": "Tecnologías utilizadas",
    "project.tech1": "Consistencia de personajes y entornos por Nano Banana Pro",
    "project.tech2": "Modelo de generación de vídeo IA por Kling 3.0",
    "project.tech3": "Sonido por ElevenLabs",
    "project.tech4": "Música por Suno AI",
    "project.tech5": "Edición por Filmora 14",
    "friday.title": "FRIDAY",
    "friday.description1": "Un viernes cualquiera, un adolescente sale de casa siguiendo una vieja rutina. Pero algo ha cambiado. Las calles siguen ahí, los lugares resultan familiares… y, sin embargo, las cosas ya no son como antes.",
    "friday.watch": "VER VÍDEO",
    "friday.techTitle": "Tecnologías utilizadas",
    "friday.tech1": "Asistido por ChatGPT 5.5",
    "friday.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "friday.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "friday.tech4": "Modelo de generación de vídeo IA por Seedance 2.0",
    "friday.tech5": "Música por Suno",
    "friday.tech6": "Edición por DaVinci Resolve",
    "friday.tech7": "Posproducción y efectos visuales por Adobe Photoshop y After Effects",
    "friday.creditsTitle": "Créditos",
    "friday.credit1": "Concepto, guion y dirección: Raül Torres",
    "friday.credit2": "Personajes y entornos: Jordi Serra",
    "friday.officialSelectionTitle": "SELECCIÓN OFICIAL",
    "friday.officialSelection1Prefix": "LAAIMPA Los Angeles AI Motion Pictures Awards septiembre de 2026",
    "friday.officialSelection1Certificate": "Certificado",
    "unfurnished.title": "UNFURNISHED",
    "unfurnished.description1": "Una pareja compra un apartamento sin amueblar para comenzar una nueva etapa de sus vidas juntos. A medida que el espacio vacío se llena poco a poco de muebles, recuerdos y objetos cotidianos, el hogar evoluciona junto con la vida que construyen entre sus paredes.",
    "unfurnished.watch": "VER VÍDEO",
    "unfurnished.semiFinalistTitle": "SEMIFINALISTA",
    "unfurnished.semiFinalist1Text": "Zeal International Film Festival 2026 - París",
    "unfurnished.semiFinalist1Certificate": "Certificado",
    "unfurnished.techTitle": "Tecnologías utilizadas",
    "unfurnished.tech1": "Asistido por ChatGPT 5.5",
    "unfurnished.tech2": "Consistencia de personajes y entornos por GPT Image 2.0",
    "unfurnished.tech3": "Modelo de generación de vídeo con IA: Seedance 2.0 (Dreamina AI)",
    "unfurnished.tech4": "Edición por DaVinci Resolve",
    "strange.title": "STRANGE",
    "strange.description1": "En una fábrica abandonada, una presencia desconocida huye sin descanso para evitar ser capturada. Una persecución implacable donde el miedo y la incertidumbre acompañan cada paso.",
    "strange.watch": "VER VÍDEO",
    "strange.techTitle": "Tecnologías utilizadas",
    "strange.tech1": "Asistido por ChatGPT 5.5",
    "strange.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "strange.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "strange.tech4": "Modelo de generación de vídeo con IA: Seedance 2.0",
    "strange.tech5": "Música por Suno AI",
    "strange.tech6": "Edición por DaVinci Resolve",
    "reviver.title": "REVIVER",
    "reviver.description1": "REVIVEЯ es una reflexión sobre la fragilidad de las decisiones humanas, el peso del destino y el profundo impacto de esos instantes fugaces que pueden cambiar una vida para siempre.",
    "reviver.description2": "Una historia íntima sobre la esperanza, las segundas oportunidades y la fina línea entre un momento ordinario y un punto de inflexión irreversible.",
    "reviver.watch": "VER VÍDEO",
    "reviver.techTitle": "Tecnologías utilizadas",
    "reviver.tech1": "Asistido por ChatGPT 5.5",
    "reviver.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "reviver.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "reviver.tech4": "Modelo de generación de vídeo IA por Seedance 2.0",
    "reviver.tech5": "Música por Suno AI",
    "reviver.tech6": "Edición por Filmora 14",
    "elevator.title": "ELEVATOR",
    "elevator.description1": "Un hombre entra en un viejo ascensor en una noche lluviosa.",
    "elevator.description2": "Mientras desciende, una inquietante sensación de extrañeza empieza a apoderarse de él.",
    "elevator.description3": "A través del silencio, las miradas sostenidas y una atmósfera cada vez más opresiva, el viaje lo conduce hacia un lugar donde nada resulta tan familiar como parece.",
    "elevator.watch": "VER VÍDEO",
    "elevator.finalistTitle": "Finalista",
    "elevator.finalist1": "SEOUL INTERNATIONAL AI Film Festival 2026",
    "elevator.finalist2": "Finalista en AI London Film Festival 2026",
    "elevator.finalist3Text": "Zeal International Film Festival 2026 - París",
    "elevator.finalist3Certificate": "Certificado",
    "elevator.finalist4Text": "FilmNest International Film Festival - 2026",
    "elevator.finalist4Certificate": "Certificado",
    "elevator.finalist5": "Future Frames: Corfu International AI & Film Fest 2026",
    "elevator.finalist6": "Filmovia International Film Festival 2026 - India",
    "elevator.finalist7Text": "Script Symphony Award 2026 - India",
    "elevator.finalist7Certificate": "Certificado",
    "elevator.nomineeTitle": "Nominación",
    "elevator.nominee1Link": "Mejor terror",
    "elevator.nominee1Rest": "Mejor terror: LAAIMPA JUNIO 2026 - Los Ángeles",
    "elevator.techTitle": "Tecnologías utilizadas",
    "elevator.tech1": "Asistido por ChatGPT 5.5",
    "elevator.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "elevator.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "elevator.tech4": "Modelo de generación de vídeo IA por Seedance 2.0",
    "elevator.tech5": "Música por Suno AI",
    "elevator.tech6": "Edición por Filmora 14",
    "jury.eyebrow": "Miembro del jurado",
    "jury.title": "Miembro del jurado - LAAIMPA Festival 2026",
    "jury.description": "Participé como miembro del jurado internacional en la edición 2026 del festival, contribuyendo a la evaluación y selección de películas generadas con IA junto a profesionales de la industria.",
    "jury.certificate": "Certificado oficial emitido por el Comité Organizador del Festival LAAIMPA (mayo de 2026).",
    "partnerships.eyebrow": "Colaboraciones creativas",
    "partnerships.title": "Miembro oficial del programa Dreamina Creative Partner (CPP)",
    "partnerships.p1Start": "Seleccionado como miembro oficial del programa",
    "partnerships.linkText": "Dreamina Creative Partner",
    "partnerships.p1Rest": "(CPP), en reconocimiento a mi portfolio creativo y mi trabajo en cine con IA. Esta colaboración proporciona acceso a herramientas avanzadas, lanzamientos anticipados y nuevas oportunidades de colaboración creativa.",
    "partnerships.klingTitle": "Miembro oficial del programa Kling AI Elite Creators.",
    "partnerships.klingP1Start": "Seleccionado por",
    "partnerships.klingBrand": "Kling AI",
    "partnerships.klingP1Rest": "en reconocimiento a mi trabajo creativo en cine con IA. Como Elite Creator, tengo acceso a beneficios exclusivos para creadores, acceso anticipado a nuevas funciones, comunicación directa con el equipo de Kling y oportunidades para colaborar dentro de una comunidad global de creadores.",
    "platform.eyebrow": "Plataforma",
    "platform.title": "Creador fundador en Shoowai",
    "platform.p1": "He sido invitado a unirme a Shoowai como Founding Creator, una plataforma internacional dedicada a creadores y cineastas que trabajan con inteligencia artificial.",
    "platform.p2": "Shoowai está concebida como un espacio curado y profesional donde los creadores pueden mostrar sus proyectos, conectar con otros profesionales, ofrecer servicios creativos y compartir recursos digitales dentro de una comunidad centrada en la calidad, la innovación y las nuevas posibilidades del cine con IA.",
    "platform.cta": "Visitar Shoowai",
    "platform.shaikeTitle": "Creador certificado en Shaike",
    "platform.shaikeP1Start": "He sido reconocido oficialmente como ",
    "platform.shaikeP1Link": "Shaike Certified Creator",
    "platform.shaikeP1End": ", uniéndome a una comunidad curada de cineastas de IA, artistas visuales y narradores creativos cuyo trabajo ha sido seleccionado por su calidad, originalidad e innovación en contenido generado con IA.",
    "platform.shaikeP2": "Shaike es una plataforma dedicada a mostrar películas de IA y proyectos de narrativa visual destacados, conectando a creadores con una audiencia global interesada en el futuro de la inteligencia artificial y la expresión creativa.",
    "platform.shaikeP3": "A través de este reconocimiento, comparto mi trabajo junto a otros creadores que exploran los límites del cine generativo, la narrativa asistida por IA, el arte digital y las tecnologías creativas emergentes.",
    "platform.shaikeCta": "Visitar Shaike",
    "contact.eyebrow": "Contacto",
    "contact.title": "Sigue mi trabajo",
    "contact.linkedin": "LinkedIn",
    "contact.instagram": "Instagram",
    "contact.x": "X",
    "contact.tiktok": "TikTok",
    "contact.youtube": "YouTube",
    "footer.copyright": "© 2027 Raül Torres. Portfolio Creativo.",
    "footer.tagline": "Cine con IA, mirada humana."
  }
};

// ---------------------------------------------------------------- Setup
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const films = $$("dialog.film");
const viewer = $("#viewer");
const languageToggle = $("#language-toggle");
const menuToggle = $(".menu-toggle");
const header = $(".site-header");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(navigator.connection?.saveData);

// Recognition blocks inside each film, in the order the filters show them.
const categories = [
  ["award", ".project-awards"],
  ["honorable", ".project-honorable-mention"],
  ["nominee", ".project-nominee, .project-nomination"],
  ["finalist", ".project-finalist"],
  ["semifinalist", ".project-semi-finalist"],
  ["selection", ".project-official-selection"]
];

let currentLanguage = "en";
let currentCategory = "award";

const t = (key) => translations[currentLanguage][key] ?? key;

// ---------------------------------------------------------------- Language
function readLanguage() {
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "en" || asked === "es") return asked;
  try {
    return localStorage.getItem("portfolio-language") === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;

  $$("[data-i18n]").forEach((element) => {
    const text = translations[language][element.dataset.i18n];
    if (text !== undefined) element.textContent = text;
  });
  $$("[data-i18n-html]").forEach((element) => {
    const text = translations[language][element.dataset.i18nHtml];
    if (text !== undefined) element.innerHTML = text;
  });

  // Linked pages that open in English with ?lang=en and in Spanish without it.
  $$("[data-lang-link]").forEach((link) => {
    link.href = link.dataset.langLink + (language === "en" ? "?lang=en" : "");
  });

  // The button names the language it switches to.
  languageToggle.textContent = language === "en" ? "Español" : "English";
  languageToggle.lang = language === "en" ? "es" : "en";

  renderAwards();
}

languageToggle.addEventListener("click", () => {
  const next = currentLanguage === "en" ? "es" : "en";
  try {
    localStorage.setItem("portfolio-language", next);
  } catch { /* Private mode: the choice lasts until the page closes. */ }
  applyLanguage(next);
});

// ---------------------------------------------------------------- Awards, read from the films
function awardName(item) {
  const copy = item.cloneNode(true);
  // "Certificate" and the interview are links about the award, not part of its name.
  $$("a", copy).forEach((link) => {
    if (/certificate|interview/i.test(link.dataset.i18n)) link.remove();
  });
  return copy.textContent.replace(/\s+/g, " ").replace(/[\s-]+$/, "").trim();
}

function readAwards() {
  return films.flatMap((film) =>
    categories.flatMap(([category, selector]) =>
      $$(selector, film).flatMap((block) =>
        $$("li", block).map((item) => {
          const certificate = $(".award-certificate-link", item);
          return {
            category,
            film,
            name: awardName(item),
            certificate: certificate?.getAttribute("href")
          };
        })
      )
    )
  );
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// A festival laurel: what it won, the festival, where; and below, the film and its certificate.
function laurelCard(award) {
  let [festival, ...place] = award.name.split(" - ");
  let kind = t(`awards.one.${award.category}`);
  const placed = festival.match(/^((?:quarter-|cuarto)?finalista?)\s+(?:en\s+)?(.+)$/i);
  if (placed) [, kind, festival] = placed;

  const card = make("li");
  const wreath = make("div", "wreath");
  const text = make("p");
  text.append(make("span", "", kind), " ", make("strong", "", festival), " ");
  if (place.length) text.append(make("span", "", place.join(", ")));
  wreath.innerHTML = '<svg aria-hidden="true"><use href="#laurel"/></svg><svg aria-hidden="true"><use href="#laurel"/></svg>';
  wreath.firstChild.after(text);

  const links = make("p", "wreath-links");
  const film = make("a", "", $("h2", award.film).textContent);
  film.href = `#${award.film.id}`;
  links.append(film);
  if (award.certificate) {
    const link = make("a", "", t("film.certificate"));
    link.href = award.certificate;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `${t("film.certificate")}: ${award.name}`);
    links.append(" ", link);
  }
  card.append(wreath, links);
  return card;
}

function renderAwards() {
  const awards = readAwards();
  const present = categories.map(([id]) => id).filter((id) => awards.some((award) => award.category === id));

  const filters = $("#award-filters");
  const hadFocus = filters.contains(document.activeElement);
  filters.replaceChildren(
    ...[...present, "all"].map((id) => {
      const button = document.createElement("button");
      const count = document.createElement("strong");
      button.type = "button";
      button.setAttribute("aria-pressed", String(id === currentCategory));
      count.textContent = id === "all" ? awards.length : awards.filter((award) => award.category === id).length;
      button.append(count, " ", t(`awards.${id}`));
      button.addEventListener("click", () => {
        currentCategory = id;
        renderAwards();
      });
      return button;
    })
  );
  if (hadFocus) $('[aria-pressed="true"]', filters).focus();

  $("#award-list").replaceChildren(
    ...awards
      .filter((award) => currentCategory === "all" || award.category === currentCategory)
      .map(laurelCard)
  );

  $$("[data-recognition]").forEach((label) => {
    const own = awards.filter((award) => award.film.id === label.dataset.recognition);
    const won = own.filter((award) => award.category === "award").length;
    label.textContent =
      won > 1 ? t("awards.cardMany").replace("{n}", won)
      : won === 1 ? t("awards.cardOne")
      : own.length ? t("awards.cardFestivals")
      : "";
  });
}

// ---------------------------------------------------------------- Films: the address (#buzz) decides which one is open
let openedHere = false;
let playsHere = location.protocol.startsWith("http"); // A page opened as a file cannot embed YouTube.

function stopPlayer(film) {
  $("iframe", film)?.remove();
  $(".film-hero", film).classList.remove("has-player");
}

function showFilmFromAddress() {
  const wanted = films.find((film) => `#${film.id}` === location.hash);
  films.forEach((film) => {
    if (film !== wanted && film.open) film.close();
  });
  if (wanted && !wanted.open) {
    wanted.showModal();
    wanted.scrollTop = 0;
    $("h2", wanted).focus({ preventScroll: true });
  }
  document.body.classList.toggle("locked", Boolean(wanted));
}

films.forEach((film, index) => {
  const play = $(".film-play", film);
  const bar = $(".film-bar", film);
  film.addEventListener("scroll", () => {
    bar.classList.toggle("is-solid", film.scrollTop > $(".film-hero", film).offsetHeight - 80);
  }, { passive: true });

  film.addEventListener("close", () => {
    stopPlayer(film);
    if (location.hash !== `#${film.id}`) return;
    if (openedHere) {
      history.back();
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      showFilmFromAddress();
    }
  });

  $$("[data-step]", film).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const next = films[(index + Number(button.dataset.step) + films.length) % films.length];
      location.replace(`#${next.id}`);
    });
  });

  play?.addEventListener("click", (event) => {
    if (!playsHere || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const hero = $(".film-hero", film);
    const player = make("iframe");
    player.title = $("h2", film).textContent;
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = `https://www.youtube.com/embed/${play.dataset.youtube}?autoplay=1&playsinline=1&rel=0&hl=${currentLanguage}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    player.addEventListener("load", () => {
      player.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', "https://www.youtube.com");
    });
    hero.classList.add("has-player");
    hero.append(player);
    film.scrollTop = 0;
    player.focus();
  });
});

// YouTube refuses to play inside a page when the browser hides the page's address (error 153).
// Then the film sheet comes back and its button opens YouTube instead.
function playOnYouTube() {
  playsHere = false;
  $$(".film-play span").forEach((label) => {
    label.dataset.i18n = "film.youtube";
    label.textContent = t("film.youtube");
  });
  $$(".film-play + .text-link").forEach((link) => link.remove());
}

addEventListener("message", (event) => {
  if (event.origin !== "https://www.youtube.com" || typeof event.data !== "string") return;
  const film = films.find((item) => $("iframe", item)?.contentWindow === event.source);
  if (!film || !event.data.includes('"onError"')) return;
  stopPlayer(film);
  playOnYouTube();
  const note = make("p", "film-note", t("film.blocked"));
  note.dataset.i18n = "film.blocked";
  note.setAttribute("role", "status");
  $(".film-heading", film).append(note);
  $(".film-play", film).focus();
});

if (!playsHere) playOnYouTube();

addEventListener("hashchange", (event) => {
  const before = new URL(event.oldURL).hash;
  const wasFilm = films.some((film) => `#${film.id}` === before);
  if (!wasFilm) openedHere = true;
  showFilmFromAddress();
});

$$("dialog").forEach((dialog) => {
  $("[data-close]", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

// ---------------------------------------------------------------- Certificates open on top of the page
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="assets/images/certificates/"], a[href^="assets/images/partnerships/"]');
  if (!link || viewer.contains(link) || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();

  const original = link.getAttribute("href");
  const name = original.split("/").pop().replace(/\.\w+$/, "");
  const image = $("img", viewer);
  const item = link.closest(".film-recognition li:not(.platform-list li)");
  const title = link.getAttribute("aria-label") ?? (item ? awardName(item) : link.textContent);

  // A lighter copy lives in certificates/web; without one, the original is shown.
  image.onerror = () => {
    image.onerror = null;
    image.src = original;
  };
  image.src = `assets/images/certificates/web/${name}.webp`;
  image.alt = title;
  $("a", viewer).href = original;
  $("#viewer-title").textContent = title;
  viewer.showModal();
});

viewer.addEventListener("close", () => $("img", viewer).removeAttribute("src"));

// ---------------------------------------------------------------- Moving previews on the cards
function playPreview(card) {
  const video = $("video", card);
  if (!video.src) video.src = video.dataset.src;
  video.play().then(() => card.classList.add("is-playing")).catch(() => {});
}

function stopPreview(card) {
  const video = $("video", card);
  card.classList.remove("is-playing");
  video.pause();
  if (video.readyState) video.currentTime = 0;
}

if (!calm) {
  const cards = $$(".card");
  if (matchMedia("(hover: hover)").matches) {
    cards.forEach((card) => {
      $("video", card).loop = true;
      card.addEventListener("pointerenter", () => playPreview(card));
      card.addEventListener("pointerleave", () => stopPreview(card));
      card.addEventListener("focus", () => playPreview(card));
      card.addEventListener("blur", () => stopPreview(card));
    });
  } else {
    // On touch screens each preview plays once, when its card is centred.
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => (isIntersecting ? playPreview(target) : stopPreview(target))),
      { rootMargin: "-38% 0px -38% 0px" }
    );
    cards.forEach((card) => {
      $("video", card).addEventListener("ended", () => stopPreview(card));
      watcher.observe(card);
    });
  }
}

// ---------------------------------------------------------------- Header
function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
$$("#primary-navigation a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
new IntersectionObserver(([entry]) => header.classList.toggle("is-solid", !entry.isIntersecting), {
  rootMargin: "-80px 0px 0px 0px"
}).observe($(".hero-content"));

applyLanguage(readLanguage());
showFilmFromAddress();
