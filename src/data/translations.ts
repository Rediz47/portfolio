export type Language = 'en' | 'ka';

export interface LocalizedProjectCopy {
  role: string;
  description: string;
  overview: string;
  challenge: string;
  solution: string;
  highlights: string[];
}

export interface TranslationSchema {
  nav: {
    home: string;
    about: string;
    projects: string;
    contact: string;
    toggleSnow: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    yearsOld: string;
    lineOne: string;
    lineTwo: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    scrollAria: string;
  };
  home: {
    beyondTitleA: string;
    beyondTitleB: string;
    beyondSubtitle: string;
    viewStack: string;
    features: Array<{ title: string; desc: string }>;
    featuredLabel: string;
    featuredCaseStudy: string;
    featuredLiveDemo: string;
    featuredAllProjects: string;
  };
  about: {
    greeting: string;
    bioTemplate: (age: number) => string;
    downloadCv: string;
    previewCv: string;
    storyTitle: string;
    storyParagraphs: (age: number) => string[];
    traits: string[];
    arsenalTitle: string;
    journeyTitle: string;
    exploringLabel: string;
    exploringTitle: string;
    exploringDesc: string;
    exploringCta: string;
    yearsOldLabel: string;
    levels: Record<'Proficient' | 'Intermediate' | 'Learning', string>;
    categories: Record<string, string>;
    timeline: Array<{ title: string; description: string; ageLabel: string }>;
  };
  projects: {
    title: string;
    subtitle: string;
    allFilter: string;
    caseStudy: string;
    overview: string;
    challenge: string;
    approach: string;
    highlights: string;
    liveDemo: string;
    stack: string;
    bySlug: Record<string, LocalizedProjectCopy>;
  };
  contact: {
    kicker: string;
    heading: string;
    availability: string;
    copy: string;
    copied: string;
    downloadCv: string;
    previewCv: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    replyHint: string;
    send: string;
    sending: string;
    sent: string;
    openMailApp: string;
    errorDefault: string;
    errorNetwork: string;
  };
  resume: {
    summary: string;
    skills: string;
    projects: string;
    journey: string;
    downloadCv: string;
    closeAria: string;
  };
  footer: {
    builtWith: string;
  };
  chat: {
    subtitle: string;
    welcome: string;
    placeholder: string;
    thinking: string;
    unavailable: string;
    quickPrompts: string[];
    quickSkills: string;
    quickProjects: string;
    quickContact: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      contact: 'Contact',
      toggleSnow: 'Toggle Snow',
      toggleThemeLight: 'Switch to light mode',
      toggleThemeDark: 'Switch to dark mode',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      yearsOld: 'Years Old',
      lineOne: 'Front-End',
      lineTwo: 'Developer.',
      subtitle:
        'I create web experiences that are both functional and visually engaging. I focus on smooth interactions, polished design, and building the web of tomorrow.',
      primaryCta: 'See My Work',
      secondaryCta: 'More About Me',
      scrollAria: 'Scroll to skills',
    },
    home: {
      beyondTitleA: 'Beyond',
      beyondTitleB: 'Code',
      beyondSubtitle:
        'I don’t just write code — I build complete products and care about how they actually feel and perform. My work focuses on three main areas.',
      viewStack: 'View full skill stack',
      features: [
        {
          title: 'UI/UX Architecture',
          desc: 'I turn designs into clean, responsive interfaces that look right on any screen. I work closely with Figma designs and focus on smooth animations and accessibility from start.',
        },
        {
          title: 'Performance First',
          desc: 'I care a lot about speed and user experience. I optimize loading times and Core Web Vitals using modern tools like code splitting, smart bundling, and server-side rendering when needed.',
        },
        {
          title: 'Scalable Systems',
          desc: 'I write clean, type-safe code that’s easy to maintain and grow. I focus on reusable components, custom hooks, and clear state management so projects stay organized as they scale.',
        },
      ],
      featuredLabel: 'Featured Project',
      featuredCaseStudy: 'Read Case Study',
      featuredLiveDemo: 'Live Demo',
      featuredAllProjects: 'All Projects',
    },
    about: {
      greeting: "I'm",
      bioTemplate: (age) =>
        `${age}-year-old self-taught frontend developer based in Tbilisi, Georgia. Started coding at 14 and now builds responsive React, TypeScript, and interactive 3D/e-commerce web applications.`,
      downloadCv: 'Download CV',
      previewCv: 'Preview CV',
      storyTitle: 'The Story',
      storyParagraphs: (age) => [
        'I started coding at 14 out of sheer curiosity. What began as experimenting with small HTML, CSS, and JavaScript projects quickly grew into a passion for building polished, interactive web experiences.',
        `Now, at ${age}, I build responsive web applications with React, TypeScript, Tailwind CSS, and Framer Motion. I focus on making interfaces feel intuitive, fast, and visually sharp on every screen size.`,
      ],
      traits: ['Self-Taught', 'UI-Focused', 'Open to Opportunities'],
      arsenalTitle: 'My Arsenal',
      journeyTitle: 'Journey',
      exploringLabel: 'Currently Exploring',
      exploringTitle: 'WebGL & 3D Experiences',
      exploringDesc:
        'Pushing the browser further with Three.js, React Three Fiber, and custom shaders.',
      exploringCta: 'See 3D Car Showcase',
      yearsOldLabel: 'Years Old',
      levels: {
        Proficient: 'Proficient',
        Intermediate: 'Intermediate',
        Learning: 'Learning',
      },
      categories: {
        Frontend: 'Frontend',
        Language: 'Language',
        Styling: 'Styling',
        Animation: 'Animation',
        Backend: 'Backend',
        '3D & WebGL': '3D & WebGL',
      },
      timeline: [
        {
          ageLabel: 'Age 14',
          title: 'Started Coding',
          description:
            'Picked up HTML, CSS, and JavaScript out of curiosity and shipped my first small web pages and UI experiments.',
        },
        {
          ageLabel: 'Age 15',
          title: 'React, TypeScript & 3D Web',
          description:
            'Moved into React and TypeScript, learned component architecture, and built the interactive 3D Car Showcase with Three.js.',
        },
        {
          ageLabel: 'Age 16',
          title: 'E-Commerce & Admin Systems',
          description:
            'Built Shuzebi and Shuzebi Admin — combining smooth Framer Motion transitions, multi-language UX, and analytics views.',
        },
      ],
    },
    projects: {
      title: 'Featured Projects',
      subtitle:
        'Select any project to read the full case study, explore the tech stack, or launch the live demo.',
      allFilter: 'All',
      caseStudy: 'Case Study',
      overview: 'Overview',
      challenge: 'The Challenge',
      approach: 'The Approach',
      highlights: 'Key Highlights',
      liveDemo: 'Live Demo',
      stack: 'Stack',
      bySlug: {
        '3d-car-showcase': {
          role: 'Frontend & 3D Developer',
          description:
            'Interactive 3D car portfolio featuring real-time color customization, auto-rotation, headlights toggle, and animated doors.',
          overview:
            'An interactive browser-based 3D showroom allowing visitors to inspect a vehicle from every angle with real-time paint customization and animated mechanical controls.',
          challenge:
            'Rendering a detailed 3D scene smoothly across both desktop GPUs and mobile devices without sluggish controls or cluttered UI.',
          solution:
            'Built responsive React Three Fiber camera controls, lightweight state-driven toggles for doors and headlights, and an unobtrusive HUD that keeps focus on the car.',
          highlights: [
            'Real-time car paint color switcher',
            'Smooth auto-rotation and orbit camera controls',
            'Animated doors and toggleable headlights',
            'Responsive layout tuned for desktop and mobile',
          ],
        },
        shuzebi: {
          role: 'Frontend Developer & UI Designer',
          description:
            'A high-end e-commerce experience for premium sneakers featuring advanced animations, multi-language support, and modern UI.',
          overview:
            'Shuzebi is a modern sneaker storefront crafted for smooth browsing, expressive product presentation, and fast checkout flows across multiple languages.',
          challenge:
            'Delivering rich motion choreography and multi-language content while keeping page scrolling crisp and mobile navigation effortless.',
          solution:
            'Combined React, TypeScript, Framer Motion, and Lenis smooth scrolling with modular product cards and clean responsive breakpoints.',
          highlights: [
            'Smooth scroll and choreographed Framer Motion transitions',
            'Multi-language storefront support',
            'Modern sneaker catalog and responsive product views',
            'Clean typography and dark luxury aesthetic',
          ],
        },
        'shuzebi-admin': {
          role: 'Frontend Developer',
          description:
            'A Shopify-style admin dashboard for a sneaker e-commerce brand featuring smooth animations, minimal design, and real-time management views.',
          overview:
            'The companion operations dashboard built for Shuzebi, giving store owners a clean interface to monitor performance charts, orders, and inventory.',
          challenge:
            'Presenting data-heavy e-commerce metrics and management controls in a way that stays calm, scannable, and responsive on smaller screens.',
          solution:
            'Structured modular dashboard widgets with Recharts visualizations, crisp Lucide iconography, and type-safe React state management.',
          highlights: [
            'Shopify-inspired clean admin interface',
            'Interactive analytics charts powered by Recharts',
            'Fast inventory and order overview workflows',
            'Responsive sidebar and adaptive grid cards',
          ],
        },
        visagex: {
          role: 'Frontend Developer & UI Designer',
          description:
            'AI-powered face analysis web app decoding 468 facial landmarks to score proportions, symmetry, and structural harmony from 1–10.',
          overview:
            'Visage X is a sleek dark-mode AI face analysis interface built around neural landmark scanning, combining futuristic visual feedback with clear precision and symmetry metrics.',
          challenge:
            'Presenting AI facial analysis metrics, scan feedback, and methodology flows in a trustworthy, calm, high-contrast interface without visual clutter.',
          solution:
            'Designed a violet-to-cyan dark aesthetic with an interactive portrait scan frame, floating precision and symmetry badges, theme toggle, and clean multi-section navigation.',
          highlights: [
            'AI-powered 468 facial landmark harmony scoring (1–10)',
            'Animated portrait scan frame with precision and symmetry readouts',
            'Dark futuristic UI with violet-to-cyan accents and theme switch',
            'Structured analyzer, methodology, pricing, and hub views',
          ],
        },
      },
    },
    contact: {
      kicker: 'Get in Touch',
      heading: "Let's build something great together.",
      availability:
        'Open for freelance projects & junior opportunities. Reach out for freelance frontend builds, collaboration, or junior developer opportunities.',
      copy: 'Copy',
      copied: 'Copied',
      downloadCv: 'Download CV',
      previewCv: 'Preview CV',
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Tell me about your project, role, or idea...',
      replyHint: 'Typically replies within 24 hours.',
      send: 'Send Message',
      sending: 'Sending...',
      sent: 'Thanks for reaching out! Your message has been received.',
      openMailApp: 'Also open in your email app →',
      errorDefault: 'Could not send message. Please check your details.',
      errorNetwork: 'Network error. You can email Luka directly using the link on the left.',
    },
    resume: {
      summary: 'Summary',
      skills: 'Skills',
      projects: 'Selected Projects',
      journey: 'Journey',
      downloadCv: 'Download CV',
      closeAria: 'Close CV preview',
    },
    footer: {
      builtWith: 'Built with React & Tailwind',
    },
    chat: {
      subtitle: "Luka's Assistant",
      welcome:
        "Hi, I'm Nugzari — Luka's AI assistant. Ask me about his projects (3D Car Showcase, Shuzebi, Shuzebi Admin), skills, timeline, CV, or how to get in touch.",
      placeholder: 'Ask Nugzari...',
      thinking: 'Thinking...',
      unavailable: 'Assistant unavailable',
      quickPrompts: [
        "What are Luka's main skills?",
        'Tell me about Shuzebi & Admin',
        'Tell me about 3D Car Showcase',
        'How can I hire or contact Luka?',
      ],
      quickSkills: 'Quick Skills Info',
      quickProjects: 'Quick Projects Info',
      quickContact: 'Quick Contact Info',
    },
  },
  ka: {
    nav: {
      home: 'მთავარი',
      about: 'ჩემ შესახებ',
      projects: 'პროექტები',
      contact: 'კონტაქტი',
      toggleSnow: 'თოვლის ეფექტი',
      toggleThemeLight: 'ნათელი თემა',
      toggleThemeDark: 'მუქი თემა',
      openMenu: 'მენიუს გახსნა',
      closeMenu: 'მენიუს დახურვა',
    },
    hero: {
      yearsOld: 'წლის',
      lineOne: 'Front-End',
      lineTwo: 'დეველოპერი.',
      subtitle:
        'ვქმნი თანამედროვე, სწრაფ და ვიზუალურად გამორჩეულ ვებგამოცდილებებს. ფოკუსირებული ვარ გლუვ ინტერაქციებზე, დახვეწილ დიზაინსა და სუფთა კოდზე.',
      primaryCta: 'ნახე პროექტები',
      secondaryCta: 'ჩემ შესახებ',
      scrollAria: 'უნარებზე ჩასვლა',
    },
    home: {
      beyondTitleA: 'კოდს',
      beyondTitleB: 'მიღმა',
      beyondSubtitle:
        'მარტო კოდს არ ვწერ — ვქმნი სრულყოფილ პროდუქტებს და ვზრუნავ იმაზე, როგორ მუშაობს და იგრძნობა ინტერფეისი რეალურ მომხმარებელთან.',
      viewStack: 'ნახე სრული სტეკი',
      features: [
        {
          title: 'UI/UX არქიტექტურა',
          desc: 'დიზაინს ვაქცევ სუფთა, რესპონსიულ ინტერფეისად, რომელიც ყველა ეკრანზე ზუსტად მუშაობს — გლუვი ანიმაციებით და ხელმისაწვდომობის დაცვით.',
        },
        {
          title: 'სიჩქარე პირველ რიგში',
          desc: 'ყურადღებას ვაქცევ სისწრაფესა და მომხმარებლის გამოცდილებას. ვოპტიმიზებ ჩატვირთვის დროს და ანიმაციებს თანამედროვე ინსტრუმენტებით.',
        },
        {
          title: 'მასშტაბირებადი სისტემები',
          desc: 'ვწერ სუფთა, ტიპიზებულ კოდს, რომელიც მარტივად იზრდება და ნარჩუნდება. ვიყენებ მრავალჯერად კომპონენტებსა და მკაფიო არქიტექტურას.',
        },
      ],
      featuredLabel: 'გამორჩეული პროექტი',
      featuredCaseStudy: 'დეტალური განხილვა',
      featuredLiveDemo: 'ლაივ დემო',
      featuredAllProjects: 'ყველა პროექტი',
    },
    about: {
      greeting: 'მე ვარ',
      bioTemplate: (age) =>
        `${age} წლის თვითნასწავლი ფრონტენდ დეველოპერი თბილისიდან. კოდის წერა 14 წლის ასაკში დავიწყე და ახლა ვქმნი React, TypeScript, 3D და ელ-კომერციის აპლიკაციებს.`,
      downloadCv: 'CV-ს ჩამოტვირთვა',
      previewCv: 'CV-ს ნახვა',
      storyTitle: 'ისტორია',
      storyParagraphs: (age) => [
        'პროგრამირება 14 წლის ასაკში ინტერესის გამო დავიწყე. მცირე HTML, CSS და JavaScript ექსპერიმენტები მალევე გადაიქცა თანამედროვე ვებგამოცდილებების შექმნის ვნებად.',
        `ახლა, ${age} წლის ასაკში, ვქმნი რესპონსიულ აპლიკაციებს React, TypeScript, Tailwind CSS და Framer Motion-ის გამოყენებით. მთავარი მიზანია სწრაფი, ინტუიციური და დახვეწილი ინტერფეისები.`,
      ],
      traits: ['თვითნასწავლი', 'UI-ზე ორიენტირებული', 'ღია შეთავაზებებისთვის'],
      arsenalTitle: 'ტექნოლოგიები',
      journeyTitle: 'განვითარების გზა',
      exploringLabel: 'ამჟამად ვსწავლობ',
      exploringTitle: 'WebGL & 3D გამოცდილებები',
      exploringDesc:
        'ბრაუზერის შესაძლებლობების გაფართოება Three.js, React Three Fiber და შეიდერების დახმარებით.',
      exploringCta: 'ნახე 3D Car Showcase',
      yearsOldLabel: 'წლის',
      levels: {
        Proficient: 'გამოცდილი',
        Intermediate: 'საშუალო',
        Learning: 'ვსწავლობ',
      },
      categories: {
        Frontend: 'ფრონტენდი',
        Language: 'ენა',
        Styling: 'სტილიზაცია',
        Animation: 'ანიმაცია',
        Backend: 'ბექენდი',
        '3D & WebGL': '3D და WebGL',
      },
      timeline: [
        {
          ageLabel: '14 წლის',
          title: 'დავიწყე კოდის წერა',
          description:
            'ინტერესის გამო ვისწავლე HTML, CSS და JavaScript და ავაწყვე პირველი მცირე ვებგვერდები და UI ექსპერიმენტები.',
        },
        {
          ageLabel: '15 წლის',
          title: 'React, TypeScript და 3D ვები',
          description:
            'გადავედი React და TypeScript-ზე, ავითვისე კომპონენტების არქიტექტურა და შევქმენი ინტერაქტიული 3D Car Showcase Three.js-ით.',
        },
        {
          ageLabel: '16 წლის',
          title: 'ელ-კომერცია და ადმინ სისტემები',
          description:
            'შევქმენი Shuzebi და Shuzebi Admin — Framer Motion ანიმაციებით, მრავალენოვანი მხარდაჭერითა და ანალიტიკით.',
        },
      ],
    },
    projects: {
      title: 'რჩეული პროექტები',
      subtitle:
        'აირჩიე ნებისმიერი პროექტი დეტალური განხილვის, ტექნოლოგიების ან ლაივ დემოს სანახავად.',
      allFilter: 'ყველა',
      caseStudy: 'განხილვა',
      overview: 'მიმოხილვა',
      challenge: 'გამოწვევა',
      approach: 'გადაწყვეტა',
      highlights: 'მთავარი დეტალები',
      liveDemo: 'ლაივ დემო',
      stack: 'ტექნოლოგიები',
      bySlug: {
        '3d-car-showcase': {
          role: 'Frontend & 3D დეველოპერი',
          description:
            'ინტერაქტიული 3D ავტომობილის პორტფოლიო ფერის შეცვლით, ავტო-როტაციით, ფარების და კარების ანიმაციით.',
          overview:
            'ბრაუზერში მომუშავე 3D შოურუმი, სადაც მომხმარებელს შეუძლია ავტომობილის ყველა კუთხიდან დათვალიერება და ფერების შეცვლა რეალურ დროში.',
          challenge:
            'დეტალური 3D სცენის გლუვად ჩვენება როგორც დესკტოპზე, ისე მობილურ მოწყობილობებზე მარტივი მართვით.',
          solution:
            'ავაწყვე რესპონსიული React Three Fiber კამერის კონტროლი, კარებისა და ფარების მსუბუქი მდგომარეობები და სუფთა UI.',
          highlights: [
            'ავტომობილის ფერის შეცვლა რეალურ დროში',
            'გლუვი ავტო-როტაცია და კამერის კონტროლი',
            'ანიმირებული კარები და ფარების ჩართვა/გამორთვა',
            'მორგებულია დესკტოპსა და მობილურზე',
          ],
        },
        shuzebi: {
          role: 'Frontend დეველოპერი და UI დიზაინერი',
          description:
            'პრემიუმ სნიქერების ელ-კომერციის ვებგვერდი დახვეწილი ანიმაციებით, მრავალენოვანი მხარდაჭერითა და თანამედროვე დიზაინით.',
          overview:
            'Shuzebi არის თანამედროვე ონლაინ მაღაზია, შექმნილი სწრაფი ნავიგაციისთვის, პროდუქტების გამორჩეული წარდგენისა და მრავალენოვანი მომხმარებლისთვის.',
          challenge:
            'მდიდარი ანიმაციებისა და მრავალენოვანი კონტენტის შეთავსება სწრაფ სქროლთან და მარტივ მობილურ ნავიგაციასთან.',
          solution:
            'გავაერთიანე React, TypeScript, Framer Motion და Lenis სქროლი მოდულურ პროდუქტის ბარათებთან და სუფთა რესპონსიულ დიზაინთან.',
          highlights: [
            'გლუვი სქროლი და Framer Motion გადასვლები',
            'მრავალენოვანი მაღაზიის მხარდაჭერა',
            'თანამედროვე კატალოგი და რესპონსიული გვერდები',
            'დახვეწილი ტიპოგრაფია და მუქი პრემიუმ სტილი',
          ],
        },
        'shuzebi-admin': {
          role: 'Frontend დეველოპერი',
          description:
            'Shopify-ის სტილის ადმინ პანელი სნიქერების ბრენდისთვის — გლუვი ანიმაციებით, მინიმალისტური დიზაინითა და ანალიტიკით.',
          overview:
            'Shuzebi-ის მართვის პანელი, რომელიც მაღაზიის მფლობელს აძლევს მარტივ ხედს გაყიდვების გრაფიკებზე, შეკვეთებსა და მარაგებზე.',
          challenge:
            'მრავალმონაცემიანი მეტრიკებისა და მართვის პანელების ჩვენება მშვიდად, გასაგებად და მობილურზეც მოსახერხებლად.',
          solution:
            'შევქმენი მოდულური ვიჯეტები Recharts გრაფიკებით, Lucide იკონებითა და ტიპიზებული React მდგომარეობით.',
          highlights: [
            'Shopify-ის შთაგონებით შექმნილი სუფთა პანელი',
            'ინტერაქტიული ანალიტიკა Recharts-ით',
            'მარაგებისა და შეკვეთების სწრაფი მიმოხილვა',
            'რესპონსიული საიდბარი და ადაპტური ბადე',
          ],
        },
        visagex: {
          role: 'Frontend დეველოპერი და UI დიზაინერი',
          description:
            'AI სახის ანალიზის ვებ-აპლიკაცია, რომელიც აანალიზებს 468 სახის წერტილს და აფასებს პროპორციებს, სიმეტრიასა და ჰარმონიას 1–10 შკალით.',
          overview:
            'Visage X არის თანამედროვე მუქი სტილის AI სახის ანალიზის ინტერფეისი, რომელიც აერთიანებს ნეირონული სკანირების ვიზუალურ ეფექტებს და მკაფიო სიმეტრიისა და სიზუსტის მეტრიკებს.',
          challenge:
            'AI ანალიზის მეტრიკების, სკანირების უკუკავშირისა და მეთოდოლოგიის გასაგებ, სანდო და სუფთა ინტერფეისში წარდგენა ზედმეტი გადატვირთვის გარეშე.',
          solution:
            'შევქმენი იისფერ-ცისფერი მუქი ესთეტიკა ინტერაქტიული პორტრეტის სკანირების ჩარჩოთი, სიზუსტისა და სიმეტრიის ბეიჯებით, თემის გადამრთველით და მკაფიო ნავიგაციით.',
          highlights: [
            'AI 468 სახის წერტილის ჰარმონიის შეფასება (1–10)',
            'ანიმირებული პორტრეტის სკანირების ჩარჩო და მეტრიკები',
            'მუქი ფუტურისტული UI იისფერ-ცისფერი აქცენტებით',
            'ანალიზატორის, მეთოდოლოგიის, ფასებისა და ჰაბის სექციები',
          ],
        },
      },
    },
    contact: {
      kicker: 'კონტაქტი',
      heading: 'შევქმნათ რაღაც გამორჩეული ერთად.',
      availability:
        'ღია ვარ ფრილანს პროექტებისა და ჯუნიორ პოზიციებისთვის. მომწერეთ თანამშრომლობაზე, პროექტზე ან ნებისმიერ შეკითხვაზე.',
      copy: 'კოპირება',
      copied: 'დაკოპირდა',
      downloadCv: 'CV-ს ჩამოტვირთვა',
      previewCv: 'CV-ს ნახვა',
      nameLabel: 'სახელი',
      namePlaceholder: 'თქვენი სახელი',
      emailLabel: 'ელ-ფოსტა',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'შეტყობინება',
      messagePlaceholder: 'მომწერეთ პროექტის, როლის ან იდეის შესახებ...',
      replyHint: 'ჩვეულებრივ ვპასუხობ 24 საათში.',
      send: 'გაგზავნა',
      sending: 'იგზავნება...',
      sent: 'მადლობა! თქვენი შეტყობინება მიღებულია.',
      openMailApp: 'გახსენით ელ-ფოსტის აპში →',
      errorDefault: 'შეტყობინება ვერ გაიგზავნა. გთხოვთ გადაამოწმოთ მონაცემები.',
      errorNetwork: 'კავშირის შეცდომა. შეგიძლიათ მომწეროთ პირდაპირ მითითებულ ელ-ფოსტაზე.',
    },
    resume: {
      summary: 'მოკლე მიმოხილვა',
      skills: 'უნარები',
      projects: 'რჩეული პროექტები',
      journey: 'გამოცდილების გზა',
      downloadCv: 'CV-ს ჩამოტვირთვა',
      closeAria: 'CV-ს დახურვა',
    },
    footer: {
      builtWith: 'შექმნილია React და Tailwind-ით',
    },
    chat: {
      subtitle: 'ლუკას ასისტენტი',
      welcome:
        'გამარჯობა, მე ვარ ნუგზარი — ლუკას AI ასისტენტი. მკითხეთ მის პროექტებზე (3D Car Showcase, Shuzebi, Shuzebi Admin), უნარებზე, CV-ზე ან დაკავშირების შესახებ.',
      placeholder: 'ჰკითხე ნუგზარის...',
      thinking: 'ვფიქრობ...',
      unavailable: 'ასისტენტი მიუწვდომელია',
      quickPrompts: [
        'რა არის ლუკას მთავარი უნარები?',
        'მომიყევი Shuzebi და Admin-ზე',
        'მომიყევი 3D Car Showcase-ზე',
        'როგორ დავუკავშირდე ლუკას?',
      ],
      quickSkills: 'უნარების ინფო',
      quickProjects: 'პროექტების ინფო',
      quickContact: 'კონტაქტის ინფო',
    },
  },
};
