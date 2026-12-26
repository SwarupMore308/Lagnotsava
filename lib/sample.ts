import { emptyInvitation, type InvitationData, type TemplateId } from "./schema";
import { TEMPLATES } from "./templates";

/** Sample weddings always fall on a date still ahead, so countdowns run. */
function upcoming(daysAhead: number) {
  const d = new Date(Date.now() + daysAhead * 86400e3);
  const iso = (off: number) => new Date(d.getTime() + off * 86400e3).toISOString().slice(0, 10);
  return iso;
}

const EVENTS: Partial<Record<string, string[]>> = {
  temple: ["Nischayathartham", "Reception", "Muhurtham", "Sadya lunch"],
  phulkari: ["Mehndi and Maiyan", "Jaggo night", "Anand Karaj", "Reception"],
  nikah: ["Manjha", "Mehndi night", "Nikah", "Walima"],
  coastal: ["Roce", "Sundowner", "Church ceremony", "Beach reception"],
  g: ["Mehndi and music", "Rehearsal dinner", "Church ceremony", "Reception"],
  m: ["Mehndi", "Sangeet", "Wedding ceremony", "Reception"],
  n: ["Welcome dinner", "Lamp lighting", "Blessing ceremony", "Reception"],
  o: ["Mehndi night", "Shabbat dinner", "Chuppah ceremony", "Reception"],
  p: ["Madhavsaro", "Adarni", "Lagan ceremony", "Reception"],
  b: ["Manjha", "Mehndi night", "Nikah", "Walima"],
};

type Classic = "royal" | "minimal" | "floral" | "traditional" | "luxury" | "temple" | "phulkari" | "nikah" | "midnight" | "coastal";
type Who = Classic | "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p";
const COUPLES: Record<Who, { g: string; b: string; gf: string; gm: string; bf: string; bm: string; venue: string; address: string; city: string; state: string; intro: string; tag: string; gs: string; bs: string }> = {
  royal: { g: "Rahul Rathore", b: "Priya Shekhawat", gf: "Vikram Rathore", gm: "Sunita Rathore", bf: "Mahendra Shekhawat", bm: "Kavita Shekhawat", venue: "The Lake Courtyard", address: "Old City Road, near the clock tower", city: "Udaipur", state: "Rajasthan", intro: "They met over a missed train and a shared cup of chai. Seven years on, they still argue about whose fault it was.", tag: "RahulWedsPriya", gs: "Aditya Rathore", bs: "Meera Shekhawat" },
  minimal: { g: "Arjun Menon", b: "Tara Nair", gf: "Suresh Menon", gm: "Latha Menon", bf: "Rajan Nair", bm: "Deepa Nair", venue: "The Glasshouse", address: "12 Lakeside Avenue", city: "Kochi", state: "Kerala", intro: "Two architects, one very long shared desk, and finally a home they both agree on.", tag: "ArjunAndTara", gs: "Nikhil Menon", bs: "Anjali Nair" },
  floral: { g: "Kabir Mehta", b: "Anaya Kapoor", gf: "Rohit Mehta", gm: "Neha Mehta", bf: "Sanjay Kapoor", bm: "Ritu Kapoor", venue: "Orchard House Lawns", address: "Hill Road, Koregaon", city: "Pune", state: "Maharashtra", intro: "He brought the wrong flowers to their first date. She has asked for the same ones today.", tag: "KabirKiAnaya", gs: "Ishaan Mehta", bs: "Sara Kapoor" },
  traditional: { g: "Aditya Kulkarni", b: "Sneha Patil", gf: "Prakash Kulkarni", gm: "Madhavi Kulkarni", bf: "Ashok Patil", bm: "Vaishali Patil", venue: "Shubham Mangal Karyalaya", address: "Station Road, Vishrambag", city: "Sangli", state: "Maharashtra", intro: "Childhood neighbours, college rivals, and now partners for seven lifetimes.", tag: "AdityaWedsSneha", gs: "Omkar Kulkarni", bs: "Rutuja Patil" },
  temple: { g: "Karthik Subramanian", b: "Divya Raghavan", gf: "Subramanian Iyer", gm: "Lalitha Subramanian", bf: "Raghavan Srinivasan", bm: "Uma Raghavan", venue: "Sri Mandapam Hall", address: "Car Street, Mylapore", city: "Chennai", state: "Tamil Nadu", intro: "He came to hear the concert. She was singing in it.", tag: "KarthikWedsDivya", gs: "Arvind Subramanian", bs: "Nithya Raghavan" },
  phulkari: { g: "Harman Gill", b: "Simran Sandhu", gf: "Balwinder Gill", gm: "Manjit Gill", bf: "Gurpreet Sandhu", bm: "Jasleen Sandhu", venue: "Mustard Fields Farm", address: "Ferozepur Road", city: "Ludhiana", state: "Punjab", intro: "Two loud families, one very small tea stall, and a proposal everybody heard.", tag: "HarmanDiSimran", gs: "Angad Gill", bs: "Mehar Sandhu" },
  nikah: { g: "Zaid Qureshi", b: "Ayesha Siddiqui", gf: "Imran Qureshi", gm: "Farida Qureshi", bf: "Nadeem Siddiqui", bm: "Rubina Siddiqui", venue: "Noor Bagh", address: "Hazratganj", city: "Lucknow", state: "Uttar Pradesh", intro: "Introduced by two grandmothers who had planned it since 2009.", tag: "ZaidAndAyesha", gs: "Hamza Qureshi", bs: "Sana Siddiqui" },
  midnight: { g: "Rohan Bose", b: "Ira Sengupta", gf: "Amit Bose", gm: "Madhuri Bose", bf: "Dipak Sengupta", bm: "Rina Sengupta", venue: "The River Terrace", address: "Strand Road", city: "Kolkata", state: "West Bengal", intro: "They stayed up to watch one eclipse and never really stopped talking.", tag: "RohanAndIra", gs: "Neel Bose", bs: "Tista Sengupta" },
  coastal: { g: "Aaron D'Souza", b: "Naomi Fernandes", gf: "Peter D'Souza", gm: "Maria D'Souza", bf: "Joseph Fernandes", bm: "Lorna Fernandes", venue: "Casa do Mar", address: "Beach Road, Benaulim", city: "Goa", state: "", intro: "She was teaching surfing. He was falling off. It worked out.", tag: "AaronAndNaomi", gs: "Kevin D'Souza", bs: "Rachel Fernandes" },
  luxury: { g: "Vihaan Malhotra", b: "Zara Khanna", gf: "Anil Malhotra", gm: "Pooja Malhotra", bf: "Karan Khanna", bm: "Simran Khanna", venue: "The Meridian Ballroom", address: "Marine Drive", city: "Mumbai", state: "Maharashtra", intro: "It began with one dance at a friend's wedding. They have saved you a place on the floor at theirs.", tag: "VihaanAndZara", gs: "Dev Malhotra", bs: "Aisha Khanna" },
  a: { g: "Dev Solanki", b: "Riya Shah", gf: "Hitesh Solanki", gm: "Jignasa Solanki", bf: "Paresh Shah", bm: "Hetal Shah", venue: "Rann Vilas", address: "Station Road", city: "Bhuj", state: "Gujarat", intro: "Nine nights of garba, one borrowed dandiya, and he never gave it back.", tag: "DevKiRiya", gs: "Yash Solanki", bs: "Krupa Shah" },
  b: { g: "Imraan Ali", b: "Noor Khan", gf: "Salim Ali", gm: "Zeenat Ali", bf: "Asif Khan", bm: "Shabana Khan", venue: "Chandni Gardens", address: "Civil Lines", city: "Jaipur", state: "Rajasthan", intro: "She corrected his Urdu. He has been grateful ever since.", tag: "ImraanAndNoor", gs: "Faiz Ali", bs: "Hiba Khan" },
  c: { g: "Siddharth Rao", b: "Maya Iyer", gf: "Mohan Rao", gm: "Vidya Rao", bf: "Ganesh Iyer", bm: "Padma Iyer", venue: "The Print House", address: "Church Street", city: "Bengaluru", state: "Karnataka", intro: "Matched on a playlist before they matched on anything else.", tag: "SidAndMaya", gs: "Varun Rao", bs: "Leela Iyer" },
  d: { g: "Ayaan Sen", b: "Kiara Dutta", gf: "Partha Sen", gm: "Sharmila Sen", bf: "Subir Dutta", bm: "Moushumi Dutta", venue: "The Old Studio", address: "Park Street", city: "Kolkata", state: "West Bengal", intro: "He designed the poster. She rewrote the headline. It was better.", tag: "AyaanAndKiara", gs: "Rik Sen", bs: "Mou Dutta" },
  e: { g: "Veer Chauhan", b: "Tanya Negi", gf: "Rajendra Chauhan", gm: "Asha Chauhan", bf: "Mohan Negi", bm: "Kamla Negi", venue: "Pine Ridge Lodge", address: "Upper Mall Road", city: "Manali", state: "Himachal Pradesh", intro: "One wrong turn on a trek, four hours of talking, and no hurry to be found.", tag: "VeerAndTanya", gs: "Kunal Chauhan", bs: "Isha Negi" },
  f: { g: "Nikhil Joshi", b: "Pooja Deshmukh", gf: "Sunil Joshi", gm: "Smita Joshi", bf: "Vilas Deshmukh", bm: "Anjali Deshmukh", venue: "Rangmahal Lawns", address: "Baner Road", city: "Pune", state: "Maharashtra", intro: "Rival debate captains. They have agreed to disagree for life.", tag: "NikhilWedsPooja", gs: "Aniket Joshi", bs: "Mrunal Deshmukh" },
  g: { g: "Leo Mathews", b: "Anna Pereira", gf: "George Mathews", gm: "Susan Mathews", bf: "Carl Pereira", bm: "Teresa Pereira", venue: "St Brigid's Hall", address: "Fort Road", city: "Kochi", state: "Kerala", intro: "He sang off-key in the choir until she moved to stand beside him.", tag: "LeoAndAnna", gs: "Alan Mathews", bs: "Rhea Pereira" },
  h: { g: "Kabeer Bajaj", b: "Myra Sethi", gf: "Raj Bajaj", gm: "Neelam Bajaj", bf: "Ajay Sethi", bm: "Rashmi Sethi", venue: "Studio 21", address: "Golf Course Road", city: "Gurugram", state: "Haryana", intro: "Last two people on the dance floor, three weddings in a row.", tag: "KabeerAndMyra", gs: "Arnav Bajaj", bs: "Tara Sethi" },
  i: { g: "Aarav Pillai", b: "Diya Varma", gf: "Hari Pillai", gm: "Geetha Pillai", bf: "Ravi Varma", bm: "Latika Varma", venue: "Lotus Lake House", address: "Lake Road", city: "Kumarakom", state: "Kerala", intro: "Neighbours on the same train for two years, until one of them finally said hello.", tag: "AaravAndDiya", gs: "Rohit Pillai", bs: "Nila Varma" },
  j: { g: "Mihir Trivedi", b: "Naina Vyas", gf: "Ketan Trivedi", gm: "Falguni Trivedi", bf: "Nilesh Vyas", bm: "Alpa Vyas", venue: "Heritage Haveli", address: "Walled City", city: "Ahmedabad", state: "Gujarat", intro: "He cut her kite on Uttarayan. She made him climb up and fetch it.", tag: "MihirAndNaina", gs: "Parth Trivedi", bs: "Kavya Vyas" },
  k: { g: "Abhay Meena", b: "Gauri Pawar", gf: "Ramesh Meena", gm: "Kanta Meena", bf: "Suresh Pawar", bm: "Lata Pawar", venue: "Sahyadri Courtyard", address: "College Road", city: "Nashik", state: "Maharashtra", intro: "She was painting the village wall. He held the ladder all afternoon.", tag: "AbhayWedsGauri", gs: "Vijay Meena", bs: "Rupali Pawar" },
  l: { g: "Reyansh Ghosh", b: "Aditi Basu", gf: "Tapan Ghosh", gm: "Sudeshna Ghosh", bf: "Arup Basu", bm: "Chandana Basu", venue: "The Observatory Lawn", address: "Hill Cart Road", city: "Darjeeling", state: "West Bengal", intro: "Two people, one telescope, and a very cloudy night.", tag: "ReyanshAndAditi", gs: "Shubho Ghosh", bs: "Titli Basu" },
  m: { g: "Rishabh Doshi", b: "Khushi Mehta", gf: "Bharat Doshi", gm: "Nita Doshi", bf: "Jayesh Mehta", bm: "Daksha Mehta", venue: "Marble Court", address: "Hill Road", city: "Palitana", state: "Gujarat", intro: "They met planning a cousin's wedding and quietly started on their own.", tag: "RishabhWedsKhushi", gs: "Harsh Doshi", bs: "Mansi Mehta" },
  n: { g: "Anand Barua", b: "Maitri Sharma", gf: "Prabir Barua", gm: "Sulekha Barua", bf: "Dinesh Sharma", bm: "Vandana Sharma", venue: "Lotus Retreat", address: "Monastery Road", city: "Gangtok", state: "Sikkim", intro: "A silent retreat, a shared umbrella, and a great deal to say afterwards.", tag: "AnandAndMaitri", gs: "Tapan Barua", bs: "Ritu Sharma" },
  o: { g: "Daniel Abraham", b: "Leah Moses", gf: "Samuel Abraham", gm: "Ruth Abraham", bf: "Joseph Moses", bm: "Miriam Moses", venue: "The Olive Courtyard", address: "Synagogue Lane", city: "Kochi", state: "Kerala", intro: "Their grandmothers introduced them. Both still claim the credit.", tag: "DanielAndLeah", gs: "Aaron Abraham", bs: "Esther Moses" },
  p: { g: "Cyrus Contractor", b: "Freya Daruwala", gf: "Rustom Contractor", gm: "Shireen Contractor", bf: "Homi Daruwala", bm: "Zarin Daruwala", venue: "The Old Baug", address: "Grant Road", city: "Mumbai", state: "Maharashtra", intro: "He burnt the first dhansak he cooked for her. She had seconds.", tag: "CyrusAndFreya", gs: "Jehan Contractor", bs: "Tanaz Daruwala" },
};

/** Which made-up couple shows off each scene design. */
const LIKE: Record<Exclude<TemplateId, Classic>, Who> = {
  templebells: "traditional", kalash: "traditional", minaret: "b", noorgeometry: "nikah", goldenwater: "phulkari", kesri: "phulkari", whitechapel: "g", candlelit: "g",
  marbletemple: "m", auspicious: "m", stupadawn: "n", bodhitree: "n", chuppah: "o", pomegranate: "o", chalkflame: "p", manylamps: "d",
  marigoldpop: "f", palace: "royal", peacock: "b", lotuspond: "i", pichwai: "j", warli: "k", madhubani: "l", blockprint: "b", ajrakh: "a", kanjivaram: "temple",
  rangoli: "f", flowercanopy: "floral", festoon: "e", fireworks: "h", disco: "h", filmposter: "phulkari", vinyl: "c", boardingpass: "d", mountains: "e", desert: "royal",
  kites: "j", monsoon: "i", sageline: "minimal", eucalyptus: "coastal", bohoarch: "c", papercut: "d", terrazzo: "c", bauhaus: "d", bigtype: "h", magazine: "luxury",
  newspaper: "d", marquee: "luxury", neon: "h", aurora: "c", marble: "luxury", contour: "e", origami: "l", celestial: "l", postcard: "coastal", scrapbook: "f",
  stainedglass: "g", santorini: "g", lemongrove: "coastal", sakura: "midnight", meadow: "floral", tropical: "i", elephants: "royal", balloons: "l", rosegold: "luxury", velvetrose: "midnight",
  chikankari: "nikah", henna: "nikah", popart: "f", pixel: "c",
};

export function sampleInvitation(template: TemplateId): InvitationData {
  const who: Who = template in LIKE ? LIKE[template as keyof typeof LIKE] : (template as Classic);
  const c = COUPLES[who];
  const on = upcoming(75);
  const place = { venue: c.venue, address: `${c.address}, ${c.city}`, mapsUrl: "", photo: null };
  const d = emptyInvitation();
  const t = TEMPLATES[template];
  const names = EVENTS[who] ?? ["Haldi and Mehendi", "Sangeet", "Wedding ceremony", "Reception"];
  return {
    ...d,
    template,
    opening: t.starts.opening,
    effect: t.starts.effect,
    music: { ...d.music, tune: t.starts.tune },
    couple: { ...d.couple, groomName: c.g, brideName: c.b, intro: c.intro, hashtag: c.tag },
    family: {
      groom: { father: c.gf, mother: c.gm, members: [{ relation: "Brother", name: c.gs }], photo: null },
      bride: { father: c.bf, mother: c.bm, members: [{ relation: "Sister", name: c.bs }], photo: null },
    },
    events: [
      { id: "s1", name: names[0], date: on(-1), startTime: "10:00", endTime: "14:00", description: "Come early, wear something bright.", ...place },
      { id: "s2", name: names[1], date: on(-1), startTime: "19:00", endTime: "23:00", description: "Both families have been rehearsing. Come and be kind.", ...place },
      { id: "s3", name: names[2], date: on(0), startTime: "11:30", endTime: "13:30", description: "It begins on time, so please arrive a little early.", ...place },
      { id: "s4", name: names[3], date: on(0), startTime: "19:30", endTime: "", description: "Dinner, blessings and photographs.", ...place },
    ],
    details: {
      ...d.details, date: on(0), time: "11:30", venue: c.venue, address: c.address, city: c.city, state: c.state,
      rsvpMessage: "Please let us know by the end of the month, so there is a seat and a plate waiting for you.", dressCode: "Indian festive",
    },
  };
}
