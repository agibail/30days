// daily sunshine: one yellow object a day.
// Each object: name, when, where, story (paragraphs), fact, draw (SVG inside a 0 0 200 200 box).
// Colors in drawings: Y = main yellow, D = deep yellow, P = paper, K = ink (stroke via currentColor).
const Y = "#FFD23F", D = "#F2A900", P = "#FFF8E1", K = "currentColor";

window.SUNSHINE = [
  {
    name: "The Friendly Floatees",
    when: "1992", where: "North Pacific Ocean",
    story: [
      "In January 1992 a cargo ship sailing from Hong Kong to Tacoma lost containers overboard in a storm. One of them held 28,800 plastic bath toys: yellow ducks, red beavers, blue turtles and green frogs, packaged in cardboard that soon dissolved.",
      "Oceanographer Curtis Ebbesmeyer realized the toys were a free experiment. Beachcombers reported every one they found, and the landings mapped the currents of the Pacific. Some reached Alaska within ten months; others were carried north into the Arctic ice."
    ],
    fact: "Years of sun and salt bleached many of the yellow ducks almost white, so the ones that survived look like ghosts of themselves.",
    draw: `<path d="M18 168 q14-9 28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none"/>
      <path d="M50 128 Q48 162 105 162 Q160 162 168 120 Q178 104 168 96 Q160 110 140 108 Q118 104 98 112 Q70 116 50 128Z" fill="${Y}"/>
      <circle cx="78" cy="84" r="30" fill="${Y}"/>
      <path d="M50 84 L24 90 Q30 100 52 96Z" fill="${D}"/>
      <circle cx="74" cy="76" r="4.5" fill="${K}"/>
      <path d="M98 128 Q120 120 142 128 Q128 144 104 140Z" fill="${D}"/>`
  },
  {
    name: "The Yellow Pencil",
    when: "1890", where: "České Budějovice, Bohemia",
    story: [
      "Pencils used to come unpainted or in dark colors. In 1890 the Koh-i-Noor Hardtmuth company launched a premium pencil, the 1500, and painted it yellow, possibly as a nod to the black and gold of the Austro-Hungarian empire.",
      "Another story says yellow pointed to China, where the color meant royalty, because the finest graphite was thought to come from near the Chinese border. Whatever the reason, rivals copied it, and yellow became shorthand for \"a good pencil.\" Most pencils sold in the United States are still yellow."
    ],
    fact: "The company named its pencil after the Koh-i-Noor, at the time one of the largest diamonds in the world.",
    draw: `<g transform="rotate(-35 100 100)">
      <rect x="34" y="84" width="104" height="32" fill="${Y}"/>
      <line x1="34" y1="95" x2="138" y2="95"/><line x1="34" y1="105" x2="138" y2="105"/>
      <path d="M138 84 L176 100 L138 116Z" fill="#F3D9B0"/>
      <path d="M164 95 L176 100 L164 105Z" fill="${K}"/>
      <rect x="20" y="84" width="14" height="32" fill="#D6D6D6"/>
      <line x1="25" y1="84" x2="25" y2="116"/><line x1="29" y1="84" x2="29" y2="116"/>
      <rect x="4" y="84" width="16" height="32" rx="5" fill="#F4A3A3"/></g>`
  },
  {
    name: "Flag Q",
    when: "1600s to today", where: "Every harbor",
    story: [
      "Ships arriving from ports with plague were once held offshore for forty days: quaranta giorni in Venetian, the root of the word quarantine. A plain yellow flag came to mark a ship under that cloud. Sailors called it the yellow jack, the same nickname they gave yellow fever.",
      "In the International Code of Signals the meaning has flipped. Flown alone today, the yellow flag Q says: \"My vessel is healthy and I request free pratique,\" which is permission to come ashore."
    ],
    fact: "Yachts sailing into a foreign country still hoist the yellow Q flag and keep it up until customs clears them.",
    draw: `<line x1="52" y1="30" x2="52" y2="176"/><circle cx="52" cy="26" r="6" fill="${Y}"/>
      <path d="M52 40 Q96 28 152 44 Q144 74 154 104 Q100 92 52 104Z" fill="${Y}"/>
      <path d="M14 176 q14-9 28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none"/>`
  },
  {
    name: "The Yellow Cab",
    when: "1915", where: "Chicago",
    story: [
      "John Hertz started the Yellow Cab Company in Chicago in 1915 with cars that were impossible to miss. The usual story is that he asked researchers which color is easiest to spot from a distance, and the answer was yellow.",
      "Yellow cab companies spread to other cities, and taxis and yellow became so linked that New York eventually required yellow paint for its licensed medallion cabs, partly so that unlicensed cars couldn't pass as them."
    ],
    fact: "Hertz bought a small car rental business in 1923. It still carries his name and is still yellow.",
    draw: `<rect x="80" y="54" width="40" height="16" rx="3" fill="${P}"/>
      <text x="100" y="66" font-size="11" text-anchor="middle" fill="${K}" stroke="none" font-family="monospace" font-weight="700">TAXI</text>
      <path d="M22 132 L22 112 Q24 104 34 102 L56 98 L74 74 L130 74 L150 98 L170 102 Q180 104 180 114 L180 132Z" fill="${Y}"/>
      <path d="M80 80 L76 98 L98 98 L98 80Z M106 80 L106 98 L140 98 L126 80Z" fill="${P}"/>
      <g fill="${K}" stroke="none"><rect x="24" y="112" width="8" height="6"/><rect x="40" y="112" width="8" height="6"/><rect x="56" y="112" width="8" height="6"/><rect x="72" y="112" width="8" height="6"/><rect x="88" y="112" width="8" height="6"/><rect x="104" y="112" width="8" height="6"/><rect x="120" y="112" width="8" height="6"/><rect x="136" y="112" width="8" height="6"/><rect x="152" y="112" width="8" height="6"/><rect x="168" y="112" width="8" height="6"/></g>
      <circle cx="56" cy="134" r="16" fill="#444"/><circle cx="56" cy="134" r="6" fill="${P}"/>
      <circle cx="148" cy="134" r="16" fill="#444"/><circle cx="148" cy="134" r="6" fill="${P}"/>`
  },
  {
    name: "The Yellow Pages",
    when: "1883", where: "Cheyenne, Wyoming",
    story: [
      "The story goes that in 1883 a printer in Cheyenne was putting together a telephone directory, ran out of white paper and finished the job on yellow. Customers liked how the business listings stood out.",
      "In 1886 Reuben H. Donnelley printed what is often called the first official Yellow Pages, a directory organized by trade instead of by name. For a century it was the heaviest book in most homes."
    ],
    fact: "\"Let your fingers do the walking\" was an advertising slogan from the 1960s, complete with a pair of strolling fingers.",
    draw: `<path d="M48 40 L160 40 L160 168 L48 168Z" fill="${Y}"/>
      <path d="M48 168 L40 160 L40 34 L48 40Z" fill="${D}"/><path d="M40 34 L152 34 L160 40" fill="none"/>
      <text x="104" y="70" font-size="15" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif" font-style="italic">the</text>
      <text x="104" y="92" font-size="20" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif" font-weight="700">YELLOW</text>
      <text x="104" y="114" font-size="20" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif" font-weight="700">PAGES</text>
      <path d="M86 160 L92 136 Q96 128 100 136 L96 160 M104 160 L110 140 Q114 132 118 140 L112 160" fill="${P}"/>`
  },
  {
    name: "The Amber Light",
    when: "1920", where: "Detroit",
    story: [
      "Early traffic signals had only red and green, sometimes with a bell to warn that the change was coming. Drivers had no time to stop, and crashes at the switch were common.",
      "In 1920 William L. Potts, a Detroit police officer, built a signal with a third, amber light in the middle, using railroad signal parts. It gave drivers a moment of warning, and the three-color light spread across the country."
    ],
    fact: "Potts never patented the design, so he never earned money from the light that now hangs over nearly every intersection in the world.",
    draw: `<line x1="100" y1="172" x2="100" y2="186"/>
      <rect x="68" y="18" width="64" height="154" rx="12" fill="#3A3528"/>
      <circle cx="100" cy="50" r="18" fill="#7A3B2E"/>
      <circle cx="100" cy="95" r="18" fill="${Y}"/>
      <circle cx="100" cy="140" r="18" fill="#3E5B3A"/>
      <g stroke="${D}"><line x1="44" y1="95" x2="30" y2="95"/><line x1="156" y1="95" x2="170" y2="95"/><line x1="48" y1="76" x2="36" y2="68"/><line x1="152" y1="76" x2="164" y2="68"/><line x1="48" y1="114" x2="36" y2="122"/><line x1="152" y1="114" x2="164" y2="122"/></g>`
  },
  {
    name: "The Yellow Card",
    when: "1966 to 1970", where: "Kensington, London",
    story: [
      "At the 1966 World Cup, warnings were given out loud, across language barriers. In the England vs Argentina quarterfinal an Argentine player refused to leave after being sent off, and two England players only learned from the newspapers that they had been cautioned.",
      "Ken Aston, an English referee, was driving down Kensington High Street afterward when a traffic light changed. Yellow: take it easy. Red: stop. Colored cards anyone could understand were used for the first time at the 1970 World Cup in Mexico."
    ],
    fact: "Not a single player was sent off at the 1970 tournament. The first red card at a World Cup was shown in 1974.",
    draw: `<g transform="rotate(10 100 100)"><rect x="66" y="34" width="72" height="104" rx="6" fill="${Y}"/></g>
      <path d="M52 168 Q40 140 62 128 L96 112 Q108 108 112 118 Q114 126 104 130 L86 140" fill="#F3D9B0"/>
      <circle cx="150" cy="160" r="12" fill="#D6D6D6"/><rect x="128" y="154" width="18" height="10" fill="#D6D6D6"/>
      <path d="M162 160 q10 -10 10 -30" fill="none"/>`
  },
  {
    name: "The Maillot Jaune",
    when: "1919", where: "Tour de France",
    story: [
      "The Tour de France was organized by L'Auto, a sports newspaper printed on yellow paper. In 1919, partway through the race, the organizers gave the overall leader a yellow jersey so spectators could pick him out of the pack.",
      "The first man to wear it was Eugène Christophe, and he didn't enjoy it: other riders and fans teased him for looking like a canary. The jersey stuck. Today winning the yellow jersey is the goal of the whole race."
    ],
    fact: "Other big races copied the idea with their own colors: pink in Italy, after the pink paper of La Gazzetta dello Sport.",
    draw: `<path d="M64 40 L86 30 Q100 44 114 30 L136 40 L170 70 L150 92 L138 82 L138 172 L62 172 L62 82 L50 92 L30 70Z" fill="${Y}"/>
      <path d="M86 30 Q100 44 114 30" fill="none"/>
      <rect x="82" y="96" width="36" height="22" fill="${P}"/>
      <line x1="62" y1="160" x2="138" y2="160"/>`
  },
  {
    name: "The School Bus",
    when: "1939", where: "Teachers College, Columbia University",
    story: [
      "In the 1930s American children rode to school in anything with wheels, including farm wagons painted any color. Frank W. Cyr, a professor at Teachers College, studied rural schools and found the chaos dangerous.",
      "In 1939 he gathered transportation officials, paint experts and bus builders for a week-long conference. They agreed on 44 standards, including a single color: a yellow-orange chosen because black lettering on it is easy to read in the dim light of early morning and late afternoon."
    ],
    fact: "The color is formally called National School Bus Glossy Yellow, and Cyr is often called the father of the yellow school bus.",
    draw: `<path d="M14 140 L14 70 Q14 60 24 60 L160 60 Q170 60 172 70 L176 100 L188 106 L188 140Z" fill="${Y}"/>
      <g fill="${P}"><rect x="26" y="72" width="22" height="22"/><rect x="54" y="72" width="22" height="22"/><rect x="82" y="72" width="22" height="22"/><rect x="110" y="72" width="22" height="22"/><path d="M140 72 L160 72 L168 100 L140 100Z"/></g>
      <line x1="14" y1="112" x2="188" y2="112"/><line x1="14" y1="120" x2="188" y2="120"/>
      <path d="M6 96 L10 92 L16 92 L20 96 L20 102 L16 106 L10 106 L6 102Z" fill="#D9443A"/>
      <circle cx="48" cy="142" r="15" fill="#444"/><circle cx="48" cy="142" r="5" fill="${P}"/>
      <circle cx="154" cy="142" r="15" fill="#444"/><circle cx="154" cy="142" r="5" fill="${P}"/>`
  },
  {
    name: "The Legal Pad",
    when: "around 1888", where: "Holyoke, Massachusetts",
    story: [
      "Thomas W. Holley worked at a paper mill in Holyoke, a city full of them. Mills threw away \"sortings,\" the odd-sized scraps left over from trimming. Holley collected them, bound them into pads and sold them cheaply.",
      "The ruled margin down the left side came later; one popular story says a judge asked for room to write notes. Nobody knows for sure why the pads turned yellow, and no law or court ever required the color."
    ],
    fact: "\"Legal\" refers to the margin and the long legal-size sheet, not to the yellow, which was simply a choice that stuck.",
    draw: `<rect x="50" y="34" width="104" height="146" fill="${Y}"/>
      <rect x="46" y="22" width="112" height="18" rx="3" fill="#7A3B2E"/>
      <g stroke="#6F8FB8" stroke-width="2"><line x1="50" y1="62" x2="154" y2="62"/><line x1="50" y1="76" x2="154" y2="76"/><line x1="50" y1="90" x2="154" y2="90"/><line x1="50" y1="104" x2="154" y2="104"/><line x1="50" y1="118" x2="154" y2="118"/><line x1="50" y1="132" x2="154" y2="132"/><line x1="50" y1="146" x2="154" y2="146"/><line x1="50" y1="160" x2="154" y2="160"/></g>
      <g stroke="#D9443A" stroke-width="2"><line x1="70" y1="40" x2="70" y2="180"/><line x1="74" y1="40" x2="74" y2="180"/></g>
      <path d="M82 72 q8 -10 16 0 t16 0 t16 0" fill="none" stroke-width="2.5"/>`
  },
  {
    name: "Crayola Dandelion",
    when: "1990 to 2017", where: "Easton, Pennsylvania",
    story: [
      "Dandelion joined the Crayola box in 1990. On National Crayon Day in 2017 the company announced it was retiring the color, the first crayon ever removed from the 24-count box.",
      "Crayola framed it as a send-off: Dandelion was going off \"on adventures,\" and its replacement was a blue inspired by YInMn, a pigment discovered by accident at Oregon State University in 2009. The new crayon was named Bluetiful."
    ],
    fact: "Retired Crayola colors have their own hall of fame, which includes Blizzard Blue, Lemon Yellow and Raw Umber.",
    draw: `<g transform="rotate(-30 100 100)">
      <rect x="30" y="80" width="112" height="40" rx="4" fill="${Y}"/>
      <path d="M142 82 L170 90 Q176 100 170 110 L142 118Z" fill="${Y}"/>
      <rect x="46" y="80" width="80" height="40" fill="${D}"/>
      <path d="M46 88 q40 -6 80 0 M46 112 q40 6 80 0" fill="none"/>
      <text x="86" y="104" font-size="9" text-anchor="middle" fill="${K}" stroke="none" font-family="monospace" font-weight="700">DANDELION</text></g>`
  },
  {
    name: "The Smiley Face",
    when: "1963", where: "Worcester, Massachusetts",
    story: [
      "After a merger left its staff unhappy, the State Mutual Life Assurance Company asked commercial artist Harvey Ball for something to lift morale. He drew a yellow circle with two eyes and a smile in about ten minutes.",
      "He was paid $45. Neither Ball nor the company trademarked it, and the face spread onto buttons, posters and stickers by the millions without either of them earning more."
    ],
    fact: "Ball later started World Smile Day, held on the first Friday of October.",
    draw: `<circle cx="100" cy="100" r="74" fill="${Y}"/>
      <ellipse cx="76" cy="78" rx="8" ry="15" fill="${K}"/><ellipse cx="124" cy="78" rx="8" ry="15" fill="${K}"/>
      <path d="M52 108 Q100 168 148 108" fill="none" stroke-width="6"/>`
  },
  {
    name: "The Yellow Ribbon",
    when: "1979", where: "Bethesda, Maryland",
    story: [
      "When American diplomats were taken hostage in Tehran in November 1979, Penne Laingen, whose husband Bruce was among them, tied a yellow ribbon around the oak tree in her front yard.",
      "She was thinking of a 1973 hit song about a released prisoner who asks for a yellow ribbon \"round the old oak tree\" as a sign he is still wanted at home. Ribbons appeared all over the country, and the yellow ribbon became a symbol of waiting for someone to come home."
    ],
    fact: "The hostages were freed after 444 days. Laingen's ribbon is now in the Library of Congress.",
    draw: `<path d="M64 186 L72 20 M136 186 L128 20" fill="none"/>
      <path d="M72 60 q6 40 -2 120 M128 50 q-4 60 4 130 M96 30 q4 60 -2 150" fill="none" stroke-width="2"/>
      <rect x="66" y="86" width="68" height="16" fill="${Y}"/>
      <path d="M100 94 L66 70 L62 98Z M100 94 L134 70 L138 98Z" fill="${Y}"/>
      <path d="M96 100 L80 150 L90 146 L96 156 L102 102Z M104 100 L120 148 L110 146 L104 156Z" fill="${D}"/>
      <circle cx="100" cy="94" r="7" fill="${D}"/>`
  },
  {
    name: "The Gros Michel Banana",
    when: "1900s to 1950s", where: "Central America",
    story: [
      "Until the 1950s, the banana most people in the West ate was not the one we eat now. It was the Gros Michel, \"Big Mike\": larger, creamier, and with a thick skin that survived long voyages.",
      "A soil fungus called Panama disease spread through the plantations, and because bananas are grown as clones, every Gros Michel was equally defenseless. By the 1960s the industry had switched to the Cavendish, which resisted that strain."
    ],
    fact: "A new strain of the same fungus, Tropical Race 4, now threatens the Cavendish too. Some people say artificial banana flavor tastes like the old Gros Michel.",
    draw: `<path d="M38 70 Q46 160 150 150 Q170 146 172 136 Q120 140 84 112 Q58 90 50 62Z" fill="${Y}"/>
      <path d="M50 62 L44 44 L36 46 L40 66Z" fill="#7A5A2E"/>
      <path d="M60 90 Q90 128 150 140" fill="none" stroke-width="2"/>
      <path d="M168 136 l8 4" fill="none"/>
      <path d="M70 58 Q110 140 176 110 Q182 102 178 98 Q130 120 90 72 Q82 58 78 46Z" fill="${D}"/>
      <path d="M78 46 L78 30 L70 32 L72 50Z" fill="#7A5A2E"/>`
  },
  {
    name: "French's Mustard",
    when: "1904", where: "St. Louis World's Fair",
    story: [
      "Mustard in America used to be the hot, brown, European kind. George J. French of the R.T. French Company wanted something milder, and colored it bright yellow with turmeric.",
      "According to the company, French's Cream Salad Mustard debuted at the 1904 World's Fair in St. Louis, the same fair often credited with popularizing the hot dog. The two have been paired ever since."
    ],
    fact: "The yellow in yellow mustard comes from turmeric, not mustard seed. On their own, the seeds make a pale, beige paste.",
    draw: `<path d="M88 14 L112 14 L108 40 L92 40Z" fill="#D9443A"/>
      <rect x="84" y="40" width="32" height="16" fill="#D9443A"/>
      <path d="M84 56 Q62 62 62 86 L62 168 Q62 184 80 184 L120 184 Q138 184 138 168 L138 86 Q138 62 116 56Z" fill="${Y}"/>
      <path d="M70 108 Q100 92 130 108 L130 140 Q100 124 70 140Z" fill="#D9443A"/>
      <path d="M100 8 q6 -6 0 -6" fill="none"/>`
  },
  {
    name: "The Twinkie",
    when: "1930", where: "Schiller Park, Illinois",
    story: [
      "James Dewar, a baker for Continental Baking, noticed that the pans for strawberry shortcake sat idle once strawberry season ended. In 1930 he used them to bake small sponge cakes and filled them with banana cream.",
      "During World War II bananas were rationed, so the filling switched to vanilla. Customers liked it so much that vanilla stayed, though banana versions have come back for short runs."
    ],
    fact: "Dewar said he took the name from a billboard he passed advertising Twinkle Toe Shoes.",
    draw: `<rect x="26" y="70" width="148" height="66" rx="33" fill="${D}"/>
      <path d="M36 82 Q100 66 164 82" fill="none" stroke="${Y}" stroke-width="10"/>
      <g fill="${P}"><circle cx="62" cy="72" r="7"/><circle cx="100" cy="70" r="7"/><circle cx="138" cy="72" r="7"/></g>`
  },
  {
    name: "The Marshmallow Peep",
    when: "1953", where: "Bethlehem, Pennsylvania",
    story: [
      "The Rodda Candy Company of Lancaster made marshmallow chicks by hand, piping each one through a pastry tube. In 1953 Just Born, a candy company founded by Sam Born, bought Rodda.",
      "A single chick took 27 hours from start to finish. Sam's son Bob Born built a machine that cut the time to six minutes, and the yellow Peep became an Easter staple."
    ],
    fact: "The wings were dropped along the way, which makes the chicks easier to produce.",
    draw: `<path d="M56 164 Q44 118 78 100 Q72 60 106 54 Q138 54 136 90 L154 94 L136 104 Q164 120 154 164Z" fill="${Y}"/>
      <circle cx="116" cy="80" r="4.5" fill="${K}"/>
      <path d="M136 90 L154 94 L136 104Z" fill="${D}"/>
      <g fill="${P}" stroke="none"><circle cx="80" cy="130" r="2"/><circle cx="96" cy="146" r="2"/><circle cx="118" cy="128" r="2"/><circle cx="132" cy="150" r="2"/><circle cx="100" cy="110" r="2"/><circle cx="72" cy="152" r="2"/><circle cx="96" cy="70" r="2"/></g>`
  },
  {
    name: "The Margarine Color Bead",
    when: "1886 to 1967", where: "The American dairy states",
    story: [
      "Margarine was invented in France in 1869. When it reached the United States, dairy farmers fought it, and many states made it illegal to sell margarine colored yellow, so it couldn't pass for butter.",
      "Manufacturers sold it white, with a packet of yellow dye to knead in at home. Later bags came with a dye capsule inside: you popped it and squished the bag until the margarine turned yellow. Wisconsin, the Dairy State, was the last to lift its ban, in 1967."
    ],
    fact: "Some states went further and required margarine to be dyed pink.",
    draw: `<path d="M40 70 Q40 50 64 50 L136 50 Q160 50 160 70 L160 140 Q160 160 136 160 L64 160 Q40 160 40 140Z" fill="${P}"/>
      <path d="M70 100 Q80 70 110 80 Q140 84 132 112 Q124 140 94 132 Q66 126 70 100Z" fill="${Y}"/>
      <circle cx="102" cy="104" r="11" fill="${D}"/>
      <path d="M56 70 q10 -10 20 0 M126 146 q10 6 20 -2" fill="none" stroke-width="2"/>
      <path d="M100 50 L100 38 M88 50 L84 40 M112 50 L116 40" fill="none" stroke-width="2"/>`
  },
  {
    name: "The Highlighter",
    when: "1963 and 1971", where: "Boston and Heroldsberg, Germany",
    story: [
      "In 1963 the Carter's Ink Company put out the Hi-Liter, a felt-tip pen filled with see-through ink so you could mark text without hiding it.",
      "In 1971 the German company Schwan-Stabilo added fluorescent ink and a squat, flattened body: the Stabilo Boss. Yellow became the classic color because it is the lightest, the easiest to read through."
    ],
    fact: "A popular story says the Stabilo Boss's flat shape came from a designer squashing a clay model of a round pen.",
    draw: `<rect x="20" y="132" width="150" height="20" fill="${Y}" stroke="none" opacity=".75"/>
      <g stroke-width="3"><line x1="26" y1="142" x2="60" y2="142"/><line x1="68" y1="142" x2="120" y2="142"/><line x1="128" y1="142" x2="166" y2="142"/></g>
      <g transform="rotate(-40 110 80)">
      <path d="M50 60 L140 56 L140 104 L50 100 Q42 80 50 60Z" fill="${Y}"/>
      <path d="M140 64 L164 70 L164 92 L140 96Z" fill="${D}"/>
      <path d="M164 72 L176 76 L176 88 L164 90Z" fill="${Y}"/>
      <rect x="28" y="64" width="24" height="32" rx="6" fill="#3A3528"/></g>`
  },
  {
    name: "The Mine Canary",
    when: "1890s to 1986", where: "British coal mines",
    story: [
      "Scottish physiologist John Scott Haldane studied the gases that killed miners after explosions, especially carbon monoxide, which has no smell or color. He suggested taking small, fast-breathing animals underground, because they would feel the gas before people did.",
      "Canaries became the standard. If the bird showed distress, the miners got out. Britain retired its last mine canaries in 1986, replacing them with electronic detectors."
    ],
    fact: "Some mines used special cages with a small oxygen cylinder attached, so a bird that collapsed could be revived.",
    draw: `<path d="M50 168 L50 90 Q50 30 100 30 Q150 30 150 90 L150 168Z" fill="none"/>
      <g stroke-width="2"><line x1="75" y1="36" x2="75" y2="168"/><line x1="100" y1="30" x2="100" y2="168"/><line x1="125" y1="36" x2="125" y2="168"/></g>
      <rect x="40" y="166" width="120" height="12" fill="#7A5A2E"/>
      <circle cx="100" cy="22" r="7" fill="none"/>
      <line x1="58" y1="124" x2="142" y2="124"/>
      <path d="M78 122 Q76 96 98 96 Q104 80 118 84 Q128 88 124 100 L132 104 L122 108 Q122 124 100 124Z" fill="${Y}"/>
      <circle cx="116" cy="94" r="3" fill="${K}"/>
      <path d="M78 116 L62 120 L76 108Z" fill="${D}"/>`
  },
  {
    name: "The Yellow Kid",
    when: "1895", where: "New York City",
    story: [
      "Richard F. Outcault's comic Hogan's Alley ran in Joseph Pulitzer's New York World. Its star was a bald, jug-eared kid from the tenements in a nightshirt that the paper printed in yellow, an early triumph of color printing in newspapers.",
      "William Randolph Hearst hired Outcault away, and for a while both papers ran a Yellow Kid. Their circulation war was full of sensational, barely true stories, and critics named the style after the kid: yellow journalism."
    ],
    fact: "The Yellow Kid's lines were often written right on his nightshirt instead of in speech balloons.",
    draw: `<path d="M60 186 L72 96 L128 96 L140 186Z" fill="${Y}"/>
      <path d="M72 100 L46 132 L58 140 L78 118 M128 100 L154 132 L142 140 L122 118" fill="${Y}"/>
      <circle cx="100" cy="66" r="30" fill="${P}"/>
      <ellipse cx="66" cy="66" rx="9" ry="14" fill="${P}"/><ellipse cx="134" cy="66" rx="9" ry="14" fill="${P}"/>
      <circle cx="90" cy="60" r="3" fill="${K}"/><circle cx="110" cy="60" r="3" fill="${K}"/>
      <path d="M86 80 Q100 88 114 80" fill="none"/>
      <path d="M82 130 l14 0 M84 146 l26 0 M80 162 l20 0" fill="none" stroke-width="2"/>`
  },
  {
    name: "The Yellow Wallpaper",
    when: "1892", where: "The New England Magazine",
    story: [
      "Charlotte Perkins Gilman's short story follows a woman confined by her doctor husband to a room with peeling yellow wallpaper, as a cure for her \"nervous\" condition. Forbidden to work, she becomes convinced a woman is trapped behind the pattern.",
      "Gilman drew on her own experience of the rest cure, a treatment that banned writing and intellectual work. She later said she wrote the story to save other people from being driven mad by it, and that she sent a copy to the doctor who had prescribed it."
    ],
    fact: "The story was nearly forgotten for decades until feminist scholars brought it back in the 1970s. It's now one of the most widely taught American short stories.",
    draw: (() => {
      let s = `<rect x="24" y="24" width="152" height="152" fill="${Y}"/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const x = 43 + c * 38, y = 43 + r * 38;
        s += `<path d="M${x - 12} ${y} Q${x} ${y - 16} ${x + 12} ${y} Q${x} ${y + 16} ${x - 12} ${y}Z" fill="${D}" stroke-width="2"/>`;
      }
      s += `<path d="M176 120 L176 176 L124 176 Q150 160 176 120Z" fill="${P}"/><path d="M176 120 Q150 160 124 176 Q160 168 162 140Z" fill="${D}"/>`;
      return s;
    })()
  },
  {
    name: "The Yellow House",
    when: "1888", where: "2 Place Lamartine, Arles",
    story: [
      "In May 1888 Vincent van Gogh rented four rooms in a yellow building on a square in Arles, in the south of France. He dreamed of turning it into a \"Studio of the South,\" a home where artists could live and work together.",
      "Only Paul Gauguin came, in October. The two months that followed ended in December with their violent quarrel and van Gogh cutting off part of his own ear. The house was badly damaged by bombing in 1944 and later torn down."
    ],
    fact: "Van Gogh painted the outside of the house in September 1888, and painted his bedroom inside it three separate times.",
    draw: `<path d="M30 70 L100 40 L170 70Z" fill="#D9764A"/>
      <rect x="36" y="70" width="128" height="104" fill="${Y}"/>
      <g fill="#5B8A6B"><rect x="50" y="84" width="18" height="24"/><rect x="92" y="84" width="18" height="24"/><rect x="132" y="84" width="18" height="24"/><rect x="50" y="124" width="18" height="24"/><rect x="132" y="124" width="18" height="24"/></g>
      <rect x="88" y="124" width="26" height="50" fill="#5B8A6B"/>
      <line x1="14" y1="174" x2="186" y2="174"/>`
  },
  {
    name: "Yellow Chartreuse",
    when: "1838", where: "Grande Chartreuse, near Grenoble",
    story: [
      "In 1605 the Carthusian monks near Grenoble were given an old manuscript for an \"elixir of long life.\" Working out the recipe took them over a century, and Green Chartreuse, made with some 130 plants, came out of it in 1764.",
      "In 1838 the monks made a sweeter, gentler version colored yellow. The recipe is still a secret held by only two monks at a time. When France expelled the order in 1903, they took the recipe and made Chartreuse in Spain for decades."
    ],
    fact: "The color chartreuse is named after the green liqueur, but the monks have made a yellow one for almost two hundred years.",
    draw: `<path d="M88 16 L112 16 L112 42 Q140 52 140 88 L140 172 Q140 184 128 184 L72 184 Q60 184 60 172 L60 88 Q60 52 88 42Z" fill="${Y}"/>
      <rect x="86" y="10" width="28" height="14" fill="#7A3B2E"/>
      <rect x="66" y="104" width="68" height="50" fill="${P}"/>
      <text x="100" y="126" font-size="9" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif" font-style="italic">Chartreuse</text>
      <path d="M78 136 L122 136 M84 144 L116 144" fill="none" stroke-width="2"/>`
  },
  {
    name: "The First Yield Sign",
    when: "1950", where: "Tulsa, Oklahoma",
    story: [
      "Tulsa police officer Clinton Riggs designed a sign for intersections where a full stop was too much but drivers still needed to give way. The first one went up in 1950, at the corner of First Street and Columbia Avenue.",
      "It was yellow, with black letters, and shaped like a keystone. Yield signs soon spread across the United States in yellow, until 1971, when the US switched to the red-and-white downward triangle used internationally."
    ],
    fact: "Riggs's original sign read \"YIELD RIGHT OF WAY.\"",
    draw: `<line x1="100" y1="148" x2="100" y2="190" stroke-width="6"/>
      <path d="M36 34 L164 34 L148 150 L52 150Z" fill="${Y}"/>
      <path d="M44 42 L156 42 L142 142 L58 142Z" fill="none" stroke-width="2"/>
      <text x="100" y="88" font-size="26" text-anchor="middle" fill="${K}" stroke="none" font-family="Arial,sans-serif" font-weight="900">YIELD</text>
      <text x="100" y="112" font-size="11" text-anchor="middle" fill="${K}" stroke="none" font-family="Arial,sans-serif" font-weight="700">RIGHT OF</text>
      <text x="100" y="126" font-size="11" text-anchor="middle" fill="${K}" stroke="none" font-family="Arial,sans-serif" font-weight="700">WAY</text>`
  },
  {
    name: "Pac-Man",
    when: "1980", where: "Namco, Tokyo",
    story: [
      "Game designer Toru Iwatani wanted an arcade game that would appeal to women as well as men, at a time when most games were about shooting. He settled on eating instead.",
      "He has said the shape came partly from a pizza with one slice missing, and partly from simplifying the Japanese character for mouth. The original name was Puck-Man, from paku paku, the Japanese sound of chomping, and it was changed for the US market."
    ],
    fact: "The name was changed because the makers worried vandals would scratch the P on arcade cabinets into an F.",
    draw: `<path d="M100 100 L164 66 A72 72 0 1 0 164 134Z" fill="${Y}"/>
      <circle cx="96" cy="64" r="7" fill="${K}"/>
      <g fill="${D}"><circle cx="150" cy="100" r="6"/><circle cx="174" cy="100" r="6"/></g>`
  },
  {
    name: "The Tiffany Yellow Diamond",
    when: "1877", where: "Kimberley, South Africa",
    story: [
      "A rough yellow diamond of 287.42 carats came out of the Kimberley mine in 1877. Charles Lewis Tiffany bought it the next year and sent it to Paris to be cut.",
      "Gemologist George Kunz oversaw the cutting, into a cushion of 128.54 carats with 82 facets, far more than the usual 58, to make it sparkle. It has rarely been worn: by Audrey Hepburn in 1961 publicity photos for Breakfast at Tiffany's, and by only a handful of people since."
    ],
    fact: "It has been reset several times, once into a necklace for the Tiffany & Co. 175th anniversary.",
    draw: `<path d="M56 64 L144 64 L176 96 L100 176 L24 96Z" fill="${Y}"/>
      <path d="M24 96 L176 96 M56 64 L76 96 L100 64 L124 96 L144 64 M76 96 L100 176 L124 96" fill="none" stroke-width="2.5"/>
      <path d="M56 64 L100 176 M144 64 L100 176" fill="none" stroke-width="1.5" opacity=".5"/>
      <g stroke="${D}" stroke-width="3"><line x1="100" y1="44" x2="100" y2="28"/><line x1="64" y1="48" x2="54" y2="36"/><line x1="136" y1="48" x2="146" y2="36"/></g>`
  },
  {
    name: "Uranium Glass",
    when: "1830s", where: "Bohemia",
    story: [
      "Glassmakers discovered that a little uranium in the batch gave glass a lemony, yellow-green color. The Bohemian glassmaker Josef Riedel made a lot of it in the 1830s and, the story goes, named the colors after his wife, Anna.",
      "Under ultraviolet light the glass glows a startling green. Americans later nicknamed it Vaseline glass because it looks like petroleum jelly. In the United States, production stopped during World War II, when the government took control of uranium for the war effort."
    ],
    fact: "It is faintly radioactive, but at levels considered harmless for display. Collectors carry small UV flashlights to antique shops to find it.",
    draw: `<path d="M56 30 L144 30 Q146 92 108 108 L108 156 Q132 160 140 174 L60 174 Q68 160 92 156 L92 108 Q54 92 56 30Z" fill="#E1EC5A"/>
      <path d="M66 46 Q72 86 98 96" fill="none" stroke="${P}" stroke-width="4"/>
      <g stroke="#9BE05A" stroke-width="3"><line x1="30" y1="60" x2="44" y2="64"/><line x1="170" y1="60" x2="156" y2="64"/><line x1="36" y1="100" x2="50" y2="96"/><line x1="164" y1="100" x2="150" y2="96"/></g>`
  },
  {
    name: "The Yellowback",
    when: "1850s", where: "British railway stations",
    story: [
      "With the railways came long journeys and a new need for something to read on the train. Bookstalls opened in stations, and publishers filled them with cheap reprints of novels bound in boards covered with glossy yellow paper.",
      "The covers had loud wood-engraved pictures and adverts on the back, and they sold for a shilling or two. Critics sneered at the \"railway novels,\" but they were the paperbacks of their day."
    ],
    fact: "W.H. Smith opened its first railway bookstall at Euston station in London in 1848. Its shops are still at British stations today.",
    draw: `<rect x="44" y="26" width="112" height="150" fill="${Y}"/>
      <rect x="56" y="40" width="88" height="70" fill="${P}"/>
      <path d="M62 96 L76 84 L100 84 L100 72 L120 72 L120 84 L136 84 L136 96Z" fill="#3A3528"/>
      <circle cx="80" cy="98" r="5" fill="${P}"/><circle cx="118" cy="98" r="5" fill="${P}"/>
      <path d="M126 70 q4 -10 10 -14 q6 -6 4 -12" fill="none" stroke-width="2"/>
      <path d="M60 128 L140 128 M70 140 L130 140" fill="none" stroke-width="3"/>
      <text x="100" y="164" font-size="11" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif">TWO SHILLINGS</text>`
  },
  {
    name: "The Yellow Book",
    when: "1894 to 1897", where: "The Bodley Head, London",
    story: [
      "The Yellow Book was a quarterly of art and writing, bound in yellow cloth like a scandalous French novel, with the young Aubrey Beardsley as art editor. It was meant to shock, and it did.",
      "In April 1895 Oscar Wilde was arrested, reportedly carrying a yellow-covered book. Newspapers reported it as The Yellow Book, although it was a French novel. An angry crowd broke the publisher's windows and Beardsley was fired, even though Wilde had never written for the magazine."
    ],
    fact: "The magazine ran for thirteen volumes. Without Beardsley it grew much more respectable.",
    draw: `<rect x="44" y="24" width="112" height="152" fill="${Y}"/>
      <path d="M72 120 Q70 86 96 80 Q124 76 128 104 Q132 130 112 140 Q118 150 108 160 L84 160 Q90 148 80 140 Q72 134 72 120Z" fill="${K}"/>
      <circle cx="112" cy="102" r="4" fill="${Y}" stroke="none"/>
      <text x="100" y="48" font-size="12" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif" letter-spacing="1">THE YELLOW</text>
      <text x="100" y="64" font-size="12" text-anchor="middle" fill="${K}" stroke="none" font-family="Georgia,serif" letter-spacing="1">BOOK</text>`
  },
  {
    name: "The LEGO Minifigure",
    when: "1978", where: "Billund, Denmark",
    story: [
      "The LEGO minifigure arrived in 1978, with movable arms and legs, hands shaped to grip, and a simple smiling face. Its skin was yellow on purpose.",
      "LEGO wanted a figure that didn't belong to any particular ethnicity, so any child could imagine it as anyone. Yellow stayed the default for generic figures, while licensed sets based on real people and characters later introduced realistic skin tones."
    ],
    fact: "For about a decade every minifigure had the same plain smile, until pirates with eye patches and stubble arrived in 1989.",
    draw: `<rect x="90" y="16" width="20" height="10" rx="2" fill="${Y}"/>
      <rect x="74" y="24" width="52" height="44" rx="10" fill="${Y}"/>
      <circle cx="90" cy="42" r="3.5" fill="${K}"/><circle cx="110" cy="42" r="3.5" fill="${K}"/>
      <path d="M88 52 Q100 60 112 52" fill="none" stroke-width="3"/>
      <path d="M68 74 L132 74 L142 132 L58 132Z" fill="#D9443A"/>
      <path d="M68 76 L50 120 M132 76 L150 120" fill="none" stroke-width="16" stroke="#D9443A"/>
      <path d="M44 120 a8 8 0 1 0 14 4 M156 120 a8 8 0 1 1 -14 4" fill="none" stroke="${Y}" stroke-width="8"/>
      <rect x="58" y="132" width="84" height="12" fill="#3B5BA9"/>
      <rect x="60" y="144" width="38" height="40" fill="#3B5BA9"/><rect x="102" y="144" width="38" height="40" fill="#3B5BA9"/>`
  }
];
