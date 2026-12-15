import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  Category,
  CreateOrderInput,
  CreateProductInput,
  DashboardStats,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreSettings,
  UpdateOrderInput,
  UpdateProductInput,
  UpdateStoreSettingsInput,
} from "./types";
import { generateOrderNumber, slugify } from "./format";

interface DemoDatabase {
  categories: Category[];
  products: Product[];
  orders: Order[];
  store_settings: StoreSettings;
}

const DATA_FILE_PATH = path.join(process.cwd(), ".angurbari-demo-data.json");

function createInitialSeedData(): DemoDatabase {
  const now = new Date().toISOString();
  const oneDayAgo = new Date(Date.now() - 86400 * 1000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 2 * 86400 * 1000).toISOString();
  const fourDaysAgo = new Date(Date.now() - 4 * 86400 * 1000).toISOString();

  const categories: Category[] = [
    {
      id: "11111111-1111-4111-8111-111111111101",
      name: "Fresh Grapes",
      name_bn: "তাজা আঙ্গুর",
      slug: "fresh-grapes",
      description:
        "Hand-picked, crisp, chemical-free sweet grapes harvested fresh from partner vineyards.",
      image_url: "/images/green-grapes.png",
      sort_order: 1,
      is_active: true,
      created_at: fourDaysAgo,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      name: "Grape Saplings",
      name_bn: "আঙ্গুরগাছের চারা",
      slug: "grape-saplings",
      description:
        "Climate-adapted sweet grapevine saplings and grafted plants ideal for Bangladeshi rooftops and gardens.",
      image_url: "/images/grape-sapling.png",
      sort_order: 2,
      is_active: true,
      created_at: fourDaysAgo,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      name: "Grow Kits & Fertilizers",
      name_bn: "গ্রো কিট ও সার",
      slug: "grow-kits",
      description:
        "Complete rooftop grape growing kits, organic vermicompost, and fruit-sweetening bio-boosters.",
      image_url: "/images/grow-kit.png",
      sort_order: 3,
      is_active: true,
      created_at: fourDaysAgo,
    },
  ];

  const products: Product[] = [
    {
      id: "22222222-2222-4222-8222-222222222201",
      category_id: "11111111-1111-4111-8111-111111111101",
      name: "Premium Green Seedless Grapes",
      name_bn: "প্রিমিয়াম সবুজ বীজবিহীন আঙ্গুর",
      slug: "premium-green-seedless-grapes",
      description:
        "Crisp, honey-sweet green seedless grapes (Sonaka / Thompson variety), hand-sorted and chilled immediately after harvest. Zero formalin, washed and packed in breathable food-grade punnets.",
      description_bn:
        "খুবই মিষ্টি ও কচকচে বীজবিহীন সবুজ আঙ্গুর। কেমিক্যাল ও ফরমালিনমুক্ত, বাগান থেকে সরাসরি বাছাইকৃত।",
      price: 420,
      compare_at_price: 480,
      unit: "1 kg",
      stock_quantity: 45,
      image_url: "/images/green-grapes.png",
      gallery_urls: ["/images/green-grapes.png"],
      badge: "Best Seller",
      care_guide:
        "Keep refrigerated at 2–4°C unwashed; rinse gently with cool water right before serving. Best enjoyed within 5 days.",
      origin: "Rajshahi & Partner Farms",
      variety: "Sonaka / Thompson Seedless",
      highlights: [
        "১০০% ফরমালিন ও ক্ষতিকর কেমিক্যালমুক্ত তাজা আঙ্গুর",
        "বীজবিহীন, কচকচে ও প্রাকৃতিকভাবে মধুর মতো মিষ্টি (Brix 18–20°)",
        "বাগান থেকে সংগ্রহের পর প্রি-কুলিং করে ফুড-গ্রেড বক্সে প্যাকিং",
        "শিশুদের টিফিন, সালাদ ও দৈনন্দিন স্বাস্থ্যকর স্ন্যাকসের জন্য উপযুক্ত",
        "ঢাকার ভেতরে ২৪ ঘণ্টার মধ্যে এক্সপ্রেস হোম ডেলিভারি",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১ কেজি (নেট ওজন)",
        জাত: "Sonaka / Thompson Seedless",
        উৎস: "রাজশাহী ও পার্টনার ভিনিয়ার্ড",
        সংরক্ষণ: "ফ্রিজে ২–৪°C তাপমাত্রায় ৫–৭ দিন তাজা থাকে",
        প্যাকেজিং: "ভেন্টিলেটেড ফুড-গ্রেড পাউচ ও কুশনড কার্টন",
      },
      delivery_info:
        "ঢাকা মেট্রোতে ২৪ ঘণ্টার মধ্যে কোল্ড-প্যাক ডেলিভারি এবং ঢাকার বাইরে ২–৩ কর্মদিবসে কুরিয়ার ডেলিভারি।",
      guarantee_text:
        "ডেলিভারির সময় কোনো ফল নষ্ট বা থেঁতলে গেলে তাৎক্ষণিক ফ্রি রিপ্লেসমেন্ট অথবা ১০০% রিফান্ড গ্যারান্টি।",
      faqs: [
        {
          q: "এই আঙ্গুরে কি কোনো কেমিক্যাল বা ফরমালিন ব্যবহার করা হয়?",
          a: "না, AngurBari-এর প্রতিটি ব্যাচ বাগান থেকে সরাসরি বাছাইকৃত এবং ১০০% ফরমালিন ও প্রিজারভেটিভমুক্ত।",
        },
        {
          q: "আঙ্গুর কতদিন পর্যন্ত ফ্রিজে তাজা রাখা যাবে?",
          a: "না ধুয়ে ভেন্টিলেটেড বক্সে ফ্রিজে (২–৪°C) রাখলে ৫ থেকে ৭ দিন পর্যন্ত একদম কচকচে ও তাজা থাকবে।",
        },
        {
          q: "ডেলিভারির সময় চেক করে নিতে পারব?",
          a: "হ্যাঁ, রাইডারের সামনে বক্স খুলে মান যাচাই করে রিসিভ করতে পারবেন।",
        },
      ],
      is_featured: true,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222202",
      category_id: "11111111-1111-4111-8111-111111111101",
      name: "Jumbo Black Seedless Grapes",
      name_bn: "জাম্বো কালো বীজবিহীন আঙ্গুর",
      slug: "jumbo-black-seedless-grapes",
      description:
        "Plump, glossy deep-purple black grapes bursting with rich berry sweetness and antioxidants. Ideal for fresh snacking, kids tiffin, and festive platters.",
      description_bn:
        "রসালো ও গাঢ় বেগুনি রঙের জাম্বো কালো আঙ্গুর। অ্যান্টিঅক্সিডেন্ট সমৃদ্ধ ও প্রাকৃতিকভাবে অত্যন্ত মিষ্টি।",
      price: 490,
      compare_at_price: 550,
      unit: "1 kg",
      stock_quantity: 32,
      image_url: "/images/black-grapes.png",
      gallery_urls: ["/images/black-grapes.png"],
      badge: "Fresh Harvest",
      care_guide:
        "Store in the crisper drawer in the ventilated box provided. Wash only the portion you plan to eat.",
      origin: "Chapainawabganj Vineyard",
      variety: "Sharad / Jumbo Black Seedless",
      highlights: [
        "গাঢ় বেগুনি-কালো রঙের বড় ও রসালো বীজবিহীন দানা",
        "প্রাকৃতিক অ্যান্টিঅক্সিডেন্ট ও রেসভেরাট্রল সমৃদ্ধ",
        "গভীর বেরি ফ্লেভার ও সমৃদ্ধ প্রাকৃতিক মিষ্টতা",
        "কোনো কৃত্রিম রঙ বা পালিশ ছাড়াই সরাসরি বাগান থেকে সংগৃহীত",
        "প্রতিটি থোকা হাতে বাছাই করে শক-প্রুফ বক্সে প্যাক করা",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১ কেজি (নেট ওজন)",
        জাত: "Sharad / Jumbo Black Seedless",
        উৎস: "চাঁপাইনবাবগঞ্জ পার্টনার ভিনিয়ার্ড",
        সংরক্ষণ: "ফ্রিজের ক্রিস্পার ড্রয়ারে ৫–৬ দিন তাজা থাকে",
        প্যাকেজিং: "ভেন্টিলেটেড ফুড-গ্রেড পানেট বক্স",
      },
      delivery_info:
        "ঢাকার ভেতরে ২৪ ঘণ্টার মধ্যে এবং সারা বাংলাদেশে ২–৩ কর্মদিবসের মধ্যে নিরাপদ প্যাকেজিংয়ে ডেলিভারি।",
      guarantee_text:
        "ফ্রেশনেস ও মিষ্টতা গ্যারান্টি—মান নিয়ে সন্তুষ্ট না হলে ২৪ ঘণ্টার মধ্যে রিপ্লেসমেন্ট সুবিধা।",
      faqs: [
        {
          q: "কালো আঙ্গুরের দানায় কি বীজ থাকে?",
          a: "এটি প্রিমিয়াম বীজবিহীন (Seedless) জাত, তাই শিশু ও বয়স্ক সবার জন্য খাওয়া খুবই সহজ।",
        },
        {
          q: "দানার ওপর সাদা পাউডারের মতো স্তর দেখা যায় কেন?",
          a: "এটি আঙ্গুরের প্রাকৃতিক 'ব্লুম' (Natural Bloom), যা ফলকে তাজা ও আর্দ্রতা ধরে রাখতে সাহায্য করে—কোনো কেমিক্যাল নয়।",
        },
      ],
      is_featured: true,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222203",
      category_id: "11111111-1111-4111-8111-111111111101",
      name: "Ruby Red Flame Grapes",
      name_bn: "রুবি লাল ফ্লেম আঙ্গুর",
      slug: "ruby-red-flame-grapes",
      description:
        "Crunchy, vibrant ruby-red seedless grapes with a balanced sweet-tart finish. Carefully packed in cushioned trays to preserve every cluster.",
      description_bn:
        "টক-মিষ্টি ভারসাম্যপূর্ণ স্বাদের কচকচে লাল ফ্লেম আঙ্গুর। প্রতিটি থোকা যত্ন সহকারে প্যাক করা।",
      price: 540,
      compare_at_price: 600,
      unit: "1 kg",
      stock_quantity: 24,
      image_url: "/images/red-grapes.png",
      gallery_urls: ["/images/red-grapes.png"],
      badge: "Limited Stock",
      care_guide:
        "Store chilled and dry. Serve slightly chilled for maximum crunch and sweetness.",
      origin: "Dinajpur Partner Orchard",
      variety: "Crimson / Flame Red Seedless",
      highlights: [
        "উজ্জ্বল রুবি লাল রঙের কচকচে ও বীজবিহীন আঙ্গুর",
        "মিষ্টি ও হালকা টক স্বাদের চমৎকার ব্যালেন্স",
        "ভিটামিন সি ও প্রাকৃতিক পলিফেনল সমৃদ্ধ",
        "কুশনড ট্রেতে প্যাকিং যাতে প্রতিটি থোকা অক্ষত থাকে",
        "সীমিত মৌসুমি কালেকশন—তাজা হারভেস্ট থেকে সরাসরি",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১ কেজি (নেট ওজন)",
        জাত: "Crimson / Flame Red Seedless",
        উৎস: "দিনাজপুর পার্টনার অর্চার্ড",
        সংরক্ষণ: "ফ্রিজে শুষ্ক অবস্থায় ৫–৭ দিন সংরক্ষণযোগ্য",
        প্যাকেজিং: "কুশনড ভেন্টিলেটেড ট্রে ও প্রোটেক্টিভ বক্স",
      },
      delivery_info:
        "ঢাকা সিটিতে ২৪ ঘণ্টার মধ্যে এক্সপ্রেস ডেলিভারি এবং ঢাকার বাইরে ২–৩ কর্মদিবসে কুরিয়ার সার্ভিস।",
      guarantee_text:
        "প্রতিটি চালান কোয়ালিটি চেক করে পাঠানো হয়; ক্ষতিগ্রস্ত ফল পেলে তাৎক্ষণিক রিপ্লেসমেন্ট।",
      faqs: [
        {
          q: "রুবি লাল ফ্লেম আঙ্গুরের স্বাদ কেমন?",
          a: "এর স্বাদ খুবই কচকচে, রসালো এবং মিষ্টির সাথে হালকা রিফ্রেশিং টক ফিনিশ থাকে।",
        },
        {
          q: "কিভাবে খেলে সবচেয়ে ভালো স্বাদ পাওয়া যাবে?",
          a: "খাওয়ার আগে ৩০ মিনিট ফ্রিজে হালকা ঠান্ডা করে ঠান্ডা পানি দিয়ে ধুয়ে পরিবেশন করুন।",
        },
      ],
      is_featured: true,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222204",
      category_id: "11111111-1111-4111-8111-111111111101",
      name: "Vineyard Tasting Trio Box (1.5 kg)",
      name_bn: "ভিনিয়ার্ড টেস্টিং ট্রায়ো বক্স (১.৫ কেজি)",
      slug: "vineyard-tasting-trio-box",
      description:
        "Enjoy all three signature harvests in one gift-ready box: 500g Green Seedless, 500g Jumbo Black, and 500g Ruby Red Flame grapes. Perfect for family sharing or gifting.",
      description_bn:
        "এক বক্সেই তিনটি স্বাদ—৫০০ গ্রাম সবুজ, ৫০০ গ্রাম কালো ও ৫০০ গ্রাম লাল আঙ্গুর। পরিবার ও উপহারের জন্য সেরা।",
      price: 720,
      compare_at_price: 790,
      unit: "1.5 kg box",
      stock_quantity: 18,
      image_url: "/images/red-grapes.png",
      gallery_urls: [
        "/images/red-grapes.png",
        "/images/green-grapes.png",
        "/images/black-grapes.png",
      ],
      badge: "Gift Pack",
      care_guide:
        "Refrigerate immediately upon delivery. Contains 3 separately ventilated 500g punnets.",
      origin: "AngurBari Curated Harvest",
      variety: "Green + Black + Ruby Red Trio",
      highlights: [
        "এক গিফট বক্সেই ৩টি সিগনেচার জাত—সবুজ, কালো ও রুবি লাল আঙ্গুর",
        "প্রতিটি জাতের ৫০০ গ্রাম করে মোট ১.৫ কেজি বাছাইকৃত তাজা ফল",
        "প্রিমিয়াম গিফট-রেডি প্যাকেজিং—পরিবার, উৎসব বা কর্পোরেট গিফটের জন্য আদর্শ",
        "আলাদা ৩টি ভেন্টিলেটেড পানেট যাতে স্বাদ ও ফ্রেশনেস অক্ষুণ্ণ থাকে",
        "গিফট নোট যোগ করার সুবিধা (অর্ডার নোটে লিখে দিন)",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১.৫ কেজি (৩ × ৫০০ গ্রাম পানেট)",
        জাত: "Sonaka Green + Jumbo Black + Flame Red",
        উৎস: "AngurBari কিউরেটেড বাগান কালেকশন",
        সংরক্ষণ: "ডেলিভারির সাথে সাথে ফ্রিজে ২–৪°C তাপমাত্রায় রাখুন",
        প্যাকেজিং: "প্রিমিয়াম রিবনড গিফট বক্স ও ৩টি আলাদা ভেন্টিলেটেড ট্রে",
      },
      delivery_info:
        "ঢাকার ভেতরে ২৪ ঘণ্টার মধ্যে এবং দেশের যেকোনো জেলায় ২–৩ কর্মদিবসে নিরাপদ গিফট প্যাকেজিংয়ে ডেলিভারি।",
      guarantee_text:
        "১০০% ফ্রেশ গিফট ডেলিভারি গ্যারান্টি—যেকোনো ত্রুটি হলে বিনা খরচে রিপ্লেসমেন্ট।",
      faqs: [
        {
          q: "এই বক্সের সাথে কি ব্যক্তিগত শুভেচ্ছা বার্তা (Gift Note) দেওয়া যাবে?",
          a: "অবশ্যই! চেকআউটের সময় 'Order Notes' বক্সে আপনার মেসেজ লিখে দিলে আমরা প্রিন্টেড কার্ডে বক্সের সাথে দিয়ে দেব।",
        },
        {
          q: "বক্সের ভেতরে তিনটি আঙ্গুর কি একসাথে মেশানো থাকে?",
          a: "না, প্রতিটি জাত আলাদা ৫০০ গ্রামের ভেন্টিলেটেড ফুড-গ্রেড পানেটে সুন্দরভাবে সাজানো থাকে।",
        },
      ],
      is_featured: false,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222205",
      category_id: "11111111-1111-4111-8111-111111111102",
      name: "Baikunur Sweet Grape Sapling (Chara)",
      name_bn: "বাইকুনুর মিষ্টি আঙ্গুরের চারা",
      slug: "baikunur-sweet-grape-sapling",
      description:
        "Healthy 1.5–2 ft rooted Baikunur sweet grapevine sapling proven to fruit sweetly in Bangladesh climate. Delivered in moisture-locked coco grow bag with planting instructions.",
      description_bn:
        "বাংলাদেশের আবহাওয়ায় পরীক্ষিত ও মিষ্টি ফলনশীল বাইকুনুর জাতের সুস্থ আঙ্গুরগাছের চারা (১.৫–২ ফুট)।",
      price: 350,
      compare_at_price: 420,
      unit: "1 sapling",
      stock_quantity: 40,
      image_url: "/images/grape-sapling.png",
      gallery_urls: ["/images/grape-sapling.png"],
      badge: "Rooftop Ready",
      care_guide:
        "Plant in a 16–20 inch drum/pot with well-draining soil mix (50% garden soil, 30% vermicompost, 20% cocopeat/sand). Needs 6+ hours of direct sunlight and a sturdy trellis.",
      origin: "AngurBari Nursery, Bogura",
      variety: "Baikunur (বাইকুনুর মিষ্টি জাত)",
      highlights: [
        "বাংলাদেশের জলবায়ুতে শতভাগ পরীক্ষিত ও অত্যন্ত মিষ্টি ফলনশীল বাইকুনুর জাত",
        "সুস্থ ও শক্তিশালী শিকড়যুক্ত ১.৫–২ ফুট উচ্চতার গ্রো-ব্যাগ চারা",
        "ছাদবাগানের ১৬–২০ ইঞ্চি ড্রাম বা টবেই সহজে চাষযোগ্য",
        "সঠিক পরিচর্যায় প্রথম ১২–১৫ মাসের মধ্যেই ফলন শুরু হয়",
        "প্রতিটি চারার সাথে সম্পূর্ণ বাংলা রোপণ ও পরিচর্যা গাইড ফ্রি",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১টি সুস্থ চারা (উচ্চতা ১.৫–২ ফুট)",
        জাত: "Baikunur (বাইকুনুর মিষ্টি জাত)",
        উৎস: "AngurBari নার্সারি, বগুড়া",
        রোপণ: "১৬–২০ ইঞ্চি টব/ড্রাম, দিনে ৬+ ঘণ্টা রোদ ও মাচা প্রয়োজন",
        প্যাকেজিং: "ময়েশ্চার-লকড কোকো গ্রো ব্যাগ ও ভেন্টিলেটেড প্ল্যান্ট বক্স",
      },
      delivery_info:
        "সারা বাংলাদেশে নিরাপদ ভেন্টিলেটেড প্ল্যান্ট বক্সে হোম ডেলিভারি—ঢাকায় ২৪ ঘণ্টা, ঢাকার বাইরে ২–৩ কর্মদিবস।",
      guarantee_text:
        "জীবিত চারা ডেলিভারি গ্যারান্টি—কুরিয়ারে চারা ক্ষতিগ্রস্ত বা মারা গেলে ছবি পাঠালেই ফ্রি রিপ্লেসমেন্ট।",
      faqs: [
        {
          q: "ছাদের টবে বাইকুনুর আঙ্গুর কি সত্যিই মিষ্টি হয়?",
          a: "হ্যাঁ, বাইকুনুর বাংলাদেশের আবহাওয়ায় অন্যতম সফল মিষ্টি জাত। পর্যাপ্ত রোদ ও পটাশ-সমৃদ্ধ অর্গানিক সারে ফলন খুবই মিষ্টি হয়।",
        },
        {
          q: "কত বড় টব বা ড্রামে লাগাতে হবে?",
          a: "সর্বোত্তম ফলনের জন্য হাফ-ড্রাম অথবা ১৬–২০ ইঞ্চি জিও গ্রো ব্যাগ ব্যবহার করুন এবং মাটির পানি নিষ্কাশন ব্যবস্থা ভালো রাখুন।",
        },
        {
          q: "কুরিয়ারে ঢাকার বাইরে নিলে চারা নষ্ট হবে না তো?",
          a: "না, আমরা ময়েশ্চার-লকড কোকোপিট রুট র‍্যাপ এবং বাতাস চলাচলযোগ্য শক্ত বক্সে পাঠাই, ফলে ৩–৪ দিনও চারা সম্পূর্ণ সতেজ থাকে।",
        },
      ],
      is_featured: true,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222206",
      category_id: "11111111-1111-4111-8111-111111111102",
      name: "Premium Grafted Black Magic Grape Plant",
      name_bn: "প্রিমিয়াম কলমের ব্ল্যাক ম্যাজিক আঙ্গুর গাছ",
      slug: "grafted-black-magic-grape-plant",
      description:
        "Vigorous grafted Black Magic grapevine on disease-resistant rootstock. Bears large clusters of sweet dark grapes within 10–14 months under rooftop care.",
      description_bn:
        "রোগপ্রতিরোধী রুটস্টকে তৈরি কলমের ব্ল্যাক ম্যাজিক আঙ্গুর গাছ। সঠিক পরিচর্যায় ১০–১৪ মাসে ফলন আসে।",
      price: 650,
      compare_at_price: 750,
      unit: "1 grafted plant",
      stock_quantity: 22,
      image_url: "/images/grafted-sapling.png",
      gallery_urls: ["/images/grafted-sapling.png"],
      badge: "Grafted Pro",
      care_guide:
        "Keep the graft union 2 inches above soil level. Water deeply 2–3 times a week and prune side shoots after the main vine reaches trellis height.",
      origin: "AngurBari Nursery, Rajshahi",
      variety: "Black Magic Grafted (কলমের ব্ল্যাক ম্যাজিক)",
      highlights: [
        "রোগপ্রতিরোধী ও শক্তিশালী রুটস্টকে তৈরি প্রিমিয়াম কলমের (Grafted) চারা",
        "সাধারণ চারার চেয়ে দ্রুত বৃদ্ধি ও ১০–১৪ মাসে বড় থোকায় ফলন",
        "গাঢ় কালো, রসালো ও উচ্চ মিষ্টতাসম্পন্ন ব্ল্যাক ম্যাজিক জাত",
        "ছাদবাগান ও বাণিজ্যিক বাগান—উভয়ের জন্যই উপযোগী",
        "রোপণ পরবর্তী হোয়াটসঅ্যাপ এগ্রো-সাপোর্ট ও প্রুনিং পরামর্শ ফ্রি",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১টি কলমের চারা (উচ্চতা ১.৫–২.৫ ফুট)",
        জাত: "Black Magic Grafted (রুটস্টক কলম)",
        উৎস: "AngurBari নার্সারি, রাজশাহী",
        রোপণ: "গ্রাফট জয়েন্ট মাটির ২ ইঞ্চি ওপরে রেখে রোপণ করুন",
        প্যাকেজিং: "রিইনফোর্সড ভেন্টিলেটেড প্ল্যান্ট ক্রেট",
      },
      delivery_info:
        "ঢাকায় ২৪ ঘণ্টার মধ্যে এবং সারা বাংলাদেশে ২–৩ কর্মদিবসে বিশেষ প্ল্যান্ট ক্রেটে নিরাপদ ডেলিভারি।",
      guarantee_text:
        "১০০% জাতের বিশুদ্ধতা ও সুস্থ চারা ডেলিভারি গ্যারান্টি—ক্ষতিগ্রস্ত হলে ফ্রি রিপ্লেসমেন্ট।",
      faqs: [
        {
          q: "কলমের (Grafted) চারার বিশেষ সুবিধা কী?",
          a: "রোগপ্রতিরোধী রুটস্টকের কারণে গাছ দ্রুত বাড়ে, শিকড় পচা রোগ কম হয় এবং ১০–১৪ মাসের মধ্যেই দ্রুত ও বেশি ফলন পাওয়া যায়।",
        },
        {
          q: "রোপণের সময় কলমের জয়েন্ট কি মাটির নিচে থাকবে?",
          a: "না, কলমের জোড়া (Graft Union) সবসময় মাটির স্তরের অন্তত ২ ইঞ্চি ওপরে রাখতে হবে এবং এর নিচ থেকে বের হওয়া কুশি কেটে দিতে হবে।",
        },
      ],
      is_featured: true,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222207",
      category_id: "11111111-1111-4111-8111-111111111103",
      name: "Complete Rooftop Grape Grow Starter Kit",
      name_bn: "সম্পূর্ণ ছাদবাগান আঙ্গুর গ্রো স্টার্টার কিট",
      slug: "rooftop-grape-grow-starter-kit",
      description:
        "Everything a beginner needs to start a home vineyard: 5 kg washed cocopeat block, 3 kg organic vermicompost, heavy-duty pruning shears, soft vine ties, 16-inch geo grow bag, and Bangla care booklet.",
      description_bn:
        "ছাদবাগানে আঙ্গুর চাষের সম্পূর্ণ প্যাকেজ: কোকোপিট ব্লক, ভার্মিকম্পোস্ট, প্রুনিং কাঁচি, প্ল্যান্ট টাই, গ্রো ব্যাগ ও বাংলা গাইডবুক।",
      price: 1150,
      compare_at_price: 1350,
      unit: "1 complete kit",
      stock_quantity: 28,
      image_url: "/images/grow-kit.png",
      gallery_urls: ["/images/grow-kit.png"],
      badge: "Starter Bundle",
      care_guide:
        "Soak the cocopeat block in 15L water for 20 minutes, mix with vermicompost and garden soil, fill the grow bag, and plant your sapling.",
      origin: "AngurBari Agro Lab",
      variety: "6-in-1 Rooftop Vineyard Starter Pack",
      highlights: [
        "ছাদবাগানে আঙ্গুর চাষ শুরু করার ৬টি প্রয়োজনীয় উপকরণ এক বক্সেই",
        "৫ কেজি লবণমুক্ত ওয়াশড কোকোপিট ব্লক ও ৩ কেজি অর্গানিক ভার্মিকম্পোস্ট",
        "হেভি-ডিউটি প্রুনিং কাঁচি, সফট প্ল্যান্ট টাই ও ১৬ ইঞ্চি জিও গ্রো ব্যাগ",
        "নতুনদের জন্য ধাপে ধাপে ছবিসহ বাংলা আঙ্গুর চাষ গাইডবুক",
        "আলাদাভাবে কেনার তুলনায় ২০০ টাকা সাশ্রয়ী বান্ডেল প্যাক",
      ],
      specifications: {
        "ওজন/পরিমাণ": "১টি কমপ্লিট ৬-ইন-১ কিট (মোট ~৯ কেজি)",
        জাত: "সব জাতের আঙ্গুর চারার জন্য উপযোগী",
        উৎস: "AngurBari Agro Lab, ঢাকা",
        ব্যবহারবিধি: "কোকোপিট ১৫ লিটার পানিতে ২০ মিনিট ভিজিয়ে মিডিয়া তৈরি করুন",
        প্যাকেজিং: "হেভি-ডিউটি করুগেটেড স্টার্টার কিট বক্স",
      },
      delivery_info:
        "ঢাকায় ২৪ ঘণ্টার মধ্যে হোম ডেলিভারি এবং ঢাকার বাইরে ২–৩ কর্মদিবসে সারা বাংলাদেশে কুরিয়ার ডেলিভারি।",
      guarantee_text:
        "সব উপকরণ অক্ষত ও সঠিক ওজনে পাওয়ার ১০০% নিশ্চয়তা।",
      faqs: [
        {
          q: "এই স্টার্টার কিটের সাথে কি আঙ্গুরের চারা থাকে?",
          a: "না, এই কিটে চাষের সব মিডিয়া, গ্রো ব্যাগ, সার ও টুলস রয়েছে। আপনি আলাদাভাবে পছন্দের বাইকুনুর বা ব্ল্যাক ম্যাজিক চারা কার্টে যোগ করতে পারবেন।",
        },
        {
          q: "একটি কিট দিয়ে কয়টি আঙ্গুর গাছ লাগানো যাবে?",
          a: "একটি কিটে একটি ১৬ ইঞ্চি জিও গ্রো ব্যাগ ও পর্যাপ্ত মিডিয়া থাকে, যা ১টি আঙ্গুর গাছের সম্পূর্ণ রোপণ ও প্রাথমিক পরিচর্যার জন্য যথেষ্ট।",
        },
      ],
      is_featured: true,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
    {
      id: "22222222-2222-4222-8222-222222222208",
      category_id: "11111111-1111-4111-8111-111111111103",
      name: "Organic Grape Booster & Vermicompost",
      name_bn: "অর্গানিক আঙ্গুর বুস্টার ও ভার্মিকম্পোস্ট",
      slug: "organic-grape-booster-vermicompost",
      description:
        "Nutrient-rich organic vermicompost blended with bone meal, neem cake, and potash-rich banana peel extract to boost flowering and natural berry sweetness.",
      description_bn:
        "কেঁচো সার, হাড়ের গুঁড়া, নিম খৈল ও প্রাকৃতিক পটাশ সমৃদ্ধ অর্গানিক সার—যা আঙ্গুরের ফুল ও মিষ্টতা বাড়ায়।",
      price: 280,
      compare_at_price: 330,
      unit: "2 kg pouch",
      stock_quantity: 65,
      image_url: "/images/organic-fertilizer.png",
      gallery_urls: ["/images/organic-fertilizer.png"],
      badge: "100% Organic",
      care_guide:
        "Apply 200–250g around the base of each grapevine every 25–30 days, mix lightly into topsoil, and water thoroughly.",
      origin: "AngurBari Organic Unit",
      variety: "Potash-Rich Organic Grape Formula",
      highlights: [
        "১০০% কেমিক্যালমুক্ত অর্গানিক কেঁচো সার, হাড়ের গুঁড়া ও নিম খৈলের সুষম মিশ্রণ",
        "প্রাকৃতিক পটাশ সমৃদ্ধ কলার খোসার নির্যাস যা আঙ্গুরের মিষ্টতা বাড়ায়",
        "মাটির উপকারী অণুজীব সক্রিয় করে ও শিকড় পচা রোগ প্রতিরোধ করে",
        "ফুল আসা ও ফল ঝরে পড়া কমাতে কার্যকর ভূমিকা রাখে",
        "ছাদবাগানের আঙ্গুর ছাড়াও অন্যান্য ফল গাছের জন্য সম্পূর্ণ নিরাপদ",
      ],
      specifications: {
        "ওজন/পরিমাণ": "২ কেজি জিপার পাউচ",
        জাত: "অর্গানিক ভার্মিকম্পোস্ট + বোন মিল + নিম খৈল + বায়ো পটাশ",
        উৎস: "AngurBari অর্গানিক ইউনিট",
        ব্যবহারবিধি: "প্রতি গাছে ২৫–৩০ দিন পরপর ২০০–২৫০ গ্রাম মাটিতে মিশিয়ে দিন",
        প্যাকেজিং: "ময়েশ্চার-প্রুফ রিসিলএবল স্ট্যান্ড-আপ পাউচ",
      },
      delivery_info:
        "ঢাকায় ২৪ ঘণ্টার মধ্যে এবং সারা বাংলাদেশে ২–৩ কর্মদিবসে হোম ডেলিভারি।",
      guarantee_text:
        "১০০% খাঁটি অর্গানিক উপাদান—কোনো রাসায়নিক বা ফিলার নেই।",
      faqs: [
        {
          q: "কতদিন পরপর এই সার গাছে দিতে হবে?",
          a: "প্রতি ২৫–৩০ দিন পরপর গাছের গোড়ার চারপাশে ২০০–২৫০ গ্রাম সার হালকা মাটির সাথে মিশিয়ে পানি দিয়ে দিন।",
        },
        {
          q: "নতুন লাগানো চারায় কি এই সার দেওয়া যাবে?",
          a: "হ্যাঁ, রোপণের মাটি তৈরির সময় ২৫–৩০% মিশিয়ে দিতে পারবেন এবং রোপণের ৩০ দিন পর থেকে নিয়মিত টপ-ড্রেসিং করতে পারবেন।",
        },
      ],
      is_featured: false,
      is_active: true,
      created_at: fourDaysAgo,
      updated_at: now,
    },
  ];

  const orders: Order[] = [
    {
      id: "33333333-3333-4333-8333-333333333301",
      order_number: "AB-1001",
      customer_name: "Nusrat Jahan",
      customer_phone: "01712345678",
      customer_email: "nusrat@example.com",
      shipping_address: "Flat 4B, House 22, Road 9/A, Dhanmondi, Dhaka",
      district: "Dhaka",
      delivery_zone: "dhaka",
      payment_method: "bkash",
      payment_trx_id: "BKS892341KL",
      payment_status: "paid",
      status: "delivered",
      subtotal: 910,
      delivery_charge: 70,
      discount_amount: 0,
      total: 980,
      notes: "Please deliver before 5 PM.",
      admin_notes: "Delivered via Steadfast Rider.",
      created_at: twoDaysAgo,
      updated_at: oneDayAgo,
      items: [
        {
          id: "44444444-4444-4444-8444-444444444401",
          order_id: "33333333-3333-4333-8333-333333333301",
          product_id: "22222222-2222-4222-8222-222222222201",
          product_name: "Premium Green Seedless Grapes",
          product_name_bn: "প্রিমিয়াম সবুজ বীজবিহীন আঙ্গুর",
          product_image: "/images/green-grapes.png",
          unit: "1 kg",
          unit_price: 420,
          quantity: 1,
          line_total: 420,
        },
        {
          id: "44444444-4444-4444-8444-444444444402",
          order_id: "33333333-3333-4333-8333-333333333301",
          product_id: "22222222-2222-4222-8222-222222222202",
          product_name: "Jumbo Black Seedless Grapes",
          product_name_bn: "জাম্বো কালো বীজবিহীন আঙ্গুর",
          product_image: "/images/black-grapes.png",
          unit: "1 kg",
          unit_price: 490,
          quantity: 1,
          line_total: 490,
        },
      ],
    },
    {
      id: "33333333-3333-4333-8333-333333333302",
      order_number: "AB-1002",
      customer_name: "Tanvir Ahmed",
      customer_phone: "01819876543",
      customer_email: null,
      shipping_address: "House 7, Agrabad Access Road, Chattogram",
      district: "Chattogram",
      delivery_zone: "outside_dhaka",
      payment_method: "cod",
      payment_trx_id: null,
      payment_status: "unpaid",
      status: "shipped",
      subtotal: 1800,
      delivery_charge: 0,
      discount_amount: 0,
      total: 1800,
      notes: "Pack the sapling carefully for rooftop gardening.",
      admin_notes: "Dispatched in ventilated sapling crate.",
      created_at: oneDayAgo,
      updated_at: now,
      items: [
        {
          id: "44444444-4444-4444-8444-444444444403",
          order_id: "33333333-3333-4333-8333-333333333302",
          product_id: "22222222-2222-4222-8222-222222222206",
          product_name: "Premium Grafted Black Magic Grape Plant",
          product_name_bn: "প্রিমিয়াম কলমের ব্ল্যাক ম্যাজিক আঙ্গুর গাছ",
          product_image: "/images/grafted-sapling.png",
          unit: "1 grafted plant",
          unit_price: 650,
          quantity: 1,
          line_total: 650,
        },
        {
          id: "44444444-4444-4444-8444-444444444404",
          order_id: "33333333-3333-4333-8333-333333333302",
          product_id: "22222222-2222-4222-8222-222222222207",
          product_name: "Complete Rooftop Grape Grow Starter Kit",
          product_name_bn: "সম্পূর্ণ ছাদবাগান আঙ্গুর গ্রো স্টার্টার কিট",
          product_image: "/images/grow-kit.png",
          unit: "1 complete kit",
          unit_price: 1150,
          quantity: 1,
          line_total: 1150,
        },
      ],
    },
    {
      id: "33333333-3333-4333-8333-333333333303",
      order_number: "AB-1003",
      customer_name: "Farhana Rahman",
      customer_phone: "01911223344",
      customer_email: "farhana@example.com",
      shipping_address: "Sector 7, Road 12, House 19, Uttara, Dhaka",
      district: "Dhaka",
      delivery_zone: "dhaka",
      payment_method: "nagad",
      payment_trx_id: "NGD774129XZ",
      payment_status: "pending_verification",
      status: "pending",
      subtotal: 1080,
      delivery_charge: 70,
      discount_amount: 0,
      total: 1150,
      notes: "Call on arrival at main gate.",
      admin_notes: null,
      created_at: now,
      updated_at: now,
      items: [
        {
          id: "44444444-4444-4444-8444-444444444405",
          order_id: "33333333-3333-4333-8333-333333333303",
          product_id: "22222222-2222-4222-8222-222222222203",
          product_name: "Ruby Red Flame Grapes",
          product_name_bn: "রুবি লাল ফ্লেম আঙ্গুর",
          product_image: "/images/red-grapes.png",
          unit: "1 kg",
          unit_price: 540,
          quantity: 2,
          line_total: 1080,
        },
      ],
    },
  ];

  const store_settings: StoreSettings = {
    id: "default",
    store_name: "AngurBari",
    store_name_bn: "আঙ্গুরবাড়ি",
    tagline:
      "Fresh Bangladeshi Grapes, Grafted Saplings & Home Vineyard Kits",
    tagline_bn:
      "দেশি বাগানের তাজা আঙ্গুর, কলমের চারা ও ছাদবাগান গ্রো কিট",
    logo_url: null,
    hero_title: "Sweet Bangladeshi Grapes & Rooftop Saplings",
    hero_title_bn: "দেশি বাগানের মিষ্টি আঙ্গুর ও ছাদবাগানের কলমের চারা",
    hero_subtitle:
      "Hand-harvested chemical-free grapes, climate-adapted grafted grapevines, and complete organic grow kits delivered fresh across Bangladesh.",
    hero_subtitle_bn:
      "বাগান থেকে সরাসরি সংগ্রহকৃত ফরমালিনমুক্ত মিষ্টি আঙ্গুর, পরীক্ষিত কলমের চারা এবং সম্পূর্ণ ছাদবাগান গ্রো কিট—সারা বাংলাদেশে হোম ডেলিভারি।",
    hero_image_url: "/images/hero-vineyard.png",
    phone: "01711-000000",
    whatsapp: "8801711000000",
    email: "hello@angurbari.com",
    address: "House 14, Road 6, Dhanmondi, Dhaka 1205, Bangladesh",
    facebook_url: "https://facebook.com/angurbari",
    instagram_url: "https://instagram.com/angurbari",
    youtube_url: "https://youtube.com/@angurbari",
    google_maps_url: "https://maps.google.com/?q=Dhanmondi+Dhaka+Bangladesh",
    dhaka_delivery_charge: 70,
    outside_dhaka_delivery_charge: 130,
    free_delivery_threshold: 1500,
    delivery_time_dhaka: "২৪ ঘণ্টার মধ্যে",
    delivery_time_outside: "২–৩ কর্মদিবসের মধ্যে",
    cod_enabled: true,
    bkash_number: "01711-000000",
    nagad_number: "01711-000000",
    payment_instructions:
      "বিকাশ বা নগদে Send Money করে Transaction ID (TrxID) চেকআউট ফর্মে দিন। ক্যাশ অন ডেলিভারি (COD) সারা বাংলাদেশে উপলব্ধ।",
    announcement_bar:
      "৳১,৫০০+ অর্ডারে ফ্রি ডেলিভারি! ঢাকার ভেতরে ২৪ ঘণ্টায় তাজা আঙ্গুর হোম ডেলিভারি।",
    is_announcement_active: true,
    seo_title:
      "AngurBari | Fresh Bangladeshi Grapes, Grafted Saplings & Rooftop Grow Kits",
    seo_description:
      "Order chemical-free sweet green, black & red grapes, climate-adapted Baikunur & Black Magic grape saplings, and organic rooftop grow kits anywhere in Bangladesh.",
    seo_keywords:
      "AngurBari, আঙ্গুরবাড়ি, fresh grapes Bangladesh, grape sapling Dhaka, আঙ্গুরের চারা, ছাদবাগান আঙ্গুর, Baikunur grape plant, organic grow kit",
    og_image_url: "/images/green-grapes.png",
    google_site_verification: "",
    updated_at: now,
  };

  return { categories, products, orders, store_settings };
}

let memoryCache: DemoDatabase | null = null;

function hydrateDemoDb(parsed: DemoDatabase): DemoDatabase {
  const seed = createInitialSeedData();
  const seedProductsById = new Map(seed.products.map((p) => [p.id, p]));
  const seedProductsBySlug = new Map(seed.products.map((p) => [p.slug, p]));

  const hydratedProducts: Product[] = parsed.products.map((p) => {
    const fallback = seedProductsById.get(p.id) ?? seedProductsBySlug.get(p.slug);
    return {
      ...p,
      variety: p.variety ?? fallback?.variety ?? "",
      highlights: Array.isArray(p.highlights)
        ? p.highlights
        : (fallback?.highlights ?? []),
      specifications:
        p.specifications && typeof p.specifications === "object"
          ? p.specifications
          : (fallback?.specifications ?? {}),
      delivery_info: p.delivery_info ?? fallback?.delivery_info ?? "",
      guarantee_text: p.guarantee_text ?? fallback?.guarantee_text ?? "",
      faqs: Array.isArray(p.faqs) ? p.faqs : (fallback?.faqs ?? []),
    };
  });

  const hydratedSettings: StoreSettings = {
    ...seed.store_settings,
    ...parsed.store_settings,
    id: "default",
  };

  return {
    categories: parsed.categories,
    products: hydratedProducts,
    orders: parsed.orders,
    store_settings: hydratedSettings,
  };
}

function readDemoDb(): DemoDatabase {
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const raw = fs.readFileSync(DATA_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as DemoDatabase;
      if (
        parsed &&
        Array.isArray(parsed.categories) &&
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.orders) &&
        parsed.store_settings
      ) {
        const hydrated = hydrateDemoDb(parsed);
        memoryCache = hydrated;
        return hydrated;
      }
    }
  } catch {
    // Fall back to memory cache or fresh seed
  }

  if (!memoryCache) {
    memoryCache = createInitialSeedData();
    writeDemoDb(memoryCache);
  }
  return memoryCache;
}

function writeDemoDb(db: DemoDatabase): void {
  memoryCache = db;
  try {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Ignore write failure in read-only environments; memoryCache still works
  }
}

function attachCategory(product: Product, categories: Category[]): Product {
  const category =
    categories.find((c) => c.id === product.category_id) ?? null;
  return { ...product, category };
}

export const demoStore = {
  getCategories(includeInactive = false): Category[] {
    const db = readDemoDb();
    return db.categories
      .filter((c) => includeInactive || c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  },

  getCategoryBySlug(slug: string): Category | null {
    const db = readDemoDb();
    return db.categories.find((c) => c.slug === slug) ?? null;
  },

  getProducts(filters?: {
    categorySlug?: string;
    categoryId?: string;
    featured?: boolean;
    search?: string;
    includeInactive?: boolean;
    sort?: "featured" | "price_asc" | "price_desc" | "newest";
  }): Product[] {
    const db = readDemoDb();
    let list = db.products.map((p) => attachCategory(p, db.categories));

    if (!filters?.includeInactive) {
      list = list.filter((p) => p.is_active);
    }

    if (filters?.categorySlug) {
      list = list.filter((p) => p.category?.slug === filters.categorySlug);
    }

    if (filters?.categoryId) {
      list = list.filter((p) => p.category_id === filters.categoryId);
    }

    if (filters?.featured) {
      list = list.filter((p) => p.is_featured);
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.name_bn.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.category?.name.toLowerCase().includes(q) ?? false)
      );
    }

    switch (filters?.sort) {
      case "price_asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        list.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case "featured":
      default:
        list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
        break;
    }

    return list;
  },

  getProductBySlug(slug: string): Product | null {
    const db = readDemoDb();
    const product = db.products.find((p) => p.slug === slug);
    return product ? attachCategory(product, db.categories) : null;
  },

  getProductById(id: string): Product | null {
    const db = readDemoDb();
    const product = db.products.find((p) => p.id === id);
    return product ? attachCategory(product, db.categories) : null;
  },

  createProduct(input: CreateProductInput): Product {
    const db = readDemoDb();
    const now = new Date().toISOString();
    const baseSlug = input.slug ? slugify(input.slug) : slugify(input.name);
    let uniqueSlug = baseSlug || `product-${Date.now()}`;
    let counter = 1;
    while (db.products.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    const newProduct: Product = {
      id: crypto.randomUUID(),
      category_id: input.category_id,
      name: input.name.trim(),
      name_bn: input.name_bn.trim(),
      slug: uniqueSlug,
      description: input.description ?? "",
      description_bn: input.description_bn ?? null,
      price: Math.max(0, Math.round(input.price)),
      compare_at_price:
        input.compare_at_price != null
          ? Math.max(0, Math.round(input.compare_at_price))
          : null,
      unit: input.unit || "1 kg",
      stock_quantity: Math.max(0, Math.floor(input.stock_quantity)),
      image_url: input.image_url || "/images/green-grapes.png",
      gallery_urls:
        input.gallery_urls && input.gallery_urls.length > 0
          ? input.gallery_urls
          : [input.image_url || "/images/green-grapes.png"],
      badge: input.badge ?? null,
      care_guide: input.care_guide ?? null,
      origin: input.origin ?? null,
      variety: input.variety?.trim() ?? "",
      highlights: Array.isArray(input.highlights)
        ? input.highlights.filter(Boolean)
        : [],
      specifications:
        input.specifications && typeof input.specifications === "object"
          ? input.specifications
          : {},
      delivery_info: input.delivery_info?.trim() ?? "",
      guarantee_text: input.guarantee_text?.trim() ?? "",
      faqs: Array.isArray(input.faqs) ? input.faqs : [],
      is_featured: Boolean(input.is_featured),
      is_active: input.is_active !== false,
      created_at: now,
      updated_at: now,
    };

    db.products.unshift(newProduct);
    writeDemoDb(db);
    return attachCategory(newProduct, db.categories);
  },

  updateProduct(id: string, input: UpdateProductInput): Product | null {
    const db = readDemoDb();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const existing = db.products[index];
    const updated: Product = {
      ...existing,
      ...input,
      id: existing.id,
      slug: input.slug ? slugify(input.slug) : existing.slug,
      price:
        input.price !== undefined
          ? Math.max(0, Math.round(input.price))
          : existing.price,
      compare_at_price:
        input.compare_at_price !== undefined
          ? input.compare_at_price != null
            ? Math.max(0, Math.round(input.compare_at_price))
            : null
          : existing.compare_at_price,
      stock_quantity:
        input.stock_quantity !== undefined
          ? Math.max(0, Math.floor(input.stock_quantity))
          : existing.stock_quantity,
      variety:
        input.variety !== undefined ? input.variety.trim() : existing.variety,
      highlights:
        input.highlights !== undefined
          ? Array.isArray(input.highlights)
            ? input.highlights.filter(Boolean)
            : existing.highlights
          : existing.highlights,
      specifications:
        input.specifications !== undefined
          ? input.specifications && typeof input.specifications === "object"
            ? input.specifications
            : existing.specifications
          : existing.specifications,
      delivery_info:
        input.delivery_info !== undefined
          ? input.delivery_info.trim()
          : existing.delivery_info,
      guarantee_text:
        input.guarantee_text !== undefined
          ? input.guarantee_text.trim()
          : existing.guarantee_text,
      faqs:
        input.faqs !== undefined
          ? Array.isArray(input.faqs)
            ? input.faqs
            : existing.faqs
          : existing.faqs,
      updated_at: new Date().toISOString(),
    };

    db.products[index] = updated;
    writeDemoDb(db);
    return attachCategory(updated, db.categories);
  },

  deleteProduct(id: string): boolean {
    const db = readDemoDb();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) return false;
    writeDemoDb(db);
    return true;
  },

  getOrders(filters?: { status?: OrderStatus; search?: string }): Order[] {
    const db = readDemoDb();
    let list = [...db.orders];

    if (filters?.status) {
      list = list.filter((o) => o.status === filters.status);
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.customer_phone.toLowerCase().includes(q)
      );
    }

    list.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return list;
  },

  getOrderById(id: string): Order | null {
    const db = readDemoDb();
    return db.orders.find((o) => o.id === id) ?? null;
  },

  getOrderByNumber(orderNumber: string): Order | null {
    const db = readDemoDb();
    const normalized = orderNumber.trim().toUpperCase();
    return (
      db.orders.find((o) => o.order_number.toUpperCase() === normalized) ?? null
    );
  },

  createOrder(input: CreateOrderInput): Order {
    const db = readDemoDb();
    const now = new Date().toISOString();
    const orderId = crypto.randomUUID();

    let orderNumber = generateOrderNumber();
    while (db.orders.some((o) => o.order_number === orderNumber)) {
      orderNumber = generateOrderNumber();
    }

    const orderItems: OrderItem[] = [];
    let subtotal = 0;

    for (const itemInput of input.items) {
      const product = db.products.find((p) => p.id === itemInput.product_id);
      if (!product) {
        throw new Error(`Product not found: ${itemInput.product_id}`);
      }
      const qty = Math.max(1, Math.floor(itemInput.quantity));
      const lineTotal = product.price * qty;
      subtotal += lineTotal;

      orderItems.push({
        id: crypto.randomUUID(),
        order_id: orderId,
        product_id: product.id,
        product_name: product.name,
        product_name_bn: product.name_bn,
        product_image: product.image_url,
        unit: product.unit,
        unit_price: product.price,
        quantity: qty,
        line_total: lineTotal,
      });

      // Decrement stock cleanly
      product.stock_quantity = Math.max(0, product.stock_quantity - qty);
      product.updated_at = now;
    }

    const settings = db.store_settings;
    const baseDelivery =
      input.delivery_zone === "dhaka"
        ? settings.dhaka_delivery_charge
        : settings.outside_dhaka_delivery_charge;
    const deliveryCharge =
      settings.free_delivery_threshold > 0 &&
      subtotal >= settings.free_delivery_threshold
        ? 0
        : baseDelivery;

    const paymentStatus =
      input.payment_method === "cod"
        ? "unpaid"
        : input.payment_trx_id?.trim()
          ? "pending_verification"
          : "unpaid";

    const order: Order = {
      id: orderId,
      order_number: orderNumber,
      customer_name: input.customer_name.trim(),
      customer_phone: input.customer_phone.trim(),
      customer_email: input.customer_email?.trim() || null,
      shipping_address: input.shipping_address.trim(),
      district: input.district.trim() || "Dhaka",
      delivery_zone: input.delivery_zone,
      payment_method: input.payment_method,
      payment_trx_id: input.payment_trx_id?.trim() || null,
      payment_status: paymentStatus,
      status: "pending",
      subtotal,
      delivery_charge: deliveryCharge,
      discount_amount: 0,
      total: subtotal + deliveryCharge,
      notes: input.notes?.trim() || null,
      admin_notes: null,
      created_at: now,
      updated_at: now,
      items: orderItems,
    };

    db.orders.unshift(order);
    writeDemoDb(db);
    return order;
  },

  updateOrder(id: string, input: UpdateOrderInput): Order | null {
    const db = readDemoDb();
    const index = db.orders.findIndex((o) => o.id === id);
    if (index === -1) return null;

    const existing = db.orders[index];
    const updated: Order = {
      ...existing,
      status: input.status ?? existing.status,
      payment_status: input.payment_status ?? existing.payment_status,
      admin_notes:
        input.admin_notes !== undefined
          ? input.admin_notes
          : existing.admin_notes,
      updated_at: new Date().toISOString(),
    };

    db.orders[index] = updated;
    writeDemoDb(db);
    return updated;
  },

  getStoreSettings(): StoreSettings {
    const db = readDemoDb();
    return db.store_settings;
  },

  updateStoreSettings(input: UpdateStoreSettingsInput): StoreSettings {
    const db = readDemoDb();
    db.store_settings = {
      ...db.store_settings,
      ...input,
      id: "default",
      updated_at: new Date().toISOString(),
    };
    writeDemoDb(db);
    return db.store_settings;
  },

  getDashboardStats(): DashboardStats {
    const db = readDemoDb();
    const validOrders = db.orders.filter((o) => o.status !== "cancelled");
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = db.orders.filter(
      (o) => o.status === "pending" || o.status === "confirmed"
    ).length;
    const lowStockProducts = db.products.filter(
      (p) => p.is_active && p.stock_quantity <= 10
    ).length;
    const recentOrders = [...db.orders]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 5);

    return {
      totalOrders: db.orders.length,
      pendingOrders,
      totalRevenue,
      totalProducts: db.products.length,
      lowStockProducts,
      recentOrders,
    };
  },
};
