import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const ta: Record<string, string> = {
  "The city, without a chauffeur.": "சாரதியில்லாமல், நகரம் உங்களுக்காக.",
  "Self-drive cars across Tamil Nadu. Hourly through monthly. The fare is calculated before you reserve.":
    "தமிழ்நாடு முழுவதும் சுயமாக ஓட்டும் கார்கள். மணி முதல் மாதம் வரை. முன்பதிவுக்கு முன் கட்டணம் கணக்கிடப்படும்.",
  Fleet: "வாகனங்கள்",
  Policies: "விதிகள்",
  Support: "உதவி",
  Account: "கணக்கு",
  Operations: "இயக்கம்",
  "Sign in": "உள்நுழை",
  Pickup: "எடுப்பு",
  Return: "திருப்பம்",
  "Search cars": "கார்களைத் தேடு",
  Desk: "மையம்",
  "Where we hand over the car, or dispatch it from.": "காரை ஒப்படைக்கும் அல்லது அனுப்பும் இடம்.",
  "Doorstep or desk": "வீட்டு வாசல் அல்லது மையம்",
  "Self pickup": "நானே எடுப்பேன்",
  Doorstep: "வீட்டு வாசல்",
  "Fixed kilometres": "நிர்ணய கிலோமீட்டர்",
  "Unlimited kilometres": "வரம்பற்ற கிலோமீட்டர்",
  "Fuel excluded": "எரிபொருள் தனியாக",
  "Fuel included": "எரிபொருள் உட்பட",
  Category: "வகை",
  Transmission: "கியர்",
  Fuel: "எரிபொருள்",
  Seats: "இருக்கைகள்",
  Any: "அனைத்தும்",
  Hatchback: "ஹேட்ச்பேக்",
  Sedan: "சேடன்",
  SUV: "எஸ்யூவி",
  MUV: "எம்யூவி",
  Premium: "பிரீமியம்",
  Manual: "கையியக்கி",
  Automatic: "தானியங்கி",
  Petrol: "பெட்ரோல்",
  Diesel: "டீசல்",
  Reserve: "முன்பதிவு",
  "From": "தொடக்கம்",
  day: "நாள்",
  Available: "கிடைக்கும்",
  "None free": "ஒன்றும் காலி இல்லை",
  "How a rental moves": "ஒரு வாடகை எப்படி நகரும்",
  "Choose a desk and a window.": "ஒரு மையத்தையும் நேரத்தையும் தேர்வு செய்யுங்கள்.",
  "We price it on the server and hold one physical car.": "சேவையகம் கட்டணம் கணக்கிட்டு ஒரு காரை நிறுத்தி வைக்கும்.",
  "Licence, identity, then a payment the desk confirms.": "உரிமம், அடையாளம், பின்னர் மையம் உறுதிசெய்யும் கட்டணம்.",
  "Handover, the road, return, inspection, deposit.": "ஒப்படைப்பு, சாலை, திருப்பம், சோதனை, வைப்புத்தொகை.",
  "Service desks": "சேவை மையங்கள்",
  "Open the map": "வரைபடத்தைத் திற",
  "JPR Cars is operated by XConversionLab.": "JPR Cars-ஐ XConversionLab இயக்குகிறது.",
  "Published terms": "வெளியிடப்பட்ட விதிகள்",
  "Every fee below is read from the operations desk. The website does not keep a private copy.":
    "கீழுள்ள ஒவ்வொரு கட்டணமும் இயக்க மேசையிலிருந்து படிக்கப்படுகிறது. இணையதளம் தனி நகலை வைத்திருப்பதில்லை.",
  "Refundable security deposit": "திரும்பப் பெறக்கூடிய பாதுகாப்பு வைப்பு",
  "Shown on each car. It is not a fare. It is held, then released after inspection.":
    "ஒவ்வொரு காரிலும் காட்டப்படும். இது வாடகை அல்ல. சோதனைக்குப் பிறகு விடுவிக்கப்படும்.",
  "Cancellation": "ரத்து",
  "Free when the desk is told this many hours before pickup.": "எடுப்புக்கு இத்தனை மணி நேரத்துக்கு முன் தெரிவித்தால் கட்டணம் இல்லை.",
  "Inside that window, this share of the rental fare is kept.": "அந்த நேரத்துக்குள், வாடகையின் இந்த பங்கு நிறுத்தப்படும்.",
  "After pickup has passed, this share of the rental fare is kept.": "எடுப்பு நேரம் கடந்த பின், வாடகையின் இந்த பங்கு நிறுத்தப்படும்.",
  "Late return": "தாமதமான திருப்பம்",
  "Each begun hour past the agreed return.": "ஒப்புக்கொண்ட திருப்பத்துக்குப் பிறகு தொடங்கும் ஒவ்வொரு மணிக்கும்.",
  "Goods and services tax": "சரக்கு மற்றும் சேவை வரி",
  "Applied to the taxable fare. Not to the deposit.": "வரி விதிக்கப்படும் வாடகைக்கு. வைப்புத்தொகைக்கு அல்ல.",
  "A hold lasts this many minutes while documents are uploaded, then this many hours while payment is confirmed.":
    "ஆவணங்கள் பதிவேற்றப்படும் வரை இத்தனை நிமிடம், கட்டணம் உறுதிசெய்யப்படும் வரை இத்தனை மணி நேரம் ஒரு நிறுத்திவைப்பு நீடிக்கும்.",
  "Roadside and the desk": "சாலையோர உதவியும் மையமும்",
  "Write to the desk": "மையத்துக்கு எழுதுங்கள்",
  "Send": "அனுப்பு",
  Message: "செய்தி",
  "Roadside assistance": "சாலையோர உதவி",
  "General support": "பொது உதவி",
  "Booking reference, optional": "முன்பதிவு குறிப்பு, விருப்பம்",
  "Your trips": "உங்கள் பயணங்கள்",
  Notifications: "அறிவிப்புகள்",
  Profile: "சுயவிவரம்",
  "Display name": "பெயர்",
  Phone: "தொலைபேசி",
  "Licence number": "உரிம எண்",
  Save: "சேமி",
  "No trips yet.": "இன்னும் பயணங்கள் இல்லை.",
  "No notifications.": "அறிவிப்புகள் இல்லை.",
  "Sign in to reserve a car, upload a licence, and follow a booking.":
    "காரை முன்பதிவு செய்ய, உரிமம் பதிவேற்ற, முன்பதிவைப் பின்தொடர உள்நுழையுங்கள்.",
  "Continue with": "தொடரவும்",
  "Create an account": "கணக்கு உருவாக்கு",
  "Email": "மின்னஞ்சல்",
  Password: "கடவுச்சொல்",
  Name: "பெயர்",
  "Already registered": "ஏற்கெனவே பதிவு",
  "New driver": "புதிய ஓட்டுநர்",
  Coupon: "கூப்பன்",
  "Price breakdown": "கட்டண விவரம்",
  Deposit: "வைப்பு",
  "Payable now": "இப்போது செலுத்த வேண்டியது",
  Tax: "வரி",
  Discount: "தள்ளுபடி",
  "Included distance": "உள்ளடங்கிய தூரம்",
  Unlimited: "வரம்பற்றது",
  "Extra kilometre": "கூடுதல் கிலோமீட்டர்",
  "Get a price": "கட்டணம் காண்",
  "This quote is calculated on the server for these exact times.":
    "இந்த கட்டணம் இந்த நேரங்களுக்கு சேவையகத்தில் கணக்கிடப்பட்டது.",
  "Payment is not captured in the browser. Submit the reference from your transfer. The desk confirms the exact amount before the car is confirmed.":
    "உலாவியில் பணம் பிடிக்கப்படுவதில்லை. உங்கள் பரிமாற்ற குறிப்பை அனுப்புங்கள். தொகை உறுதிசெய்யப்பட்ட பிறகே கார் உறுதிசெய்யப்படும்.",
  "Payment reference": "கட்டண குறிப்பு",
  "Submit reference": "குறிப்பை அனுப்பு",
  "Driving licence": "ஓட்டுநர் உரிமம்",
  "Identity document": "அடையாள ஆவணம்",
  Upload: "பதிவேற்று",
  "I have the car": "கார் என்னிடம் உள்ளது",
  "Request return": "திருப்பத்தைக் கோரு",
  "Request extension": "நீட்டிப்பைக் கோரு",
  "Cancel reservation": "முன்பதிவை ரத்து செய்",
  Invoice: "விலைப்பட்டியல்",
  Review: "விமர்சனம்",
  "English": "English",
  "Tamil": "தமிழ்",
};

type Locale = "en" | "ta";

type Ctx = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (phrase: string) => string;
};

const I18nContext = createContext<Ctx>({
  locale: "en",
  setLocale: () => undefined,
  t: (phrase) => phrase,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  useEffect(() => {
    const saved = window.localStorage.getItem("jpr-locale");
    if (saved === "ta" || saved === "en") setLocaleState(saved);
  }, []);
  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem("jpr-locale", next);
  };
  const t = (phrase: string) => (locale === "ta" ? (ta[phrase] ?? phrase) : phrase);
  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
