/*
 * Tools config: the words shown in each app's description panel.
 * Edit the text here; nothing else needs to change.
 *
 * Each entry is keyed by the card's `name` in config.js (links, icons and
 * photos stay in config.js).
 *   title       – name shown at the top of the panel (defaults to the card name)
 *   headline    – one line, in plain words
 *   description – 2 to 3 sentences on what it does and why it matters
 *   value       – 2 to 3 short bullets
 *   flagship    – true marks the most important tool in gold and puts it first
 */
window.TOOLS_CONFIG = {
  "Roster App": {
    title: "Roster App",
    flagship: true,
    headline: "Our internal time tracker.",
    description:
      "A simple browser extension where the team logs their weekly internal hours in a few clicks. " +
      "It shows leadership where internal time is going, alongside the project hours reported in Summ8, without chasing spreadsheets.",
    value: [
      "Replaces the manual hours spreadsheet",
      "One place for internal time across US, China and Malaysia teams",
      "Ready-made data for staffing and cost reviews",
    ],
  },

  Sesame: {
    title: "Sesame Dashboard / Prod Tracker",
    headline: "Live production tracker for the Sesame project.",
    description:
      "Shows the status of every data-collection session in one place, from scheduling to delivery, " +
      "so the team and the client see the same up-to-date picture.",
    value: ["No more status spreadsheets", "Faster delivery hand-offs", "Clear daily progress"],
  },

  Twilight: {
    title: "Twilight Tracker",
    headline: "Session tracking for the Twilight project.",
    description:
      "Keeps moderators, sessions and participants in sync with our scheduling system, " +
      "and guides moderators through each session step by step.",
    value: ["Fewer missed or double-booked sessions", "Less manual data entry", "Real-time progress"],
  },

  Atlas: {
    title: "Atlas App",
    headline: "Session tracking for the Atlas project.",
    description:
      "Gives the Atlas team the same session tracking and moderator workflow used on Twilight, set up for Atlas's needs.",
    value: ["Reuses a proven workflow", "Quick to launch new projects", "Consistent reporting"],
  },

  Lotus: {
    title: "Lotus Onsite Tracker",
    headline: "Check-in and shift tracking for onsite project staff.",
    description:
      "Lets Lotus operators check in, check out and log shifts on site, so project hours are captured accurately as the work happens. " +
      "This is project time, separate from the Roster App internal time tracker.",
    value: ["Accurate onsite hours", "Less paperwork", "Easy shift visibility for leads"],
  },

  "Vendor Portal": {
    title: "Vendor Portal",
    headline: "One portal for vendor audio deliveries.",
    description:
      "Vendors upload their audio files, the system checks them automatically, " +
      "and the team reviews quality and payment readiness in one place.",
    value: ["Automated quality checks", "Clear vendor status", "Less back-and-forth email"],
  },

  Orbit: {
    title: "Orbit App",
    headline: "Moderator and QA app for field data collection.",
    description:
      "Guides moderators through each collection session and gives leads a review screen to check quality, " +
      "so sessions run the same way every time and problems are caught the same day.",
    value: ["Consistent sessions across moderators", "Same-day quality checks", "Less manual follow-up"],
  },

  "Verdi QC": {
    title: "Verdi Merge Auto QC",
    headline: "Automatic merge and quality check for agency submissions.",
    description:
      "Combines spreadsheets sent by outside agencies into one clean file " +
      "and runs an automatic quality pass before the data moves on.",
    value: ["Hours of manual merging saved", "Errors caught early", "Consistent intake"],
  },

  Kilo: {
    title: "Kilo App",
    headline: "Moderator and admin app for the Kilo project.",
    description:
      "Gives Kilo moderators their schedule, session checklist and feedback in one place, " +
      "and gives admins a live view of how collection is going.",
    value: ["One place for schedule and checklist", "Live progress for admins", "Fewer missed steps"],
  },

  // Not in the tile descriptions spec yet (also Orbit and Kilo above): placeholder wording, edit freely.
  "DC Hub": {
    title: "DC Hub",
    headline: "The data-collection team's shared files.",
    description: "The US data-collection hub on SharePoint, where the team keeps its shared documents.",
    value: [],
  },
};
