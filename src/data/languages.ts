import { LanguageOption } from "../types/translator";

export const LANGUAGES: LanguageOption[] = [
  // Featured & Indic Languages
  { code: "en", name: "English", nativeName: "English", speechLocale: "en-US", region: "European", sampleText: "Good morning! Could we review the quarterly localization roadmap today?" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", speechLocale: "ta-IN", region: "Indic", sampleText: "வணக்கம்! இன்று உங்கள் நாள் இனிதாக அமைய வாழ்த்துக்கள்." },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", speechLocale: "hi-IN", region: "Indic", sampleText: "नमस्ते! हमारी नई परियोजना पर चर्चा करने के लिए धन्यवाद।" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", speechLocale: "ml-IN", region: "Indic", sampleText: "നമസ്കാരം! എല്ലാവർക്കും സുഖമാണെന്ന് കരുതുന്നു." },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", speechLocale: "te-IN", region: "Indic", sampleText: "నమస్కారం! ఈ రోజు సమావేశానికి స్వాగతం." },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", speechLocale: "kn-IN", region: "Indic", sampleText: "ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಸಹಕಾರಕ್ಕೆ ತುಂಬಾ ಧನ್ಯವಾದಗಳು." },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", speechLocale: "bn-IN", region: "Indic", sampleText: "নমস্কার! আপনার সাথে কাজ করে খুব ভালো লাগছে।" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", speechLocale: "mr-IN", region: "Indic", sampleText: "नमस्कार! आजची बैठक अत्यंत यशस्वी झाली." },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", speechLocale: "gu-IN", region: "Indic", sampleText: "નમસ્તે! તમારો દિવસ શુભ રહે." },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", speechLocale: "pa-IN", region: "Indic", sampleText: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ।" },
  { code: "ur", name: "Urdu", nativeName: "اردو", speechLocale: "ur-PK", region: "Indic", rtl: true, sampleText: "السلام علیکم! آپ سے مل کر بہت خوشی ہوئی۔" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", speechLocale: "or-IN", region: "Indic", sampleText: "ନମସ୍କାର! ଆପଣ କେମିତି ଅଛନ୍ତି?" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া", speechLocale: "as-IN", region: "Indic", sampleText: "নমস্কাৰ! আপোনাৰ দিনটো শুভ হওক।" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली", speechLocale: "ne-NP", region: "Indic", sampleText: "नमस्ते! तपाईंलाई कस्तो छ?" },
  { code: "si", name: "Sinhala", nativeName: "සිංහල", speechLocale: "si-LK", region: "Indic", sampleText: "ආයුබෝවන්! ඔබට සුභ දවසක් වේවා." },

  // European Languages
  { code: "fr", name: "French", nativeName: "Français", speechLocale: "fr-FR", region: "European", sampleText: "Bonjour ! Nous sommes ravis de collaborer avec votre équipe internationale." },
  { code: "de", name: "German", nativeName: "Deutsch", speechLocale: "de-DE", region: "European", sampleText: "Guten Tag! Vielen Dank für Ihre schnelle Rückmeldung zum Projekt." },
  { code: "es", name: "Spanish", nativeName: "Español", speechLocale: "es-ES", region: "European", sampleText: "¡Hola! Nos encantaría presentar nuestra nueva plataforma de traducción." },
  { code: "it", name: "Italian", nativeName: "Italiano", speechLocale: "it-IT", region: "European", sampleText: "Buongiorno! È un vero piacere collaborare con voi." },
  { code: "pt", name: "Portuguese", nativeName: "Português", speechLocale: "pt-BR", region: "European", sampleText: "Olá! Obrigado por entrar em contato com a nossa equipe." },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", speechLocale: "nl-NL", region: "European", sampleText: "Goedemorgen! Hoe verloopt de voorbereiding van de lancering?" },
  { code: "ru", name: "Russian", nativeName: "Русский", speechLocale: "ru-RU", region: "European", sampleText: "Здравствуйте! Мы рады приветствовать вас на нашей платформе." },
  { code: "pl", name: "Polish", nativeName: "Polski", speechLocale: "pl-PL", region: "European", sampleText: "Dzień dobry! Dziękujemy za przesłanie dokumentacji." },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", speechLocale: "uk-UA", region: "European", sampleText: "Вітаємо! Бажаємо вам продуктивного дня." },
  { code: "sv", name: "Swedish", nativeName: "Svenska", speechLocale: "sv-SE", region: "European", sampleText: "Hej! Tack för ett inspirerande möte idag." },
  { code: "no", name: "Norwegian", nativeName: "Norsk", speechLocale: "nb-NO", region: "European", sampleText: "God dag! Vi ser frem til videre samarbeid." },
  { code: "da", name: "Danish", nativeName: "Dansk", speechLocale: "da-DK", region: "European", sampleText: "Hej! Tak for din besked og hurtige svar." },
  { code: "fi", name: "Finnish", nativeName: "Suomi", speechLocale: "fi-FI", region: "European", sampleText: "Hei! Kiitos yhteydenotosta ja mukavaa päivää." },
  { code: "el", name: "Greek", nativeName: "Ελληνικά", speechLocale: "el-GR", region: "European", sampleText: "Καλημέρα! Χαίρομαι πολύ που συνεργαζόμαστε." },
  { code: "cs", name: "Czech", nativeName: "Čeština", speechLocale: "cs-CZ", region: "European", sampleText: "Dobrý den! Děkujeme za vaši zprávu." },
  { code: "ro", name: "Romanian", nativeName: "Română", speechLocale: "ro-RO", region: "European", sampleText: "Bună ziua! Vă mulțumim pentru colaborare." },
  { code: "hu", name: "Hungarian", nativeName: "Magyar", speechLocale: "hu-HU", region: "European", sampleText: "Jó napot kívánok! Köszönjük az együttműködést." },
  { code: "bg", name: "Bulgarian", nativeName: "Български", speechLocale: "bg-BG", region: "European", sampleText: "Здравейте! Приятно ми е да се запознаем." },
  { code: "hr", name: "Croatian", nativeName: "Hrvatski", speechLocale: "hr-HR", region: "European", sampleText: "Dobar dan! Hvala na vašem vremenu." },
  { code: "sk", name: "Slovak", nativeName: "Slovenčina", speechLocale: "sk-SK", region: "European", sampleText: "Dobrý deň! Ďakujeme za vašu správu." },
  { code: "ca", name: "Catalan", nativeName: "Català", speechLocale: "ca-ES", region: "European", sampleText: "Bon dia! Moltes gràcies per la vostra ajuda." },
  { code: "ga", name: "Irish", nativeName: "Gaeilge", speechLocale: "ga-IE", region: "European", sampleText: "Dia duit! Go raibh maith agat." },

  // East Asian Languages
  { code: "ja", name: "Japanese", nativeName: "日本語", speechLocale: "ja-JP", region: "East Asian", sampleText: "おはようございます。本日の会議をよろしくお願いいたします。" },
  { code: "ko", name: "Korean", nativeName: "한국어", speechLocale: "ko-KR", region: "East Asian", sampleText: "안녕하세요! 오늘 회의에 참석해 주셔서 감사합니다." },
  { code: "zh-CN", name: "Chinese (Simplified)", nativeName: "简体中文", speechLocale: "zh-CN", region: "East Asian", sampleText: "您好！很高兴能与您的团队开展全球化合作。" },
  { code: "zh-TW", name: "Chinese (Traditional)", nativeName: "繁體中文", speechLocale: "zh-TW", region: "East Asian", sampleText: "您好！感謝您使用我們的智慧翻譯平台。" },
  { code: "mn", name: "Mongolian", nativeName: "Монгол", speechLocale: "mn-MN", region: "East Asian", sampleText: "Сайн байна уу! Танд амжилт хүсье." },

  // Middle Eastern Languages
  { code: "ar", name: "Arabic", nativeName: "العربية", speechLocale: "ar-SA", region: "Middle Eastern", rtl: true, sampleText: "مرحباً! يسعدنا التعاون معكم في هذا المشروع الدولي." },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", speechLocale: "tr-TR", region: "Middle Eastern", sampleText: "Merhaba! Ekibimizle iletişime geçtiğiniz için teşekkürler." },
  { code: "fa", name: "Persian", nativeName: "فارسی", speechLocale: "fa-IR", region: "Middle Eastern", rtl: true, sampleText: "سلام! از همکاری با شما بسیار خوشحالیم." },
  { code: "he", name: "Hebrew", nativeName: "עברית", speechLocale: "he-IL", region: "Middle Eastern", rtl: true, sampleText: "שלום! תודה רבה על שיתוף הפעולה." },
  { code: "az", name: "Azerbaijani", nativeName: "Azərbaycan", speechLocale: "az-AZ", region: "Middle Eastern", sampleText: "Salam! Gününüz uğurlu keçsin." },

  // Southeast Asian Languages
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", speechLocale: "vi-VN", region: "Southeast Asian", sampleText: "Xin chào! Rất vui được hợp tác cùng bạn hôm nay." },
  { code: "th", name: "Thai", nativeName: "ไทย", speechLocale: "th-TH", region: "Southeast Asian", sampleText: "สวัสดีครับ ยินดีที่ได้ร่วมงานกับคุณในวันนี้" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", speechLocale: "id-ID", region: "Southeast Asian", sampleText: "Halo! Terima kasih telah menghubungi tim kami." },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu", speechLocale: "ms-MY", region: "Southeast Asian", sampleText: "Selamat pagi! Terima kasih atas kerjasama anda." },
  { code: "tl", name: "Filipino", nativeName: "Filipino", speechLocale: "fil-PH", region: "Southeast Asian", sampleText: "Magandang araw! Maraming salamat sa inyong tulong." },
  { code: "my", name: "Burmese", nativeName: "မြန်မာ", speechLocale: "my-MM", region: "Southeast Asian", sampleText: "မင်္ဂလာပါ! တွေ့ရတာ ဝမ်းသာပါတယ်။" },
  { code: "km", name: "Khmer", nativeName: "ខ្មែរ", speechLocale: "km-KH", region: "Southeast Asian", sampleText: "សួស្តី! សូមអរគុណសម្រាប់ការជួយ។" },

  // African & Other Languages
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", speechLocale: "sw-KE", region: "African & Other", sampleText: "Habari! Tunafurahi kushirikiana nanyi leo." },
  { code: "af", name: "Afrikaans", nativeName: "Afrikaans", speechLocale: "af-ZA", region: "African & Other", sampleText: "Goeiedag! Dankie vir u vriendelike ondersteuning." },
  { code: "am", name: "Amharic", nativeName: "አማርኛ", speechLocale: "am-ET", region: "African & Other", sampleText: "ሰላም! ዛሬ እንዴት ነዎት?" },
  { code: "zu", name: "Zulu", nativeName: "isiZulu", speechLocale: "zu-ZA", region: "African & Other", sampleText: "Sawubona! Siyabonga ngokuxhumana nathi." },
];

export const POPULAR_LANGUAGE_CODES = [
  "en",
  "ta",
  "hi",
  "ml",
  "te",
  "kn",
  "fr",
  "de",
  "es",
  "ja",
  "ko",
  "zh-CN",
  "ar",
];

export function findLanguageByCode(code: string): LanguageOption | undefined {
  return LANGUAGES.find((lang) => lang.code.toLowerCase() === code.toLowerCase());
}
