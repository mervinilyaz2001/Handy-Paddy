/* ==========================================================================
   HANDY PADDY RENOVATIONS: SITE SETTINGS
   This is the only file that needs editing before launch.
   Anything left empty ("") is hidden on the site automatically, so the
   site never shows a dead button or a made-up detail.

   Where each detail came from (public listings, Nov 2026) is noted
   beside it. Confirm everything marked CONFIRM with Paddy before launch.
   ========================================================================== */

window.SITE = {
  name: "Handy Paddy Renovations",
  shortName: "Handy Paddy",
  owner: "Paddy",

  /* Concept preview: shows the "not live yet" bar, and the quote form
     shows a preview message instead of sending. Set both to false at launch. */
  previewMode: true,
  conceptBanner: true,

  /* ---- Contact (from directory listings + Facebook) ------------------- */
  phoneDisplay: "085 201 0486",
  phoneIntl: "+353852010486",
  whatsapp: "353852010486",            // CONFIRM the number is on WhatsApp
  email: "",                            // none found publicly

  /* ---- Socials (only Facebook exists today) ---------------------------- */
  facebook: "https://www.facebook.com/handy.paddy.2025",
  instagram: "",
  tiktok: "",

  /* ---- Google Business Profile ------------------------------------------
     Swap in the exact Maps link (Share > Copy link on the listing) and the
     "write a review" link from the Business Profile dashboard.          */
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Handy%20Paddy%20Renovations%20Arklow",
  reviewUrl: "",

  /* ---- Address -----------------------------------------------------------
     The street address is in public listings, but it may be a home.
     It stays hidden on the page unless showStreetAddress is true.        */
  address: {
    street: "14 Wicklow Terrace, Sea Road",
    area: "Ferrybank",
    town: "Arklow",
    county: "Co. Wicklow",
    eircode: "Y14 D427"
  },
  showStreetAddress: false,

  /* ---- Opening hours (directory listings, CONFIRM) --------------------- */
  hours: {
    mon: ["09:00", "18:00"],
    tue: ["09:00", "18:00"],
    wed: ["09:00", "18:00"],
    thu: ["09:00", "18:00"],
    fri: ["09:00", "18:00"],
    sat: ["10:00", "17:00"],
    sun: null
  },

  /* ---- Google rating (5.0 from 8 reviews per listings, CONFIRM) -------- */
  rating: { score: "5.0", count: 8, source: "Google" },

  /* ---- Claims: only switch on once Paddy confirms ---------------------- */
  claims: {
    freeQuotes: false,   // adds "free" to quote buttons and the trust tape
    insured: false       // adds "Fully insured" to the trust tape and footer
  },

  /* ---- Quote form delivery ----------------------------------------------
     Recommended: a free form at formspree.io, e.g. "https://formspree.io/f/abcdwxyz".
     Using Web3Forms? Endpoint "https://api.web3forms.com/submit" + formAccessKey.
     With no endpoint (and previewMode off), the form hands the list to WhatsApp. */
  formEndpoint: "",
  formAccessKey: "",

  /* ---- Areas served ------------------------------------------------------
     x / y = km east / north of Arklow (straight line), used for the map.
     side = which side of the dot the label sits on; sea = label sits on the sea. */
  areas: [
    { name: "Arklow",      x: 0,      y: 0,      side: "l", home: true },
    { name: "Woodenbridge",x: -5.13,  y: 3.77,   side: "l" },
    { name: "Avoca",       x: -3.58,  y: 6.67,   side: "r" },
    { name: "Aughrim",     x: -11.3,  y: 6.2,    side: "l" },
    { name: "Redcross",    x: 0.96,   y: 10.09,  side: "l" },
    { name: "Brittas Bay", x: 7.06,   y: 8.8,    side: "r", sea: true },
    { name: "Rathdrum",    x: -4.79,  y: 14.62,  side: "l" },
    { name: "Rathnew",     x: 5.06,   y: 21.78,  side: "l" },
    { name: "Wicklow",     x: 7.76,   y: 20.32,  side: "r", sea: true },
    { name: "Coolgreany",  x: -4.94,  y: -3.44,  side: "l" },
    { name: "Gorey",       x: -8.92,  y: -13.65, side: "l" },
    { name: "Courtown",    x: -4.62,  y: -16.98, side: "l" },
    { name: "Tinahely",    x: -20.46, y: 0,      side: "r" }
  ],

  /* ---- Reviews ------------------------------------------------------------
     Public reviews found on Google-fed directory listings (Paint Ireland,
     ReviewBritain). Ask the reviewers before launch, as you would anyway.
     Review 3 had small spelling slips in the original
     ("dilligent, competant and is work"), tidied here. CONFIRM wording. */
  reviews: [
    {
      text: "We have used Handy Paddy Renovations for work on our house on a number of occasions and his work is first class.",
      name: "Repeat customer",
      meta: "Work on their house · Google review",
      tag: "Repeat customer",
      stars: 5
    },
    {
      text: "We used Handy Paddy Renovations for painting both the inside and outside of our company, The Berry Coffee. They were extremely competent, attentive, and friendly throughout the entire process.",
      name: "Thiago Diniz",
      meta: "The Berry Coffee · Google review",
      tag: "Business, inside & out",
      stars: 5
    },
    {
      text: "Paddy is diligent, competent and his work is top notch.",
      name: "Customer",
      meta: "Google review",
      tag: "Would recommend",
      stars: 5
    }
  ]
};
