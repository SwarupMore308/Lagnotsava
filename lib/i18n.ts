/** Words the invitation itself supplies. Names, venues and messages are the couple's own. */
export const LANGUAGES = [{ id: "en", label: "English" }, { id: "hi", label: "हिन्दी" }, { id: "mr", label: "मराठी" }] as const;
export type Lang = (typeof LANGUAGES)[number]["id"];

const en = {
  invitation: "Invitation", wedding: "Wedding", relations: { Other: "With love from" } as Record<string, string>,
  open: "Open invitation", dear: "Dear", invited: "You're invited", weds: "weds", and: "and",
  message: (g: string, b: string) => `With the blessings of our parents and the love of our families, we joyfully invite you to celebrate the wedding of ${g} and ${b}.`,
  with: "with", couple: "The couple", sonOf: "Son of", daughterOf: "Daughter of", families: "Our families", familyOf: (n: string) => `${n}'s family`,
  father: "Father", mother: "Mother", events: "Wedding events", dress: "Dress code", directions: "Directions", getDirections: "Get directions", calendar: "Add to calendar",
  gallery: "Moments together", countdown: "Until we say yes", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds",
  married: "Happily married", thanks: "Thank you for the love and blessings that made our day.", venue: "The venue", live: "Watch live",
  rsvp: "Will you join us?", name: "Your name", phone: "Phone number (optional)", will: "Will you be there?", yes: "Yes, attending", no: "Can't attend", maybe: "Maybe",
  guests: "Number of guests, including you", wish: "A blessing or message for the couple (optional)", send: "Send reply", sending: "Sending", call: "Prefer to call?",
  wishes: "Blessings from loved ones", closing: "Your presence will make our celebration even more special. We look forward to celebrating this beautiful beginning with you.",
  share: "Share on WhatsApp", cardLine: "invite you to celebrate the wedding of", together: "Together with their families", song: "Our song", to: "to",
  seeYou: "See you there", missed: "You'll be missed", noted: "Noted, hope you can make it", replied: (n: string) => `Your reply is with ${n}.`, again: "Send another reply", scrollOn: "Scroll by itself", scrollOff: "Stop scrolling",
};
export type Words = typeof en;

const hi: Words = {
  invitation: "निमंत्रण", wedding: "विवाह", relations: { "Grandfather": "दादा/नाना", "Grandmother": "दादी/नानी", "Brother": "भाई", "Sister": "बहन", "Brother-in-law": "जीजा/साला", "Sister-in-law": "भाभी/साली", "Uncle": "चाचा/मामा", "Aunt": "चाची/मामी", "Nephew": "भतीजा/भांजा", "Niece": "भतीजी/भांजी", "Other": "स्नेहाकांक्षी" } as Record<string, string>,
  open: "निमंत्रण खोलें", dear: "प्रिय", invited: "आप सादर आमंत्रित हैं", weds: "संग", and: "और",
  message: (g, b) => `माता-पिता के आशीर्वाद और परिवार के स्नेह के साथ, ${g} और ${b} के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।`,
  with: "एवं", couple: "वर और वधू", sonOf: "सुपुत्र:", daughterOf: "सुपुत्री:", families: "हमारे परिवार", familyOf: (n) => `${n} का परिवार`,
  father: "पिता", mother: "माता", events: "विवाह कार्यक्रम", dress: "पोशाक", directions: "रास्ता देखें", getDirections: "रास्ता देखें", calendar: "कैलेंडर में जोड़ें",
  gallery: "यादगार पल", countdown: "शुभ घड़ी तक", days: "दिन", hours: "घंटे", minutes: "मिनट", seconds: "सेकंड",
  married: "विवाह संपन्न हुआ", thanks: "आपके प्यार और आशीर्वाद के लिए हार्दिक धन्यवाद।", venue: "विवाह स्थल", live: "लाइव देखें",
  rsvp: "क्या आप पधारेंगे?", name: "आपका नाम", phone: "फ़ोन नंबर (वैकल्पिक)", will: "क्या आप आ रहे हैं?", yes: "हाँ, आएँगे", no: "नहीं आ सकेंगे", maybe: "शायद",
  guests: "कुल मेहमान, आपको मिलाकर", wish: "वर-वधू के लिए आशीर्वाद या संदेश (वैकल्पिक)", send: "उत्तर भेजें", sending: "भेजा जा रहा है", call: "फ़ोन करना चाहेंगे?",
  wishes: "अपनों के आशीर्वाद", closing: "आपकी उपस्थिति हमारी खुशियों को और बढ़ा देगी। इस शुभ अवसर पर हम आपकी प्रतीक्षा करेंगे।",
  share: "WhatsApp पर भेजें", cardLine: "शुभ विवाह में आपको सादर आमंत्रित करते हैं", together: "दोनों परिवारों की ओर से", song: "हमारा गीत", to: "से",
  seeYou: "आपसे मिलने की प्रतीक्षा रहेगी", missed: "आपकी कमी महसूस होगी", noted: "धन्यवाद, आपके आने की आशा है", replied: (n) => `आपका उत्तर ${n} तक पहुँच गया है।`, again: "एक और उत्तर भेजें", scrollOn: "अपने आप स्क्रॉल करें", scrollOff: "स्क्रॉल रोकें",
};
const mr: Words = {
  invitation: "निमंत्रण", wedding: "विवाह", relations: { "Grandfather": "आजोबा", "Grandmother": "आजी", "Brother": "भाऊ", "Sister": "बहीण", "Brother-in-law": "भावोजी/मेहुणे", "Sister-in-law": "वहिनी/मेहुणी", "Uncle": "काका/मामा", "Aunt": "काकू/मामी", "Nephew": "पुतण्या/भाचा", "Niece": "पुतणी/भाची", "Other": "स्नेहांकित" } as Record<string, string>,
  open: "निमंत्रण उघडा", dear: "प्रिय", invited: "आपणांस सप्रेम निमंत्रण", weds: "आणि", and: "आणि",
  message: (g, b) => `आई-वडिलांच्या आशीर्वादाने आणि कुटुंबाच्या प्रेमाने, ${g} आणि ${b} यांच्या शुभविवाहास आपण सहकुटुंब उपस्थित राहावे, ही आग्रहाची विनंती.`,
  with: "आणि", couple: "वर आणि वधू", sonOf: "सुपुत्र:", daughterOf: "सुकन्या:", families: "आमचे कुटुंबीय", familyOf: (n) => `${n} यांचे कुटुंब`,
  father: "वडील", mother: "आई", events: "विवाह सोहळे", dress: "पोशाख", directions: "मार्ग पाहा", getDirections: "मार्ग पाहा", calendar: "कॅलेंडरमध्ये जोडा",
  gallery: "आठवणीतील क्षण", countdown: "शुभमुहूर्तापर्यंत", days: "दिवस", hours: "तास", minutes: "मिनिटे", seconds: "सेकंद",
  married: "विवाह संपन्न झाला", thanks: "आपल्या प्रेमासाठी आणि आशीर्वादासाठी मनःपूर्वक आभार.", venue: "विवाहस्थळ", live: "थेट पाहा",
  rsvp: "आपण येणार ना?", name: "आपले नाव", phone: "फोन नंबर (ऐच्छिक)", will: "आपण उपस्थित राहणार का?", yes: "हो, येणार", no: "येऊ शकणार नाही", maybe: "कदाचित",
  guests: "एकूण पाहुणे, आपल्यासह", wish: "वधू-वरांसाठी आशीर्वाद किंवा संदेश (ऐच्छिक)", send: "उत्तर पाठवा", sending: "पाठवत आहे", call: "फोन करायचा आहे?",
  wishes: "आप्तेष्टांचे आशीर्वाद", closing: "आपल्या उपस्थितीने आमचा आनंद द्विगुणित होईल. या मंगल प्रसंगी आम्ही आपली वाट पाहत आहोत.",
  share: "WhatsApp वर पाठवा", cardLine: "शुभविवाहाचे सप्रेम निमंत्रण देत आहेत", together: "दोन्ही कुटुंबांच्या वतीने", song: "आमचे गाणे", to: "ते",
  seeYou: "भेटूया लवकरच", missed: "आपली उणीव भासेल", noted: "धन्यवाद, आपण याल अशी आशा आहे", replied: (n) => `आपले उत्तर ${n} यांच्यापर्यंत पोहोचले आहे.`, again: "आणखी एक उत्तर पाठवा", scrollOn: "आपोआप स्क्रोल करा", scrollOff: "स्क्रोल थांबवा",
};
export const WORDS: Record<Lang, Words> = { en, hi, mr };

export const DATE_WORDS: Record<Lang, { months: string[]; days: string[] }> = {
  en: { months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
  hi: { months: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], days: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"] },
  mr: { months: ["जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून", "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"], days: ["रविवार", "सोमवार", "मंगळवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"] },
};
