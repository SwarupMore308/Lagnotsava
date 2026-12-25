import { emptyInvitation, type InvitationData, type TemplateId } from "./schema";
import { TEMPLATES } from "./templates";

/** Sample weddings always fall on a date still ahead, so countdowns run. */
function upcoming(daysAhead: number) {
  const d = new Date(Date.now() + daysAhead * 86400e3);
  const iso = (off: number) => new Date(d.getTime() + off * 86400e3).toISOString().slice(0, 10);
  return iso;
}

const EVENTS: Partial<Record<TemplateId, string[]>> = {
  temple: ["Nischayathartham", "Reception", "Muhurtham", "Sadya lunch"],
  phulkari: ["Mehndi and Maiyan", "Jaggo night", "Anand Karaj", "Reception"],
  nikah: ["Manjha", "Mehndi night", "Nikah", "Walima"],
  coastal: ["Roce", "Sundowner", "Church ceremony", "Beach reception"],
};

const COUPLES: Record<TemplateId, { g: string; b: string; gf: string; gm: string; bf: string; bm: string; venue: string; address: string; city: string; state: string; intro: string; tag: string; gs: string; bs: string }> = {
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
};

export function sampleInvitation(template: TemplateId): InvitationData {
  const c = COUPLES[template];
  const on = upcoming(75);
  const place = { venue: c.venue, address: `${c.address}, ${c.city}`, mapsUrl: "", photo: null };
  const d = emptyInvitation();
  const t = TEMPLATES[template];
  const names = EVENTS[template] ?? ["Haldi and Mehendi", "Sangeet", "Wedding ceremony", "Reception"];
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
