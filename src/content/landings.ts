interface Landing {
  path: `/${string}`;
  name: string;
  preview: string;
  title: string;
  description: string;
  imageAlt: string;
  previewAlt: string;
  showOnHome: boolean;
  /** Keep the page and its links out of the site for now. */
  hidden?: boolean;
}

export const landings = {
  games: {
    path: '/games',
    name: 'Games',
    preview: 'Collect letters in Word Hop, play Christmas Arcade with a camera or blend files in Mashdown.',
    title: 'Browser games for kids and families | Bryan Eaton',
    description:
      'Play Word Hop with a keyboard or touch screen, use your camera in Christmas Arcade, or blend markdown files together in Mashdown.',
    previewAlt: 'A jump between platforms in Acorn Woods.',
    imageAlt: 'Games by Bryan Eaton. A character jumps between platforms in Word Hop.',
    showOnHome: true,
  },
  buildspace: {
    hidden: true,
    path: '/buildspace',
    name: 'BuildSpace',
    preview: 'Explore the software we build for businesses and the tools we make for developers.',
    title: 'BuildSpace Portal and developer tools | Bryan Eaton',
    description:
      'See my work on BuildSpace, explore custom software for businesses, or start building an app with Studio, Blueprint Studio and the SDK.',
    previewAlt: 'A dashboard connected to a row of business apps.',
    imageAlt: 'BuildSpace. An illustration of business apps connected to a dashboard.',
    showOnHome: true,
  },
  bible: {
    path: '/bible',
    name: 'Bible projects',
    preview: 'Read offline on a Mac, check the daily verse or spend a few minutes with VerseScapes.',
    title: 'Bible Reader for Mac, VerseBar and VerseScapes | Bryan Eaton',
    description:
      'Download my free offline Bible Reader for Mac, see how VerseBar puts a daily verse in the menu bar, and explore the scenes in VerseScapes.',
    previewAlt: 'A reading chair beside a rain-streaked window in VerseScapes.',
    imageAlt: 'Bible projects by Bryan Eaton. Bible Reader for Mac open to Romans 8.',
    showOnHome: true,
  },
} as const satisfies Record<string, Landing>;

export type LandingPage = (typeof landings)[keyof typeof landings];
export const pages = Object.values(landings).filter((page) => !('hidden' in page && page.hidden));
