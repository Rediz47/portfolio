export type Language = 'en' | 'ka';

export interface LocalizedProjectCopy {
  role: string;
  description: string;
  overview: string;
  challenge: string;
  solution: string;
  outcomes: string[];
  highlights: string[];
}

export interface TranslationSchema {
  nav: {
    work: string;
    about: string;
    contact: string;
    toggleSnowOn: string;
    toggleSnowOff: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    badge: string;
    headline: string;
    subline: string;
    primaryCta: string;
    secondaryCta: string;
  };
  home: {
    featuredLabel: string;
    featuredHeading: string;
    featuredPrevAria: string;
    featuredNextAria: string;
    featuredCaseStudy: string;
    featuredLiveDemo: string;
  };
  about: {
    heading: string;
    kicker: string;
    lines: (age: number) => [string, string];
    timeline: Array<{
      year: string;
      ageLabel: string;
      label: string;
      detail: string;
      projectSlug?: string;
    }>;
    stats: {
      age: string;
      since: string;
      shipped: string;
      languages: string;
    };
    skillsLabel: string;
    skillUsedIn: string;
    skillLevels: Record<'Proficient' | 'Intermediate' | 'Learning', string>;
    chapterPrevAria: string;
    chapterNextAria: string;
    viewProject: string;
    learningNextLabel: string;
    learningNext: string;
  };
  projects: {
    caseStudy: string;
    overview: string;
    challenge: string;
    approach: string;
    outcomes: string;
    highlights: string;
    liveDemo: string;
    sourceCode: string;
    githubProfile: string;
    stack: string;
    bySlug: Record<string, LocalizedProjectCopy>;
  };
  contact: {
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
    sentSaved: string;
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
    openTooltip: string;
    closeTooltip: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  en: {
    nav: {
      work: 'Work',
      about: 'About',
      contact: 'Contact',
      toggleSnowOn: 'Turn on snow effect',
      toggleSnowOff: 'Turn off snow effect',
      toggleThemeLight: 'Switch to light mode',
      toggleThemeDark: 'Switch to dark mode',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      badge: 'Open to work',
      headline: 'I build online stores, 3D and AI apps.',
      subline: 'Luka, self-taught, Tbilisi.',
      primaryCta: 'See work',
      secondaryCta: 'Contact',
    },
    home: {
      featuredLabel: 'Selected Work',
      featuredHeading: 'Work',
      featuredPrevAria: 'Previous project',
      featuredNextAria: 'Next project',
      featuredCaseStudy: 'View project',
      featuredLiveDemo: 'Live site',
    },
    about: {
      heading: 'About',
      kicker: 'Tbilisi, Georgia',
      lines: (age) => [
        `Luka, ${age}. From Tbilisi.`,
        'Building fast, interactive web apps.',
      ],
      timeline: [
        {
          year: '2024',
          ageLabel: 'Basics',
          label: 'Basics',
          detail: 'HTML, CSS & JS.',
        },
        {
          year: '2025',
          ageLabel: '3D & React',
          label: '3D & React',
          detail: 'React, TypeScript & Three.js.',
          projectSlug: '3d-car-showcase',
        },
        {
          year: '2026',
          ageLabel: 'Live apps',
          label: 'Live apps',
          detail: 'Store, dashboard & AI app.',
          projectSlug: 'shuzebi',
        },
      ],
      stats: {
        age: 'Years old',
        since: 'Coding since',
        shipped: 'Live projects',
        languages: 'Languages',
      },
      skillsLabel: 'Core stack',
      skillUsedIn: 'Featured in',
      skillLevels: {
        Proficient: 'Strong',
        Intermediate: 'Solid',
        Learning: 'Building',
      },
      chapterPrevAria: 'Previous year',
      chapterNextAria: 'Next year',
      viewProject: 'Open case study',
      learningNextLabel: 'Next',
      learningNext: 'GLSL shaders.',
    },
    projects: {
      caseStudy: 'Case study',
      overview: 'Overview',
      challenge: 'The challenge',
      approach: 'Approach',
      outcomes: 'Shipped outcomes',
      highlights: 'Highlights',
      liveDemo: 'Live demo',
      sourceCode: 'View source',
      githubProfile: 'GitHub profile',
      stack: 'Stack',
      bySlug: {
        '3d-car-showcase': {
          role: 'Interactive 3D',
          description: 'Interactive 3D car showroom.',
          overview:
            'Browser-based 3D showroom where visitors inspect a car from every angle, change paint colors live, and trigger doors and headlights.',
          challenge:
            'Keeping a detailed 3D scene smooth on both desktop and mobile without cluttered controls.',
          solution:
            'Built responsive React Three Fiber camera controls with lightweight state-driven toggles and a quiet HUD.',
          outcomes: [
            'Live 3D paint switcher & orbit camera',
            'Animated doors and headlight toggles',
            'Desktop and mobile tuned WebGL layout',
          ],
          highlights: [
            'Real-time paint color switcher',
            'Smooth auto-rotation and orbit camera',
            'Animated doors and headlights',
            'Tuned for desktop and mobile',
          ],
        },
        shuzebi: {
          role: 'E-commerce',
          description: 'Bilingual sneaker storefront.',
          overview:
            'Modern sneaker storefront built for smooth browsing, bold product photography, and fast English/Georgian switching.',
          challenge:
            'Blending rich motion and two languages while keeping scrolling crisp on phones.',
          solution:
            'Combined React, TypeScript, Framer Motion, and Lenis smooth scroll with clean responsive cards.',
          outcomes: [
            'Instant EN / KA storefront language toggle',
            'Smooth scroll and responsive product views',
            'Deployed live on Netlify',
          ],
          highlights: [
            'Smooth scroll and motion transitions',
            'English and Georgian support',
            'Modern sneaker catalog',
            'Clean, high-contrast aesthetic',
          ],
        },
        'shuzebi-admin': {
          role: 'Admin Panel',
          description: 'Live orders & sales dashboard.',
          overview:
            'Companion operations dashboard for Shuzebi to track sales charts, orders, and inventory calmly.',
          challenge:
            'Showing dense store metrics clearly without feeling noisy on smaller screens.',
          solution:
            'Structured modular cards with Recharts visuals, Lucide icons, and type-safe state.',
          outcomes: [
            'Interactive Recharts sales & order charts',
            'Responsive sidebar and inventory views',
            'Type-safe React dashboard state',
          ],
          highlights: [
            'Clean Shopify-style layout',
            'Interactive Recharts analytics',
            'Order and inventory views',
            'Responsive sidebar and grid',
          ],
        },
        visagex: {
          role: 'AI Web App',
          description: 'AI face landmark scanner.',
          overview:
            'Dark-mode AI face analysis interface built around landmark scanning with clear precision and symmetry scores.',
          challenge:
            'Presenting AI metrics and pricing in a calm, trustworthy, high-contrast interface.',
          solution:
            'Designed a violet-to-cyan dark layout with a clean scan frame, symmetry readouts, and light/dark switch.',
          outcomes: [
            '468-point facial harmony scoring UI (1–10)',
            'Interactive scan frame with symmetry readouts',
            'Light and dark themes with live pricing flow',
          ],
          highlights: [
            '468 facial landmark scoring (1–10)',
            'Portrait scan frame with readouts',
            'Dark UI with theme toggle',
            'Analyzer, methodology, and pricing views',
          ],
        },
      },
    },
    contact: {
      heading: 'Contact',
      availability: 'Open to freelance and junior jobs.',
      copy: 'Copy',
      copied: 'Copied',
      downloadCv: 'Download CV',
      previewCv: 'Preview CV',
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Tell me about your project or role...',
      replyHint: 'I usually reply within 24 hours.',
      send: 'Send message',
      sending: 'Sending...',
      sent: 'Thanks — your message has been sent.',
      sentSaved:
        'Your draft is saved. Direct email delivery is not connected yet — tap below to send it from your email app.',
      openMailApp: 'Open in email app →',
      errorDefault: 'Could not send message. Please check your details.',
      errorNetwork: 'Network error. Email me directly using the link above.',
    },
    resume: {
      summary: 'Summary',
      skills: 'Skills',
      projects: 'Projects',
      journey: 'Timeline',
      downloadCv: 'Download CV',
      closeAria: 'Close CV preview',
    },
    footer: {
      builtWith: 'React · TypeScript',
    },
    chat: {
      subtitle: 'Ask about Luka',
      welcome: 'Ask me about my work.',
      placeholder: 'Ask something...',
      thinking: 'Thinking...',
      unavailable: 'Assistant unavailable',
      quickPrompts: ['Projects', 'Skills', 'Contact'],
      quickSkills: 'Skills',
      quickProjects: 'Projects',
      quickContact: 'Contact',
      openTooltip: 'Ask about my work',
      closeTooltip: 'Close chat',
    },
  },
  ka: {
    nav: {
      work: 'ნამუშევრები',
      about: 'ჩემ შესახებ',
      contact: 'კონტაქტი',
      toggleSnowOn: 'თოვლის ჩართვა',
      toggleSnowOff: 'თოვლის გამორთვა',
      toggleThemeLight: 'ნათელი თემა',
      toggleThemeDark: 'მუქი თემა',
      openMenu: 'მენიუს გახსნა',
      closeMenu: 'მენიუს დახურვა',
    },
    hero: {
      badge: 'ღია ვარ პროექტებზე',
      headline: 'ვქმნი ონლაინ მაღაზიებს, 3D და AI აპებს.',
      subline: 'ლუკა, თვითნასწავლი, თბილისი.',
      primaryCta: 'ნამუშევრები',
      secondaryCta: 'კონტაქტი',
    },
    home: {
      featuredLabel: 'რჩეული ნამუშევრები',
      featuredHeading: 'ნამუშევრები',
      featuredPrevAria: 'წინა პროექტი',
      featuredNextAria: 'შემდეგი პროექტი',
      featuredCaseStudy: 'დეტალები',
      featuredLiveDemo: 'საიტი',
    },
    about: {
      heading: 'ჩემ შესახებ',
      kicker: 'თბილისი, საქართველო',
      lines: (age) => [
        `ლუკა, ${age} წლის. თბილისი.`,
        'სწრაფი, ინტერაქტიული ვებ აპები.',
      ],
      timeline: [
        {
          year: '2024',
          ageLabel: 'საფუძვლები',
          label: 'საფუძვლები',
          detail: 'HTML, CSS და JS.',
        },
        {
          year: '2025',
          ageLabel: 'React და 3D',
          label: 'React და 3D',
          detail: 'React, TypeScript და Three.js.',
          projectSlug: '3d-car-showcase',
        },
        {
          year: '2026',
          ageLabel: 'ლაივ აპები',
          label: 'ლაივ აპები',
          detail: 'მაღაზია, პანელი და AI.',
          projectSlug: 'shuzebi',
        },
      ],
      stats: {
        age: 'წლის',
        since: 'კოდინგიდან',
        shipped: 'პროექტი',
        languages: 'ენა',
      },
      skillsLabel: 'ტექნოლოგიები',
      skillUsedIn: 'გამოყენებულია',
      skillLevels: {
        Proficient: 'ძლიერი',
        Intermediate: 'მყარი',
        Learning: 'ვსწავლობ',
      },
      chapterPrevAria: 'წინა წელი',
      chapterNextAria: 'შემდეგი წელი',
      viewProject: 'განხილვის ნახვა',
      learningNextLabel: 'შემდეგი',
      learningNext: 'GLSL შეიდერები.',
    },
    projects: {
      caseStudy: 'განხილვა',
      overview: 'მიმოხილვა',
      challenge: 'გამოწვევა',
      approach: 'გადაწყვეტა',
      outcomes: 'შედეგები და სქოუპი',
      highlights: 'მთავარი დეტალები',
      liveDemo: 'ლაივ დემო',
      sourceCode: 'კოდის ნახვა',
      githubProfile: 'GitHub პროფილი',
      stack: 'ტექნოლოგიები',
      bySlug: {
        '3d-car-showcase': {
          role: 'ინტერაქტიული 3D',
          description: 'ინტერაქტიული 3D ავტო შოურუმი.',
          overview:
            'ბრაუზერის 3D შოურუმი, სადაც მანქანას ყველა კუთხიდან ათვალიერებთ, ფერს ცვლით და კარებსა და ფარებს ამოძრავებთ.',
          challenge: 'დეტალური 3D სცენის გლუვი მუშაობა დესკტოპსა და მობილურზე.',
          solution: 'მსუბუქი React Three Fiber კამერის კონტროლი და სუფთა მართვის პანელი.',
          outcomes: [
            'ფერის ცვლა და 3D ორბიტ კამერა',
            'ანიმირებული კარები და ფარების მართვა',
            'დესკტოპზე და მობილურზე მორგებული 3D',
          ],
          highlights: [
            'ფერის შეცვლა რეალურ დროში',
            'ავტო-როტაცია და კამერის კონტროლი',
            'ანიმირებული კარები და ფარები',
            'დესკტოპზე და მობილურზე მორგებული',
          ],
        },
        shuzebi: {
          role: 'ონლაინ მაღაზია',
          description: 'ორენოვანი სნიქერების მაღაზია.',
          overview:
            'თანამედროვე სნიქერების მაღაზია სწრაფი ნავიგაციით, ანიმაციებით და ქართულ/ინგლისური მხარდაჭერით.',
          challenge: 'მდიდარი ანიმაციებისა და ორი ენის შერწყმა მარტივ მობილურ სქროლთან.',
          solution: 'React, TypeScript, Framer Motion და Lenis სუფთა რესპონსიულ ბარათებთან.',
          outcomes: [
            'მყისიერი EN / KA ენის გადართვა',
            'გლუვი სქროლი და რესპონსიული კატალოგი',
            'გაშვებულია ლაივში Netlify-ზე',
          ],
          highlights: [
            'გლუვი სქროლი და გადასვლები',
            'ქართული და ინგლისური ენები',
            'თანამედროვე კატალოგი',
            'მკაფიო კონტრასტული დიზაინი',
          ],
        },
        'shuzebi-admin': {
          role: 'ადმინ პანელი',
          description: 'შეკვეთებისა და გაყიდვების პანელი.',
          overview:
            'Shuzebi-ის მართვის პანელი გაყიდვების გრაფიკების, შეკვეთებისა და მარაგებისთვის.',
          challenge: 'ბევრი მეტრიკის მშვიდად და გასაგებად ჩვენება პატარა ეკრანებზეც.',
          solution: 'მოდულური ბარათები Recharts გრაფიკებით და Lucide იკონებით.',
          outcomes: [
            'ინტერაქტიული Recharts გრაფიკები',
            'რესპონსიული საიდბარი და მარაგები',
            'ტიპ-უსაფრთხო React მართვის პანელი',
          ],
          highlights: [
            'Shopify-ის სტილის სუფთა ხედი',
            'ინტერაქტიული Recharts გრაფიკები',
            'შეკვეთებისა და მარაგების მართვა',
            'რესპონსიული საიდბარი და ბადე',
          ],
        },
        visagex: {
          role: 'AI ვებ აპი',
          description: 'AI სახის წერტილების სკანერი.',
          overview:
            'მუქი სტილის AI სახის ანალიზის ინტერფეისი სიმეტრიისა და პროპორციების ზუსტი შეფასებით.',
          challenge: 'AI მეტრიკებისა და ფასების ჩვენება მშვიდ, სანდო და სუფთა დიზაინში.',
          solution: 'იისფერ-ცისფერი მუქი ინტერფეისი სკანირების ჩარჩოთი და თემის გადამრთველით.',
          outcomes: [
            '468 წერტილის ჰარმონიის შეფასება (1–10)',
            'სკანირების ჩარჩო და სიმეტრიის მეტრიკები',
            'მუქი/ნათელი თემა და ფასების ხედი',
          ],
          highlights: [
            '468 სახის წერტილის შეფასება (1–10)',
            'პორტრეტის სკანირების ჩარჩო',
            'მუქი UI თემის გადამრთველით',
            'ანალიზატორი, მეთოდოლოგია და ფასები',
          ],
        },
      },
    },
    contact: {
      heading: 'კონტაქტი',
      availability: 'ღია ვარ ფრილანს და ჯუნიორ პოზიციებზე.',
      copy: 'კოპირება',
      copied: 'დაკოპირდა',
      downloadCv: 'CV-ს ჩამოტვირთვა',
      previewCv: 'CV-ს ნახვა',
      nameLabel: 'სახელი',
      namePlaceholder: 'თქვენი სახელი',
      emailLabel: 'ელ-ფოსტა',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'შეტყობინება',
      messagePlaceholder: 'მომწერეთ პროექტზე ან პოზიციაზე...',
      replyHint: 'ჩვეულებრივ ვპასუხობ 24 საათში.',
      send: 'გაგზავნა',
      sending: 'იგზავნება...',
      sent: 'მადლობა — შეტყობინება გაიგზავნა.',
      sentSaved:
        'შეტყობინება შენახულია. პირდაპირი ელ-ფოსტის სერვისი ჯერ არ არის მიბმული — გასაგზავნად გახსენით ელ-ფოსტის აპი.',
      openMailApp: 'ელ-ფოსტის აპში გახსნა →',
      errorDefault: 'შეტყობინება ვერ გაიგზავნა.',
      errorNetwork: 'კავშირის შეცდომა. მომწერეთ ზემოთ მითითებულ ფოსტაზე.',
    },
    resume: {
      summary: 'მიმოხილვა',
      skills: 'ტექნოლოგიები',
      projects: 'პროექტები',
      journey: 'გზა',
      downloadCv: 'CV-ს ჩამოტვირთვა',
      closeAria: 'CV-ს დახურვა',
    },
    footer: {
      builtWith: 'React · TypeScript',
    },
    chat: {
      subtitle: 'ჰკითხე ლუკაზე',
      welcome: 'მკითხე ჩემს ნამუშევრებზე.',
      placeholder: 'მკითხე...',
      thinking: 'ვფიქრობ...',
      unavailable: 'ასისტენტი მიუწვდომელია',
      quickPrompts: ['პროექტები', 'ტექნოლოგიები', 'კონტაქტი'],
      quickSkills: 'ტექნოლოგიები',
      quickProjects: 'პროექტები',
      quickContact: 'კონტაქტი',
      openTooltip: 'მკითხე ნამუშევრებზე',
      closeTooltip: 'ჩატის დახურვა',
    },
  },
};
