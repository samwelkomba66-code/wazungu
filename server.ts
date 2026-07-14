import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "db.json");

app.use(express.json());

// Initialize Gemini
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("GEMINI_API_KEY is not set. Gemini chat simulation will use fallback mock replies.");
  }
} catch (err) {
  console.error("Failed to initialize Gemini Client:", err);
}

// Default initial data
const DEFAULT_STUDENTS = [
  {
    id: "john",
    jina: "John Smith",
    nchi: "USA",
    dau: 45000,
    kiwango: "Anayeanza",
    picha: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    online: true,
    wasifu: "Mimi ni mhandisi wa programu kutoka New York. Napenda kusafiri na nina mpango wa kuja Tanzania kufanya safari ya utalii huko Serengeti na kupanda Mlima Kilimanjaro mwakani.",
    malengo: "Kujifunza salamu za msingi, jinsi ya kujitambulisha, kuuliza bei, na kuagiza chakula migahawani kwa Kiswahili."
  },
  {
    id: "elena",
    jina: "Elena Rossi",
    nchi: "Italy",
    dau: 50000,
    kiwango: "Kati",
    picha: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    online: true,
    wasifu: "Mimi ni mbunifu wa mitindo kutoka Milan. Ninapenda sana utamaduni wa Afrika Mashariki, hasa muziki wa Bongo Flava na vyakula vya Waswahili. Tayari ninajua maneno kadhaa lakini nataka kuboresha mazungumzo.",
    malengo: "Kuzungumza kwa ufasaha zaidi, kuelewa ngeli za Kiswahili vizuri, na kuweza kupiga hadithi ndefu bila kusita."
  },
  {
    id: "hans",
    jina: "Hans Müller",
    nchi: "Germany",
    dau: 35000,
    kiwango: "Anayeanza",
    picha: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    online: true,
    wasifu: "Mimi ni daktari mstaafu kutoka Munich. Nitakuja Arusha kwa ajili ya kufanya kazi ya kujitolea kwenye hospitali ya jamii kwa miezi mitatu.",
    malengo: "Kujifunza Kiswahili cha kitabibu (sehemu za mwili, magonjwa, maelekezo ya matibabu) ili niweze kuwasiliana na wagonjwa wa Kitanzania."
  },
  {
    id: "sarah",
    jina: "Sarah Wilson",
    nchi: "UK",
    dau: 40000,
    kiwango: "Kati",
    picha: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200",
    online: true,
    wasifu: "Mimi ni mwanahistoria na mtafiti. Ninafanya utafiti kuhusu historia ya biashara ya pwani ya Afrika Mashariki na mji mkongwe wa Zanzibar.",
    malengo: "Kusoma maandishi ya kale ya Kiswahili, kuboresha sarufi, na kuongeza msamiati wa kihistoria na kiutamaduni."
  },
  {
    id: "pierre",
    jina: "Pierre Dubois",
    nchi: "France",
    dau: 30000,
    kiwango: "Anayeanza",
    picha: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
    online: false,
    wasifu: "Mimi ni mpishi kutoka Paris. Ninapenda kujifunza lugha mpya na nina shauku kubwa ya kujua viungo na mapishi ya kitamaduni ya Zanzibar (Spice Island).",
    malengo: "Kujifunza msamiati wa vyakula, viungo, salamu, na mazungumzo rahisi ya sokoni."
  },
  {
    id: "yuki",
    jina: "Yuki Tanaka",
    nchi: "Japan",
    dau: 48000,
    kiwango: "Mtaalamu",
    picha: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    online: true,
    wasifu: "Nimeishi Dar es Salaam kwa mwaka mmoja sasa nikifanya kazi katika kampuni ya biashara. Kiswahili changu ni kizuri lakini nataka kuonekana kama mzawa.",
    malengo: "Kujifunza methali, misemo ya mtaani (slang ya kijiweni), vitendawili, na Kiswahili cha kibiashara cha hali ya juu."
  },
  {
    id: "ingrid",
    jina: "Ingrid Bakker",
    nchi: "Netherlands",
    dau: 38000,
    kiwango: "Kati",
    picha: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    online: false,
    wasifu: "Mimi ni mwanabiolojia wa baharini ninayefanya utafiti wa kuzuia uharibifu wa miamba ya matumbawe huko Mafia Island, Tanzania.",
    malengo: "Kuwasiliana kwa urahisi na wavuvi wa kienyeji, kuelewa majina ya samaki na viumbe vya baharini kwa Kiswahili."
  },
  {
    id: "david",
    jina: "David Brown",
    nchi: "Canada",
    dau: 42000,
    kiwango: "Anayeanza",
    picha: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200",
    online: true,
    wasifu: "Mimi ni mjasiriamali wa kidijitali (digital nomad). Nimefika Stone Town hivi karibuni na nitakaa hapa kwa miezi sita kufanya kazi mtandaoni.",
    malengo: "Kujifunza 'Kiswahili cha mtaani' kwa ajili ya kufanya manunuzi sokoni (Darajani), kukodi bodaboda au daladala, na kujadiliana bei za bidhaa bila kulipishwa bei ya watalii."
  }
];

const DEFAULT_TEACHERS = [
  {
    id: "neema",
    jina: "Mwalimu Neema",
    uzoefu: "Miaka 5 ya Uzoefu",
    sifa: "Kiswahili kwa Wageni & Watoto",
    rating: 4.9,
    bei: 25000,
    picha: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "juma",
    jina: "Mwalimu Juma",
    uzoefu: "Uzoefu wa Miaka 8",
    sifa: "Mtaalamu wa Sarufi na Fasihi",
    rating: 4.8,
    bei: 20000,
    picha: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "grace",
    jina: "Mwalimu Grace",
    uzoefu: "Miaka 3 ya Uzoefu",
    sifa: "Kiswahili cha Biashara & Kazi",
    rating: 5.0,
    bei: 35000,
    picha: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=150"
  }
];

const DEFAULT_LESSONS = [
  {
    id: "lesson1",
    studentId: "john",
    studentName: "John Smith",
    teacherId: "neema",
    teacherName: "Mwalimu Neema",
    tarehe: "2026-07-15",
    muda: "10:00",
    dau: 45000,
    maelezo: "Somo la kwanza la utangulizi na salamu za msingi.",
    status: "Imethibitishwa"
  },
  {
    id: "lesson2",
    studentId: "elena",
    studentName: "Elena Rossi",
    teacherId: "grace",
    teacherName: "Mwalimu Grace",
    tarehe: "2026-07-16",
    muda: "14:00",
    dau: 50000,
    maelezo: "Mazungumzo kuhusu vyakula vya Kiswahili na utamaduni.",
    status: "Inasubiri"
  }
];

const DEFAULT_MESSAGES = [
  {
    id: "msg1",
    studentId: "john",
    sender: "mwanafunzi",
    content: "Habari mwalimu! Mimi naitwa John. Mimi nataka kujifunza Kiswahili.",
    timestamp: "2026-07-14T10:00:00Z"
  },
  {
    id: "msg2",
    studentId: "john",
    sender: "mwalimu",
    content: "Habari John! Karibu sana. Nimefurahi kukufahamu. Niko tayari kukufundisha Kiswahili kizuri sana!",
    timestamp: "2026-07-14T10:05:00Z"
  }
];

// Load Database
function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initialDb = {
      students: DEFAULT_STUDENTS,
      teachers: DEFAULT_TEACHERS,
      lessons: DEFAULT_LESSONS,
      messages: DEFAULT_MESSAGES
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), "utf-8");
    return initialDb;
  }
  try {
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file, resetting:", err);
    return {
      students: DEFAULT_STUDENTS,
      teachers: DEFAULT_TEACHERS,
      lessons: DEFAULT_LESSONS,
      messages: DEFAULT_MESSAGES
    };
  }
}

// Save Database
function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database file:", err);
  }
}

// API Routes
app.get("/api/students", (req, res) => {
  const db = loadDb();
  res.json(db.students);
});

app.get("/api/teachers", (req, res) => {
  const db = loadDb();
  res.json(db.teachers);
});

// Update or Add custom teacher profile
app.post("/api/teachers", (req, res) => {
  const db = loadDb();
  const newTeacher = req.body;
  if (!newTeacher.id) {
    newTeacher.id = "custom_" + Date.now();
  }
  const existingIndex = db.teachers.findIndex((t: any) => t.id === newTeacher.id);
  if (existingIndex > -1) {
    db.teachers[existingIndex] = { ...db.teachers[existingIndex], ...newTeacher };
  } else {
    db.teachers.push(newTeacher);
  }
  saveDb(db);
  res.json({ success: true, teacher: newTeacher });
});

app.get("/api/lessons", (req, res) => {
  const db = loadDb();
  res.json(db.lessons);
});

// Add lesson
app.post("/api/lessons", (req, res) => {
  const db = loadDb();
  const lesson = req.body;
  lesson.id = lesson.id || "lesson_" + Date.now();
  lesson.status = lesson.status || "Inasubiri";
  db.lessons.push(lesson);
  saveDb(db);
  res.json({ success: true, lesson });
});

// Update lesson status (confirm/cancel)
app.patch("/api/lessons/:id", (req, res) => {
  const db = loadDb();
  const { id } = req.params;
  const { status } = req.body;
  const lesson = db.lessons.find((l: any) => l.id === id);
  if (lesson) {
    lesson.status = status;
    saveDb(db);
    res.json({ success: true, lesson });
  } else {
    res.status(404).json({ error: "Lesson not found" });
  }
});

// Delete lesson
app.delete("/api/lessons/:id", (req, res) => {
  const db = loadDb();
  const { id } = req.params;
  db.lessons = db.lessons.filter((l: any) => l.id !== id);
  saveDb(db);
  res.json({ success: true });
});

// Get chat messages for a student
app.get("/api/messages/:studentId", (req, res) => {
  const { studentId } = req.params;
  const db = loadDb();
  const messages = db.messages.filter((m: any) => m.studentId === studentId);
  res.json(messages);
});

// Send message to student and generate Gemini response
app.post("/api/messages", async (req, res) => {
  const { studentId, content, sender } = req.body;
  if (!studentId || !content) {
    return res.status(400).json({ error: "studentId and content are required" });
  }

  const db = loadDb();
  const student = db.students.find((s: any) => s.id === studentId);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  // Save the teacher's message
  const userMsg = {
    id: "msg_" + Date.now() + "_user",
    studentId,
    sender: "mwalimu",
    content,
    timestamp: new Date().toISOString()
  };
  db.messages.push(userMsg);

  // Load chat history of this student for context (max last 15 messages)
  const studentHistory = db.messages
    .filter((m: any) => m.studentId === studentId)
    .slice(-15);

  const formattedHistory = studentHistory.map((m: any) => {
    return `${m.sender === "mwalimu" ? "Mwalimu (Teacher)" : student.jina}: ${m.content}`;
  }).join("\n");

  let botReply = "";

  if (ai) {
    try {
      const systemInstruction = `You are playing the role of ${student.jina}, a foreigner (Mzungu) from ${student.nchi} who is learning Swahili (Kiswahili).
Your details:
- Level of Swahili: ${student.kiwango}
- Hourly Rate Budget: TZS ${student.dau.toLocaleString()} per hour. You are looking to learn from Tanzanian Swahili teachers.
- Profile: ${student.wasifu}
- Learning Goals: ${student.malengo}

Personality:
- Be extremely friendly, polite, and enthusiastic about learning Kiswahili!
- Talk in a mix of English and Kiswahili depending on your level.
- Since your level is "${student.kiwango}":
  * If "Anayeanza" (Beginner): You make many grammatical mistakes, use simple words, often translate literally from English, and use English when you don't know the word. For example: "Mimi taka kujifunza" instead of "Nataka kujifunza". Use words like "Habari!", "Mambo", "Asante sana", "Rafiki", "Tanzania nzuri".
  * If "Kati" (Intermediate): You speak quite well, understand noun classes (ngeli) partially but sometimes fail, can ask questions, negotiate prices, and tell simple stories.
  * If "Mtaalamu" (Advanced): You speak very well, understand normal Swahili easily, but want to learn slang, proverbs (methali), and deep business vocabulary.
- Keep your replies relatively concise (1 to 3 sentences) to maintain a dynamic conversation.
- Answer in character! Discuss lesson scheduling, bargaining on prices (your budget is around ${student.dau} TZS/hour but you can agree), ask questions about Tanzania or Kiswahili grammar, or tell them what you want to learn next.
- If the teacher suggests a lesson or is helpful, agree happily to book a lesson!

Chat History:
${formattedHistory}

Respond as ${student.jina}:`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: "Tafadhali jibu ujumbe wa mwisho wa mwalimu ukiwa kwenye uhusika wako.",
        config: {
          systemInstruction,
          temperature: 0.8,
        },
      });

      botReply = response.text || `Hello! Thank you, I am happy to learn Swahili with you!`;
    } catch (err) {
      console.error("Gemini API error:", err);
      botReply = getMockReply(student, content);
    }
  } else {
    // Fallback if no Gemini key
    botReply = getMockReply(student, content);
  }

  // Save the student's reply
  const botMsg = {
    id: "msg_" + Date.now() + "_bot",
    studentId,
    sender: "mwanafunzi",
    content: botReply,
    timestamp: new Date().toISOString()
  };
  db.messages.push(botMsg);
  saveDb(db);

  res.json({
    success: true,
    userMessage: userMsg,
    botMessage: botMsg
  });
});

// Help generate high-quality fallback replies based on student profiles if Gemini fails or is offline
function getMockReply(student: any, teacherMsg: string): string {
  const msg = teacherMsg.toLowerCase();
  
  if (student.id === "john") {
    if (msg.includes("habari") || msg.includes("mambo") || msg.includes("hello") || msg.includes("hi")) {
      return "Habari mwalimu! Mimi John. Nimefurahi sana! I want to learn Swahili for Serengeti safari. Je, tuseme 'Jambo' au 'Habari yako'?";
    }
    if (msg.includes("bei") || msg.includes("pesa") || msg.includes("price") || msg.includes("shilingi") || msg.includes("dau")) {
      return `Mimi naweza lipa TZS 45,000 kwa saa moja. Is that okay for you, mwalimu?`;
    }
    if (msg.includes("saa") || msg.includes("muda") || msg.includes("ratiba") || msg.includes("time") || msg.includes("lini")) {
      return "Mimi napenda kufanya somo kesho asubuhi saa nne (10:00 AM). Je, uko tayari mwalimu?";
    }
    return "Ooh asante mwalimu! Lugha ya Kiswahili ni nzuri sana lakini kidogo ngumu. Can we practice salamu again?";
  }
  
  if (student.id === "elena") {
    if (msg.includes("habari") || msg.includes("mambo") || msg.includes("ciao")) {
      return "Mambo mwalimu! Mimi Elena, mambo safi kabisa! Napenda sana utamaduni wa Tanzania. Nataka kuja Zanzibar mwezi ujao kufurahia fukwe na chakula!";
    }
    if (msg.includes("bei") || msg.includes("pesa") || msg.includes("dau")) {
      return "Dau langu ni TZS 50,000 kwa saa. Ni bei nzuri kwa sababu nataka mwalimu anayejua vizuri utamaduni na mazungumzo!";
    }
    return "Asante sana mwalimu! Ninapenda kusikiliza nyimbo za Diamond Platnumz na Alikiba. Nataka unisaidie kuelewa maneno yao.";
  }
  
  if (student.id === "yuki") {
    return "Habari yako mwalimu. Mimi niko Dar sasa hivi na Kiswahili changu ni cha kiwango cha kati/juu. Lakini bado sielewi misemo kama 'mambo ya mizinga' au methali za kiswahili. Naomba unisaidie na hizo!";
  }

  return `Habari! Mimi ni ${student.jina} kutoka ${student.nchi}. Nimefurahi sana kuwasiliana nawe. Ninataka kusoma Kiswahili ili niongee vizuri zaidi! Ratiba yangu iko wazi kwa masomo.`;
}

// Serve static assets in production, and configure Vite in dev
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
