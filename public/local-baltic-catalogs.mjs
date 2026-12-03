const tallinnActivities = [
  {
    id: 'local-tallinn-old-town', name: 'Tallinn Old Town', city: 'Tallinn Old Town', vibe: 'culture', tag: 'Historic quarter', free: true,
    img: '/images/local-baltics/tallinn-old-town.webp',
    desc: 'Follow cobbled lanes from the medieval lower town up to Toompea.',
    why: 'The streets and public viewpoints make a good self-guided walk; individual attractions may charge admission.',
    link: 'https://www.visittallinn.ee/eng/visitor/ideas-tips/tips-and-guides/tallinn-old-town'
  },
  {
    id: 'local-tallinn-kadriorg-park', name: 'Kadriorg Park', city: 'Kadriorg, Tallinn', vibe: 'nature', tag: 'Public park', free: true,
    img: '/images/local-baltics/kadriorg-park.webp',
    desc: 'Stroll past formal gardens and ponds in the park surrounding Kadriorg Palace.',
    why: 'The park is a separate outing from the palace museums, which have their own admission.',
    link: 'https://visitestonia.com/en/kadriorg-park'
  },
  {
    id: 'local-tallinn-seaplane-harbour', name: 'Seaplane Harbour', city: 'Kalamaja, Tallinn', vibe: 'culture', tag: 'Maritime museum',
    img: '/images/local-baltics/seaplane-harbour.webp',
    desc: 'Discover maritime history in the waterfront hangars that house the submarine Lembit.',
    why: 'Check the maritime museum for admission and which ships or exhibits you can visit.',
    link: 'https://meremuuseum.ee/lennusadam/en/'
  },
  {
    id: 'local-tallinn-telliskivi', name: 'Telliskivi Creative City', city: 'Telliskivi, Tallinn', vibe: 'culture', tag: 'Creative district',
    img: '/images/local-baltics/telliskivi-creative-city.webp',
    desc: 'Explore a former industrial complex now home to galleries, studios, shops and cafés.',
    why: 'Check the district’s directory for individual galleries and venues.',
    link: 'https://telliskivi.cc/en/'
  },
  {
    id: 'local-tallinn-estonian-open-air-museum', name: 'Estonian Open Air Museum', city: 'Rocca al Mare, Tallinn', vibe: 'culture', tag: 'Open-air museum',
    img: '/images/local-baltics/estonian-open-air-museum.webp',
    desc: 'Walk between farmhouses, windmills and other buildings that tell the story of rural Estonia.',
    why: 'Check the museum for admission and access to individual buildings before you go.',
    link: 'https://evm.ee/en'
  },
  {
    id: 'local-tallinn-fotografiska', name: 'Fotografiska Tallinn', city: 'Telliskivi, Tallinn', vibe: 'culture', tag: 'Photography museum',
    img: '/images/local-baltics/fotografiska-tallinn.webp',
    desc: 'See contemporary photography in a repurposed industrial building in Telliskivi.',
    why: 'Check the museum for its current exhibitions and admission.',
    link: 'https://tallinn.fotografiska.com/en/visit'
  }
];

const vilniusActivities = [
  {
    id: 'local-vilnius-gediminas-tower', name: 'Gediminas Castle Tower', city: 'Vilnius', vibe: 'culture', tag: 'Historic tower',
    img: '/images/local-baltics/gediminas-castle-tower.webp',
    desc: 'Visit the surviving Upper Castle tower for exhibits and a view across Vilnius.',
    why: 'Check visitor information for museum admission and access to Castle Hill.',
    link: 'https://www.govilnius.lt/visit-vilnius/places/the-gediminas-tower'
  },
  {
    id: 'local-vilnius-bernardine-garden', name: 'Bernardine Garden', city: 'Vilnius', vibe: 'nature', tag: 'Public garden', free: true,
    img: '/images/local-baltics/bernardine-garden.webp',
    desc: 'Take a quiet walk beside the Vilnia River through a garden with fountains and planted paths.',
    why: 'The park is at the foot of Castle Hill. Check the visitor page before you go.',
    link: 'https://www.govilnius.lt/visit-vilnius/places/bernardine-garden'
  },
  {
    id: 'local-vilnius-grand-dukes-palace', name: 'Palace of the Grand Dukes of Lithuania', city: 'Vilnius', vibe: 'culture', tag: 'Palace museum',
    img: '/images/local-baltics/grand-dukes-palace.webp',
    desc: 'Explore archaeological remains and reconstructed interiors at Lithuania’s former royal residence.',
    why: 'The museum describes its visitor routes and admission options.',
    link: 'https://www.valdovurumai.lt/en/'
  },
  {
    id: 'local-vilnius-cathedral-square', name: 'Cathedral Square', city: 'Vilnius', vibe: 'culture', tag: 'Public square', free: true,
    img: '/images/local-baltics/cathedral-square.webp',
    desc: 'Cross the open square beside the cathedral and its freestanding bell tower.',
    why: 'Look for the Stebuklas tile set into the paving; the tourism page explains its story.',
    link: 'https://www.govilnius.lt/visit-vilnius/places/miracle-tile'
  },
  {
    id: 'local-vilnius-museum-of-occupations', name: 'Museum of Occupations and Freedom Fights', city: 'Vilnius', vibe: 'culture', tag: 'History museum',
    img: '/images/local-baltics/museum-of-occupations.webp',
    desc: 'Learn about Soviet occupation, repression and resistance in the former KGB headquarters.',
    why: 'The museum includes former prison cells and deals with difficult history. Check visitor information before going.',
    link: 'https://www.govilnius.lt/visit-vilnius/places/museum-of-occupations-and-freedom-fights'
  },
  {
    id: 'local-vilnius-museum-of-illusions', name: 'Vilnius Museum of Illusions', city: 'Vilnius', vibe: 'culture', tag: 'Interactive museum',
    img: 'https://museumofillusions.eu/wp-content/uploads/2024/05/vilnius.jpg',
    desc: 'Try hands-on exhibits that play with perspective and perception on Vokiečių Street.',
    why: 'Check the venue for admission and visitor information.',
    link: 'https://vilnil.lt/en/'
  }
];

export const localBalticLocations = [
  {
    id: 'ee', name: 'Estonia', kind: 'country', timeZone: 'Europe/Tallinn', selectable: false,
    children: [{
      id: 'Tallinn', name: 'Tallinn', kind: 'city', activities: tallinnActivities,
      children: [
        {
          id: 'ee:pringi', name: 'Pringi, Viimsi Parish', kind: 'area',
          activities: [{
            id: 'local-ee-viimsi-open-air-museum', name: 'Viimsi Open Air Museum', city: 'Pringi, Viimsi Parish', vibe: 'culture', tag: 'Open-air museum',
            img: '/images/local-baltics/viimsi-open-air-museum.webp',
            desc: 'Visit historic coastal farm buildings and learn about fishing life on the Viimsi peninsula.',
            why: 'The museum is in Pringi, at Rohuneeme tee 53a. Check the venue for admission.',
            link: 'https://rannarahvamuuseum.ee/en/viimsi-open-air-museum/'
          }]
        },
        {
          id: 'ee:joelahtme', name: 'Jõelähtme Parish', kind: 'area',
          activities: [{
            id: 'local-ee-jagala-waterfall', name: 'Jägala Waterfall', city: 'Jõelähtme Parish', vibe: 'nature', tag: 'Waterfall',
            img: '/images/local-baltics/jagala-waterfall.webp',
            desc: 'Watch the Jägala River spill over a broad limestone ledge east of Tallinn.',
            why: 'Water flow and footing change with the weather. Stay back from the edge.',
            link: 'https://visitestonia.com/en/jagala-waterfall'
          }]
        },
        {
          id: 'ee:keila-joa', name: 'Keila-Joa', kind: 'town',
          activities: [{
            id: 'local-ee-keila-joa-waterfall', name: 'Keila-Joa Waterfall', city: 'Keila-Joa', vibe: 'nature', tag: 'Waterfall',
            img: '/images/local-baltics/keila-joa-waterfall.webp',
            desc: 'Follow the paths in Keila-Joa Park to a broad cascade on the Keila River.',
            why: 'Check trail conditions and treat the cascade as a separate outing from the nearby manor.',
            link: 'https://visitestonia.com/en/keila-waterfall'
          }]
        },
        {
          id: 'ee:laulasmaa', name: 'Laulasmaa', kind: 'area',
          activities: [{
            id: 'local-ee-arvo-part-centre', name: 'Arvo Pärt Centre', city: 'Laulasmaa', vibe: 'culture', tag: 'Music and architecture',
            img: '/images/local-baltics/arvo-part-centre.webp',
            desc: 'Discover the composer’s work in a music and archive centre set among coastal pines.',
            why: 'Check the centre for admission and what’s open to visitors.',
            link: 'https://www.arvopart.ee/en/arvo-part-centre/visit-us/'
          }]
        }
      ]
    }]
  },
  {
    id: 'lt', name: 'Lithuania', kind: 'country', timeZone: 'Europe/Vilnius', selectable: false,
    children: [{
      id: 'Vilnius', name: 'Vilnius', kind: 'city', activities: vilniusActivities,
      children: [
        {
          id: 'lt:trakai', name: 'Trakai', kind: 'town',
          activities: [{
            id: 'local-lt-trakai-island-castle', name: 'Trakai Island Castle', city: 'Trakai', vibe: 'culture', tag: 'Castle museum',
            img: '/images/local-baltics/trakai-island-castle.webp',
            desc: 'Cross the footbridges on Lake Galvė to the red-brick island castle.',
            why: 'Check Trakai’s tourism page for castle museum admission and access.',
            link: 'https://www.trakai-visit.lt/en/trakai-island-castle/'
          }]
        },
        {
          id: 'lt:kernave', name: 'Kernavė', kind: 'town',
          activities: [{
            id: 'local-lt-kernave-archaeological-site', name: 'Kernavė Archaeological Site', city: 'Kernavė', vibe: 'culture', tag: 'Archaeological site',
            img: '/images/local-baltics/kernave-archaeological-site.webp',
            desc: 'Explore the hillforts overlooking the Neris valley in Lithuania’s former medieval centre.',
            why: 'Check the reserve’s visitor information for site access and separate museum admission.',
            link: 'https://www.kernave.lt/en/archaeological-site/'
          }]
        },
        {
          id: 'lt:joneikiskes', name: 'Joneikiškės', kind: 'area',
          activities: [{
            id: 'local-lt-europos-parkas', name: 'Europos Parkas', city: 'Joneikiškės', vibe: 'culture', tag: 'Sculpture park',
            img: '/images/local-baltics/europos-parkas.webp',
            desc: 'Walk through a wooded open-air museum of large-scale sculpture and landscape art.',
            why: 'The park is in Joneikiškės, outside Vilnius. Check the museum for admission.',
            link: 'https://www.europosparkas.org/en/'
          }]
        }
      ]
    }]
  }
];
