/* ------------------------------------------------------------------
   yello: the list of work. Edit this file to add documentation.

   Photos go in the day's media folder:
     days/day-30/media/net/        net installation photos
     days/day-30/media/graffiti/   graffiti photos
   and are referenced here as "../media/net/file.jpg".

   Keep it anonymous:
   - Give places as a borough or "new york", never a street or corner.
   - Give dates as a month or year, never a day.
   - Strip camera + GPS data from photos before adding them.
   - No faces, tattoos, reflections or your own phone in shot.
   ------------------------------------------------------------------ */
window.YELLO = {
  // An anonymous address (e.g. a Proton mailbox made only for yello). Leave "" to hide.
  contact: "",

  net: [
    {
      id: "net-01",
      title: "net 01",
      place: "new york",
      when: "2026",
      status: "in progress",   // "in progress", "up", "down" … or "" to hide
      text: "A yellow net hung over a stretch of sidewalk, close enough overhead to feel like a ceiling. Passers-by clip drawings, notes and objects onto it with yellow binder clips, and the net fills up with whatever the block brings.",
      photos: [
        // { src: "../media/net/net-01-a.jpg", alt: "Yellow net over the sidewalk at dusk" },
      ],
    },
  ],

  graffiti: [
    // { src: "../media/graffiti/g-001.jpg", place: "brooklyn", when: "2026", alt: "Silver throw-up on a roll-down gate" },
  ],
};
