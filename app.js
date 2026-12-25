
const $ = id => document.getElementById(id);

const PREFIX = "akshatsAI_";

// Keep existing browser data and handle damaged or inaccessible storage safely.
const memoryStorage = new Map();
let storageWarningShown = false;
function storageWarning() {
    if (storageWarningShown) return;
    storageWarningShown = true;
    const banner = $("storageWarning");
    if (banner) {
        banner.hidden = false;
        banner.textContent = "Browser storage is unavailable or full. Changes may be lost after closing this page. Export a backup to keep them.";
    }
}

function read(key, fallback) {
    try {
        const value = memoryStorage.has(key)
            ? memoryStorage.get(key)
            : JSON.parse(localStorage.getItem(PREFIX + key));
        if (value === null || value === undefined) return fallback;
        if (fallback !== null && (Array.isArray(fallback) ? !Array.isArray(value)
            : typeof value !== typeof fallback || (typeof fallback === "object" && Array.isArray(value)))) return fallback;
        return value;
    } catch {
        return fallback;
    }
}

function store(key, value) {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
        memoryStorage.delete(key);
        return true;
    } catch {
        memoryStorage.set(key, JSON.parse(JSON.stringify(value)));
        storageWarning();
        return false;
    }
}

function notify(message) {
    alert(message);
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        notify("Copied successfully!");
    } catch {
        prompt("Copy this text manually:", text);
    }
}

function askOnline(question) {
    question = String(question || "").trim();

    if (!question) {
        notify("Enter your question first.");
        return;
    }

    // Open an external assistant rather than claiming to generate online answers locally.
    window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer");

    if (navigator.clipboard) {
        navigator.clipboard.writeText(question).then(() => {
            $("onlineStatus").textContent =
                "Question copied. Paste it into ChatGPT.";
            notify("Question copied! Paste it into ChatGPT.");
        }).catch(() => {
            prompt("Copy this question and paste into ChatGPT:", question);
        });
    } else {
        prompt("Copy this question and paste into ChatGPT:", question);
    }
}

function askTopicOnline(id, prefix, suffix = "") {
    const topic = $(id).value.trim();
    if (!topic) return notify("Enter a topic or question first.");
    askOnline(prefix + topic + suffix);
}

function downloadFile(name, content, type) {
    const blob = new Blob([content], {type});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// NAVIGATION

function go(page) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    $(page).classList.add("active");

    document.querySelectorAll("aside button").forEach(b => {
        b.classList.toggle(
            "active",
            b.getAttribute("onclick") === "go('" + page + "')"
        );
    });

    $("sidebar").classList.remove("open");
    window.scrollTo(0,0);
    updateDashboard();
}

function toggleMenu() {
    $("sidebar").classList.toggle("open");
}

const tools = [
    ["🤖","AI Assistant","Ask questions and learn new things","assistant"],
    ["📚","Homework Helper","School subjects and assignments","homework"],
    ["💻","Coding Academy","Learn programming languages","coding"],
    ["🧑‍💻","Code Playground","Build and preview websites","playground"],
    ["🌍","Explore Topics","Science, history and general knowledge","explore"],
    ["🛡️","Cybersecurity","Computers, networking and digital safety","cyber"],
    ["✍️","Writing Studio","Essays, letters and creative writing","writing"],
    ["🧮","Calculator","Maths and formula library","calculator"],
    ["📝","Smart Notes","Create and save personal notes","notes"],
    ["🎯","Study Planner","Manage homework and daily tasks","tasks"],
    ["🏆","Quiz Zone","Practice your knowledge","quiz"],
    ["⏱️","Focus Timer","Productive study sessions","timer"],
    ["🎨","Theme Studio","Customize your entire workspace","themes"],
    ["⚙️","Settings","Profile and data management","settings"]
];

function filterTools() {
    const search = $("toolSearch").value.toLowerCase();

    $("toolGrid").replaceChildren();

    tools.filter(t => t.join(" ").toLowerCase().includes(search))
        .forEach(t => {
            const button = document.createElement("button");
            button.className = "tile";

            const emoji = document.createElement("div");
            emoji.className = "emoji";
            emoji.textContent = t[0];

            const title = document.createElement("h3");
            title.textContent = t[1];

            const desc = document.createElement("p");
            desc.textContent = t[2];

            button.append(emoji,title,desc);
            button.onclick = () => go(t[3]);

            $("toolGrid").appendChild(button);
        });
}

const tips = [
    "Understand the concept before memorizing the answer.",
    "Practice coding by building small projects.",
    "Take a short break after a focused study session.",
    "Explain a topic in your own words to test your understanding.",
    "Never share your passwords with anyone.",
    "Mistakes are useful feedback when learning.",
    "Revise yesterday's lesson before starting a new one."
];

$("todayDate").textContent = new Date().toLocaleDateString(
    "en-IN",
    {weekday:"long",day:"numeric",month:"long",year:"numeric"}
);

$("dailyTip").textContent = tips[new Date().getDay()];

filterTools();

// KNOWLEDGE LIBRARY

const knowledge = [

    ["Photosynthesis","Science",
    "Photosynthesis is the process by which green plants use sunlight, water and carbon dioxide to produce glucose and oxygen."],

    ["Gravity","Science",
    "Gravity is the attractive force between objects with mass. Earth's gravity pulls objects towards its centre."],

    ["Water Cycle","Science",
    "The water cycle describes the movement of water through evaporation, condensation, precipitation and collection."],

    ["Solar System","Science",
    "The Solar System includes the Sun, eight planets, moons, asteroids, comets and other objects."],

    ["Electricity","Science",
    "Electricity involves electric charges. Electric current is the flow of electric charge."],

    ["Magnetism","Science",
    "Magnetism is a physical phenomenon associated with magnetic fields. Magnets have north and south poles."],

    ["Human Body","Science",
    "The human body contains organ systems such as the digestive, circulatory, respiratory and nervous systems."],

    ["Respiration","Science",
    "Cellular respiration releases usable energy from food. Aerobic respiration uses oxygen."],

    ["Atom","Science",
    "An atom is a basic unit of an element. It contains a nucleus and surrounding electrons."],

    ["Matter","Science",
    "Matter is anything that has mass and occupies space. Common states include solid, liquid and gas."],

    ["Force","Science",
    "A force is a push or pull that can change an object's motion or shape."],

    ["Energy","Science",
    "Energy is the capacity to do work. Forms include kinetic, potential, chemical, thermal and electrical energy."],

    ["Fraction","Mathematics",
    "A fraction represents a part of a whole. In 3/5, 3 is the numerator and 5 is the denominator."],

    ["Percentage","Mathematics",
    "A percentage expresses a quantity out of 100. Example: 25% = 25/100 = 1/4."],

    ["Perimeter","Mathematics",
    "Perimeter is the total length of a shape's boundary. Rectangle perimeter = 2 × (length + breadth)."],

    ["Area","Mathematics",
    "Area measures the surface covered by a shape. Rectangle area = length × breadth."],

    ["Algebra","Mathematics",
    "Algebra uses symbols and variables to represent numbers and mathematical relationships."],

    ["Prime Number","Mathematics",
    "A prime number is a whole number greater than 1 with exactly two positive factors: 1 and itself."],

    ["Decimal","Mathematics",
    "Decimals represent whole numbers and fractional parts using a decimal point."],

    ["Computer","Technology",
    "A computer is an electronic device that accepts input, processes data, stores information and produces output."],

    ["CPU","Technology",
    "CPU stands for Central Processing Unit. It executes instructions and performs calculations."],

    ["RAM","Technology",
    "RAM stands for Random Access Memory. It temporarily stores data used by running programs."],

    ["SSD","Technology",
    "SSD stands for Solid State Drive. It stores data using electronic memory without moving mechanical parts."],

    ["Operating System","Technology",
    "An operating system manages computer hardware, software and system resources. Examples include Windows, Linux and Android."],

    ["Internet","Technology",
    "The Internet is a global network of interconnected computer networks."],

    ["DNS","Technology",
    "DNS stands for Domain Name System. It translates domain names into records such as IP addresses."],

    ["Artificial Intelligence","Technology",
    "Artificial intelligence is a field of computing that develops systems capable of tasks such as learning, reasoning and language processing."],

    ["HTML","Technology",
    "HTML stands for HyperText Markup Language. It defines the structure and content of web pages."],

    ["CSS","Technology",
    "CSS stands for Cascading Style Sheets. It controls the appearance and layout of web pages."],

    ["JavaScript","Technology",
    "JavaScript is a programming language used to create interactive websites and other applications."],

    ["Python","Technology",
    "Python is a general-purpose programming language used in automation, AI, data science and web development."],

    ["Cybersecurity","Technology",
    "Cybersecurity protects computers, networks and information from unauthorized access, damage and attacks."],

    ["Noun","English",
    "A noun names a person, place, animal, thing or idea."],

    ["Pronoun","English",
    "A pronoun is a word used in place of a noun. Examples: he, she, it, they."],

    ["Verb","English",
    "A verb expresses an action or a state of being."],

    ["Adjective","English",
    "An adjective describes or modifies a noun or pronoun."],

    ["Adverb","English",
    "An adverb modifies a verb, adjective or another adverb."],

    ["Democracy","Social Science",
    "Democracy is a system of government in which people exercise power directly or through elected representatives."],

    ["Harappan Civilization","Social Science",
    "The Harappan Civilization was an ancient urban civilization of South Asia, known for planned cities, drainage systems and trade."],

    ["Constitution","Social Science",
    "A constitution establishes the fundamental principles and structure of a government and defines rights and responsibilities."],

    ["Latitude","Social Science",
    "Latitude measures angular distance north or south of the Equator."],

    ["Longitude","Social Science",
    "Longitude measures angular distance east or west of the Prime Meridian."],

    ["Continent","General Knowledge",
    "A commonly used model recognizes seven continents: Asia, Africa, North America, South America, Antarctica, Europe and Australia."],

    ["Ocean","General Knowledge",
    "The five commonly recognized oceans are Pacific, Atlantic, Indian, Southern and Arctic."],

    ["Space","General Knowledge",
    "Outer space is the region beyond Earth's atmosphere. It contains stars, planets, galaxies and other objects."],

    ["Environment","General Knowledge",
    "The environment includes the natural and human-made surroundings in which living organisms exist."]

];

function getAnswer(question) {
    const q = question.toLowerCase().trim()
        .replace(/\bos\b/g, "operating system")
        .replace(/\bai\b/g, "artificial intelligence");

    if (/^(hello|hi|hey)[!. ]*$/.test(q)) {
        return "Hello! What would you like to learn today?";
    }

    const matches = knowledge.filter(item => {
        const word = item[0].toLowerCase();
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
        return new RegExp("\\b"+escaped+"s?\\b","i").test(q);
    });

    if (matches.length) {
        return matches.slice(0,4).map(item =>
            item[0] + "\n\n" + item[2]
        ).join("\n\n----------------\n\n")
        + "\n\nThis is a basic offline explanation. For detailed or specific questions, use Online AI Help.";
    }

    const math = q.match(/^(-?\d+(?:\.\d+)?)\s*([+\-*/×÷])\s*(-?\d+(?:\.\d+)?)\s*\??$/);

    if (math) {
        const a = Number(math[1]);
        const b = Number(math[3]);
        const op = math[2];

        let result;

        if(op === "+") result = a+b;
        if(op === "-") result = a-b;
        if(op === "*" || op === "×") result = a*b;
        if(op === "/" || op === "÷") result = a/b;

        return Number.isFinite(result)
            ? "Answer: " + result
            : "This calculation is undefined.";
    }

    return "I don't have a reliable offline answer for this question yet.\n\nUse Ask Online AI for detailed explanations, coding help, advanced topics and questions outside my built-in library.";
}

// ASSISTANT

let chatHistory = read("chat",[
    {role:"assistant",text:"Hello! I am your offline study assistant. Ask me about science, maths, computers, coding or general knowledge."}
]);

let lastQuestion = chatHistory.findLast(message => message && message.role === "user")?.text || "";

function renderChat() {
    $("chat").replaceChildren();

    chatHistory.forEach(message => {
        if (!message || typeof message.text !== "string") return;
        const div = document.createElement("div");
        div.className = "message" + (message.role === "user" ? " user" : "");
        div.textContent = message.text;
        $("chat").appendChild(div);
    });

    $("chat").scrollTop = $("chat").scrollHeight;
}

function sendMessage() {
    const question = $("chatInput").value.trim();

    if(!question) return;

    lastQuestion = question;

    chatHistory.push({role:"user",text:question});
    chatHistory.push({role:"assistant",text:getAnswer(question)});

    chatHistory = chatHistory.slice(-100);

    $("chatInput").value = "";

    store("chat",chatHistory);
    store("questions",read("questions",0)+1);

    renderChat();
    updateDashboard();
}

function quickAsk(question) {
    $("chatInput").value = question;
    sendMessage();
}

function clearChat() {
    if(!confirm("Clear your chat history?")) return;

    chatHistory = [
        {role:"assistant",text:"Hello! What would you like to learn?"}
    ];
    lastQuestion = "";
    $("chatInput").value = "";
    $("onlineStatus").textContent = "";

    store("chat",chatHistory);
    renderChat();
}

$("chatInput").addEventListener("keydown",event => {
    if(event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

renderChat();

// HOMEWORK

function homeworkHelp() {
    const question = $("homeQuestion").value.trim();

    if(!question) {
        $("homeResult").textContent = "Enter a homework question.";
        return;
    }

    $("homeResult").textContent =
        $("grade").value + " | " + $("subject").value +
        "\n\n" + getAnswer(question) +
        "\n\nOffline mode provides basic English explanations. Use Online AI Help for your selected language and answer style.";
}

function onlineHomework() {
    const q = $("homeQuestion").value.trim();

    if(!q) return notify("Enter your homework question.");

    askOnline(
        "Help me understand my homework. Class: " +
        $("grade").value +
        ". Subject: " + $("subject").value +
        ". Answer style: " + $("answerStyle").value +
        ". Language: " + $("answerLanguage").value +
        ". Explain clearly at my class level and help me learn the concept. Question: " + q
    );
}

// CODING LESSONS

const lessons = {
    HTML: [
        ["Introduction","HTML defines the structure of a website.",
        "<h1>Hello Akshat!</h1>\n<p>My first website.</p>",
        "Create a heading and a paragraph about yourself."],

        ["Links and Images","Links use the a element. Images use the img element.",
        '<a href="https://example.com">Visit Website</a>\n<img src="photo.jpg" alt="My photo">',
        "Create a link to your favourite educational website."],

        ["Forms","Forms collect user input using input elements and buttons.",
        '<form>\n  <label>Name <input type="text"></label>\n  <button type="submit">Submit</button>\n</form>',
        "Create a form with name and email fields."]
    ],

    CSS: [
        ["Introduction","CSS styles HTML elements.",
        "body {\n  background: #111827;\n  color: white;\n}",
        "Change a website's background and text colours."],

        ["Flexbox","Flexbox arranges elements along a main axis.",
        ".container {\n  display: flex;\n  justify-content: center;\n  gap: 20px;\n}",
        "Arrange three cards in a row."],

        ["Grid","CSS Grid creates rows and columns.",
        ".grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 15px;\n}",
        "Create a three-column dashboard."]
    ],

    JavaScript: [
        ["Variables","Variables store values.",
        'let name = "Akshat";\nconst age = 12;\nconsole.log(name);',
        "Create variables for your name and favourite subject."],

        ["Functions","Functions group reusable instructions.",
        "function add(a,b) {\n  return a+b;\n}\nconsole.log(add(5,3));",
        "Create a function that multiplies two numbers."],

        ["Conditions","Conditions allow programs to make decisions.",
        'let marks = 80;\nif (marks >= 40) {\n  console.log("Pass");\n} else {\n  console.log("Try again");\n}',
        "Create a program that checks whether a number is positive."]
    ],

    Python: [
        ["Introduction","Python is a general-purpose programming language.",
        'print("Hello Akshat!")',
        "Print your name and favourite hobby."],

        ["Variables","Python variables store values.",
        'name = "Akshat"\nnumber = 10\nprint(name, number)',
        "Store two numbers and print their sum."],

        ["Loops","Loops repeat instructions.",
        "for i in range(1, 6):\n    print(i)",
        "Print numbers from 1 to 20."],

        ["Functions","Functions are defined using def.",
        "def add(a, b):\n    return a + b\n\nprint(add(5, 7))",
        "Write a function that calculates the area of a square."]
    ],

    C: [
        ["Introduction","C is a general-purpose compiled programming language.",
        '#include <stdio.h>\n\nint main(void) {\n    printf("Hello Akshat!");\n    return 0;\n}',
        "Print your name using printf."]
    ],

    "C++": [
        ["Introduction","C++ supports procedural, object-oriented and generic programming.",
        '#include <iostream>\n\nint main() {\n    std::cout << "Hello Akshat!";\n    return 0;\n}',
        "Print two different messages using cout."]
    ],

    Java: [
        ["Introduction","Java is a general-purpose programming language commonly executed on the JVM.",
        'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello Akshat!");\n    }\n}',
        "Create a Java program that prints your favourite subject."]
    ],

    SQL: [
        ["Introduction","SQL is used to work with relational databases.",
        "SELECT * FROM students;",
        "Write a query to select every record from a books table."],

        ["Filtering","WHERE filters records using a condition.",
        "SELECT * FROM students\nWHERE marks >= 80;",
        "Select students who scored more than 90."]
    ],

    Git: [
        ["Introduction","Git is a version control system that tracks changes to files.",
        "git init\ngit add .\ngit commit -m \"First commit\"",
        "Create a practice repository and commit a sample file."],

        ["Status and History","Git status shows changes. Git log shows commit history.",
        "git status\ngit log --oneline",
        "Inspect the status and history of your practice repository."]
    ]
};

function loadLessons() {
    const language = $("codingLanguage").value;

    $("codingLesson").replaceChildren();

    lessons[language].forEach((lesson,index) => {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = lesson[0];
        $("codingLesson").appendChild(option);
    });

    showLesson();
}

function showLesson() {
    const lesson = lessons[$("codingLanguage").value][Number($("codingLesson").value)];

    $("lessonText").textContent = lesson[1];
    $("lessonCode").textContent = lesson[2];
    $("lessonChallenge").textContent = lesson[3];
}

function onlineCoding() {
    askOnline(
        "Teach me " + $("codingLanguage").value +
        ", topic: " + $("codingLesson").selectedOptions[0].textContent +
        ". Start from beginner level with examples, exercises and a short quiz."
    );
}

loadLessons();

// PLAYGROUND

const starterCode = `<!DOCTYPE html>
<html>
<head>
<style>
body {
    background: #111827;
    color: white;
    text-align: center;
    font-family: Arial;
    padding: 40px;
}
button {
    background: #6366f1;
    color: white;
    padding: 12px;
    border: none;
    border-radius: 10px;
}
</style>
</head>
<body>
<h1>Hello Akshat!</h1>
<p>Welcome to your first project.</p>
<button onclick="this.textContent='Great work!'">
Click Me
</button>

</body>
</html>`;

$("editor").value = read("editor",starterCode);

function runCode() {
    $("preview").srcdoc = $("editor").value;
}

function saveCode() {
    notify(store("editor",$("editor").value)
        ? "Code saved!"
        : "Storage unavailable.");
}

function downloadCode() {
    downloadFile("index.html",$("editor").value,"text/html");
}

function resetEditor() {
    if(confirm("Reset the editor?")) {
        $("editor").value = starterCode;
        store("editor",starterCode);
        runCode();
    }
}

runCode();

// TOPIC EXPLORER

function renderTopics() {
    const query = $("topicSearch").value.toLowerCase();
    const category = $("topicCategory").value;

    $("topicGrid").replaceChildren();

    knowledge.filter(item =>
        (category === "All" || item[1] === category) &&
        item.join(" ").toLowerCase().includes(query)
    ).forEach(item => {
        const button = document.createElement("button");
        button.className = "tile";
        button.textContent = item[0];

        button.onclick = () => {
            $("topicResult").textContent =
                item[0] + "\n\n" + item[2];

            $("customTopic").value = item[0];
            $("topicResult").scrollIntoView({behavior:"smooth",block:"nearest"});
        };

        $("topicGrid").appendChild(button);
    });
}

renderTopics();

// CYBERSECURITY

const cyberLessons = [
    ["Computer Basics",
    "Computers use hardware and software to process information.",
    "Open Windows Settings > System > About and identify your processor and RAM."],

    ["Operating Systems",
    "Operating systems manage hardware, applications and system resources.",
    "Press Windows + R, type winver and inspect your Windows version."],

    ["Networking",
    "Computer networks connect devices so they can communicate.",
    "Run ipconfig in Command Prompt and identify your local network information. Do not share it publicly."],

    ["DNS",
    "DNS helps translate domain names into IP addresses and other records.",
    "Run nslookup example.com and identify the returned address."],

    ["Passwords",
    "Strong unique passwords and multi-factor authentication help protect accounts.",
    "Review whether your accounts have multi-factor authentication enabled."],

    ["Phishing",
    "Phishing attempts trick people into revealing information or performing unsafe actions.",
    "Inspect a sample suspicious message without clicking its links."],

    ["Firewalls",
    "A firewall controls network traffic according to security rules.",
    "Open Windows Security and check whether your firewall is enabled."],

    ["Malware",
    "Malware is software designed to harm systems or misuse information.",
    "Open Windows Security and check your antivirus protection status."],

    ["Software Updates",
    "Updates can fix security vulnerabilities and software bugs.",
    "Open Windows Update and check for pending updates."],

    ["Backups",
    "Backups help recover information after accidental loss or system damage.",
    "Create a backup copy of a non-sensitive practice document."],

    ["Encryption",
    "Encryption transforms readable information into protected data using cryptographic algorithms and keys.",
    "Check whether a familiar educational website uses HTTPS."]
];

cyberLessons.forEach((lesson,index) => {
    const option = document.createElement("option");
    option.value = lesson[0];
    option.textContent = lesson[0];
    $("cyberTopic").appendChild(option);
});

function showCyber() {
    const lesson = cyberLessons.find(l => l[0] === $("cyberTopic").value);
    $("cyberResult").textContent = lesson[1];
    $("cyberTask").textContent = lesson[2];
}

showCyber();

// WRITING

function generateWriting() {
    const topic = $("writingTopic").value.trim();
    const type = $("writingType").value;

    if(!topic) return notify("Enter a topic.");

    const templates = {

        Essay: `${topic}\n\nIntroduction: Introduce the topic.\n\nMain Body: Explain key points with examples.\n\nConclusion: Summarize your thoughts.`,

        Story: `${topic}\n\nBeginning: Introduce characters and setting.\n\nMiddle: Develop a problem.\n\nEnding: Resolve the problem.\n\nMoral: What can readers learn?`,

        Application: `To,\nThe Principal,\n[School Name]\n\nSubject: ${topic}\n\nRespected Sir/Madam,\n[Explain your request and reason.]\n\nThank you.\nYours obediently,\n${read("name","Akshat")}`,

        "Formal Letter": `[Sender's Address]\n[Date]\n[Receiver's Address]\n\nSubject: ${topic}\n\nDear Sir/Madam,\n[State the purpose and details.]\n\nYours faithfully,\n${read("name","Akshat")}`,

        "Informal Letter": `[Address]\n[Date]\n\nDear [Name],\n\nI hope you are doing well.\n[Write about ${topic}.]\n\nWith best wishes,\n${read("name","Akshat")}`,

        Notice: `[School Name]\nNOTICE\n[Date]\n\n${topic}\n\nWhat: [Event]\nWhen: [Date and time]\nWhere: [Venue]\nWho: [Participants]\n\n[Name and designation]`,

        Speech: `Good morning everyone!\n\nToday I would like to speak about ${topic}.\n\n[Introduce the topic.]\n[Explain your main points.]\n[Conclude with a message.]\n\nThank you!`,

        Paragraph: `${topic}\n\nTopic sentence: Introduce the idea.\nSupporting sentences: Explain the idea.\nClosing sentence: Summarize it.`,

        Poem: `${topic}\n\nChoose a mood.\nDescribe the topic using imagery.\nWrite short lines and experiment with rhythm.`,

        Article: `${topic}\n\nBy ${read("name","Akshat")}\n\nIntroduction\nMain discussion\nExamples and evidence\nConclusion`,

        Email: `Subject: ${topic}\n\nDear [Recipient],\n\n[Explain your purpose.]\n[Include relevant details.]\n\nRegards,\n${read("name","Akshat")}`,

        Summary: `${topic}\n\nIdentify the central idea.\nSelect important supporting details.\nRemove unnecessary examples.\nRewrite the main points in your own words.`
    };

    $("writingResult").textContent =
        templates[type] +
        "\n\nThis is an English writing outline, not a fully generated answer.";
}

function onlineWriting() {
    const topic = $("writingTopic").value.trim();

    if(!topic) return notify("Enter a topic.");
    const words = Number($("wordCount").value);
    if (!Number.isInteger(words) || words < 20 || words > 3000) return notify("Enter a word count from 20 to 3000.");

    askOnline(
        "Help me write a " + $("writingType").value +
        " about " + topic +
        " in approximately " + words +
        " words, in " + $("writingLanguage").value +
        ". Use clear, age-appropriate language."
    );
}

function analyzeWriting() {
    const text = $("analyzeText").value;
    const trimmed = text.trim();

    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).length : 0;

    $("writingStats").textContent =
        "Words: " + words +
        " | Characters: " + text.length +
        " | Paragraphs: " + paragraphs +
        " | Estimated reading time: " +
        Math.ceil(words/200) + " minute(s)";
}

// CALCULATOR

function calculate() {
    const op = $("operation").value;
    const unary = ["sqrt","square","cube"].includes(op);

    if(!$("num1").value || (!unary && !$("num2").value)) {
        $("mathResult").textContent = "Enter the required numbers.";
        return;
    }

    const a = Number($("num1").value);
    const b = Number($("num2").value);

    let result;
    let expression;

    switch(op) {
        case "+":
            result=a+b; expression=`${a} + ${b}`; break;
        case "-":
            result=a-b; expression=`${a} - ${b}`; break;
        case "*":
            result=a*b; expression=`${a} × ${b}`; break;
        case "/":
            result=a/b; expression=`${a} ÷ ${b}`; break;
        case "%":
            result=a%b; expression=`${a} remainder ${b}`; break;
        case "power":
            result=a**b; expression=`${a} ^ ${b}`; break;
        case "sqrt":
            result=Math.sqrt(a); expression=`√${a}`; break;
        case "percent":
            result=a*b/100; expression=`${a}% of ${b}`; break;
        case "square":
            result=a**2; expression=`${a}²`; break;
        case "cube":
            result=a**3; expression=`${a}³`; break;
    }

    $("mathResult").textContent = Number.isFinite(result)
        ? expression + " = " + result
        : "Undefined or outside the supported number range.";
}

// NOTES

let notes = read("notes",[]).filter(n => n && typeof n.title === "string" && typeof n.text === "string");
let currentNote = null;

const draft = read("noteDraft",{title:"",text:"",id:null});

$("noteTitle").value = draft.title || "";
$("noteText").value = draft.text || "";
currentNote = draft.id || null;

function saveDraft() {
    store("noteDraft",{
        title:$("noteTitle").value,
        text:$("noteText").value,
        id:currentNote
    });
}

$("noteTitle").addEventListener("input",saveDraft);
$("noteText").addEventListener("input",saveDraft);

function saveNote() {
    const title = $("noteTitle").value.trim() || "Untitled Note";
    const text = $("noteText").value;

    if(!text.trim()) return notify("Write something first.");

    const note = {
        id:currentNote || Date.now(),
        title,
        text,
        updated:new Date().toISOString()
    };

    const index = notes.findIndex(n => n.id === note.id);

    if(index >= 0) notes[index] = note;
    else notes.unshift(note);

    currentNote = note.id;

    $("noteStatus").textContent = store("notes",notes)
        ? "Saved successfully!"
        : "Unable to save to browser storage.";

    saveDraft();
    renderNotes();
}

function newNote() {
    currentNote = null;
    $("noteTitle").value = "";
    $("noteText").value = "";
    $("noteStatus").textContent = "";
    saveDraft();
}

function renderNotes() {
    $("noteList").replaceChildren();

    notes.forEach(note => {
        const row = document.createElement("div");
        row.className = "task";

        const title = document.createElement("span");
        title.textContent = note.title;

        const open = document.createElement("button");
        open.textContent = "Open";
        open.onclick = () => {
            currentNote = note.id;
            $("noteTitle").value = note.title;
            $("noteText").value = note.text;
            saveDraft();
        };

        const del = document.createElement("button");
        del.className = "danger";
        del.textContent = "Delete";
        del.onclick = () => {
            if(!confirm("Delete this note?")) return;
            notes = notes.filter(n => n.id !== note.id);
            store("notes",notes);
            if(currentNote === note.id) newNote();
            renderNotes();
        };

        row.append(title,open,del);
        $("noteList").appendChild(row);
    });
}

function downloadNotes() {
    const content = notes.map(n =>
        n.title + "\n" + n.text
    ).join("\n\n----------------\n\n");

    downloadFile("akshats-notes.txt",content,"text/plain");
}

renderNotes();

// TASK PLANNER

let tasks = read("tasks",[]).filter(t => t && typeof t.text === "string");

function addTask() {
    const text = $("taskInput").value.trim();

    if(!text) return notify("Enter a task.");

    tasks.push({
        text,
        date:$("taskDate").value,
        priority:$("taskPriority").value,
        done:false
    });

    $("taskInput").value = "";
    renderTasks();
}

function renderTasks() {
    $("taskList").replaceChildren();

    tasks.forEach((task,index) => {
        const row = document.createElement("div");
        row.className = "task";

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = task.done;

        check.onchange = () => {
            task.done = check.checked;
            renderTasks();
        };

        const label = document.createElement("span");
        label.textContent = task.text +
            " | " + task.priority +
            (task.date ? " | Due: "+task.date : "");

        if(task.done) label.className = "done";

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "secondary";

        del.onclick = () => {
            tasks.splice(index,1);
            renderTasks();
        };

        row.append(check,label,del);
        $("taskList").appendChild(row);
    });

    const done = tasks.filter(t => t.done).length;
    const percent = tasks.length ? Math.round(done/tasks.length*100) : 0;

    $("taskProgress").textContent =
        done + "/" + tasks.length + " completed (" + percent + "%)";

    $("taskBar").style.width = percent + "%";

    store("tasks",tasks);
    updateDashboard();
}

$("taskInput").addEventListener("keydown",e => {
    if(e.key === "Enter") addTask();
});

// QUIZ

const quizBank = [

    ["Science","Which planet is called the Red Planet?",
    ["Earth","Mars","Venus","Jupiter"],1],

    ["Science","Which gas do plants absorb during photosynthesis?",
    ["Oxygen","Helium","Carbon dioxide","Hydrogen"],2],

    ["Science","What force pulls objects towards Earth?",
    ["Magnetism","Friction","Gravity","Electricity"],2],

    ["Science","Which organ pumps blood?",
    ["Brain","Heart","Lungs","Stomach"],1],

    ["Mathematics","What is 12 × 8?",
    ["86","92","96","108"],2],

    ["Mathematics","What is the area of a square with side 5 cm?",
    ["10 cm²","20 cm²","25 cm²","15 cm²"],2],

    ["Mathematics","Which number is prime?",
    ["9","15","17","21"],2],

    ["Mathematics","What is 50% of 200?",
    ["50","100","150","200"],1],

    ["Technology","What does CPU stand for?",
    ["Central Processing Unit","Computer Power Unit","Control Program Utility","Central Personal Unit"],0],

    ["Technology","Which language defines website structure?",
    ["CSS","HTML","SQL","Python"],1],

    ["Technology","Which storage device has no moving mechanical parts?",
    ["HDD","SSD","DVD drive","Floppy drive"],1],

    ["Technology","Which system translates domain names into IP addresses?",
    ["USB","DNS","CPU","RAM"],1],

    ["English","Which word is a noun?",
    ["Quickly","Beautiful","School","Run"],2],

    ["English","Which word is an adjective?",
    ["Happiness","Beautiful","Slowly","Jump"],1],

    ["English","What is the plural of child?",
    ["Childs","Childes","Children","Childrens"],2],

    ["General Knowledge","Which is the largest ocean?",
    ["Atlantic","Indian","Pacific","Arctic"],2],

    ["General Knowledge","What is Earth's natural satellite?",
    ["Mars","Moon","Sun","Venus"],1],

    ["General Knowledge","What is the capital of India?",
    ["Mumbai","New Delhi","Kolkata","Chennai"],1]

];

let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

function startQuiz() {
    const category = $("quizCategory").value;

    quizQuestions = quizBank.filter(q =>
        category === "All" || q[0] === category
    ).slice();

    for(let i=quizQuestions.length-1;i>0;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [quizQuestions[i],quizQuestions[j]] =
        [quizQuestions[j],quizQuestions[i]];
    }

    quizIndex = 0;
    quizScore = 0;
    showQuiz();
}

function showQuiz() {
    quizAnswered = false;

    const question = quizQuestions[quizIndex];
    if (!question) {
        $("quizPosition").textContent = "No questions available";
        $("quizQuestion").textContent = "Choose another category.";
        $("quizOptions").replaceChildren();
        $("quizFeedback").textContent = "";
        $("quizScore").textContent = "Score: 0/0";
        return;
    }

    $("quizPosition").textContent =
        "Question " + (quizIndex+1) + " of " + quizQuestions.length;

    $("quizQuestion").textContent = question[1];
    $("quizOptions").replaceChildren();
    $("quizFeedback").textContent = "Choose your answer.";

    question[2].forEach((option,index) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.style.margin = "5px";

        button.onclick = () => {
            if(quizAnswered) return;

            quizAnswered = true;
            Array.from($("quizOptions").children).forEach((choice, choiceIndex) => {
                choice.disabled = true;
                choice.classList.toggle("correct-choice", choiceIndex === question[3]);
                choice.classList.toggle("wrong-choice", choiceIndex === index && index !== question[3]);
            });

            if(index === question[3]) {
                quizScore++;
                store("quizTotal",read("quizTotal",0)+1);
                $("quizFeedback").textContent = "🎉 Correct answer!";
            } else {
                $("quizFeedback").textContent =
                    "Correct answer: " + question[2][question[3]];
            }

            $("quizScore").textContent =
                "Score: " + quizScore + "/" + quizQuestions.length;

            updateDashboard();
        };

        $("quizOptions").appendChild(button);
    });

    $("quizScore").textContent =
        "Score: " + quizScore + "/" + quizQuestions.length;
}

function nextQuiz() {
    if(!quizAnswered) return notify("Choose an answer first.");

    if(quizIndex+1 >= quizQuestions.length) {
        $("quizPosition").textContent = "Quiz complete";
        $("quizQuestion").textContent = "Great work! Final score: " + quizScore + "/" + quizQuestions.length;
        $("quizOptions").replaceChildren();
        $("quizFeedback").textContent = "Use Restart Quiz to practice again.";
        quizAnswered = false;
        return;
    }

    quizIndex++;
    showQuiz();
}

startQuiz();

// FOCUS TIMER

let seconds = 1500;
let timer = null;
let deadline = 0;

function displayTimer() {
    $("timerDisplay").textContent =
        String(Math.floor(seconds/60)).padStart(2,"0") +
        ":" + String(seconds%60).padStart(2,"0");
}

function setMinutes(value) {
    $("minutes").value = value;
    resetTimer();
}

function startTimer() {
    if(timer !== null) return;
    if(seconds <= 0) resetTimer();

    deadline = Date.now()+seconds*1000;

    $("timerStatus").textContent = "Focus session running...";

    timer = setInterval(() => {
        seconds = Math.max(0,Math.ceil((deadline-Date.now())/1000));

        displayTimer();

        if(seconds === 0) {
            clearInterval(timer);
            timer = null;
            $("timerStatus").textContent = "Session complete! 🎉";
            notify("Time is up! Great work.");
        }
    },250);
}

function pauseTimer() {
    if(timer !== null) {
        seconds = Math.max(0,Math.ceil((deadline-Date.now())/1000));
    }

    clearInterval(timer);
    timer = null;
    displayTimer();
    $("timerStatus").textContent = "Paused";
}

function resetTimer() {
    pauseTimer();

    const minutes = Math.min(180,Math.max(1,Number($("minutes").value)||25));

    $("minutes").value = minutes;
    seconds = Math.round(minutes*60);

    displayTimer();
    $("timerStatus").textContent = "Ready to focus!";
}

// THEME STUDIO

const defaultTheme = {
    bg:"#090d1a",
    card:"#151b2e",
    text:"#f1f5f9",
    muted:"#a5afc5",
    accent:"#6366f1",
    border:"#303951",
    radius:18,
    size:15,
    font:"Segoe UI, sans-serif",
    animations:true,
    image:""
};

const presets = {

    Midnight:{},

    Snow:{
        bg:"#f1f5f9",card:"#ffffff",text:"#182033",
        muted:"#475569",accent:"#4f46e5",border:"#dbe2ea"
    },

    Ocean:{
        bg:"#082f49",card:"#164e63",text:"#ffffff",
        muted:"#bae6fd",accent:"#0284c7",border:"#0e7490"
    },

    Forest:{
        bg:"#052e16",card:"#14532d",text:"#f0fdf4",
        muted:"#bbf7d0",accent:"#15803d",border:"#166534"
    },

    Lavender:{
        bg:"#eee8ff",card:"#ffffff",text:"#39265d",
        muted:"#66578b",accent:"#7c3aed",border:"#d8b4fe"
    },

    AMOLED:{
        bg:"#000000",card:"#151515",text:"#ffffff",
        muted:"#b3b3b3",accent:"#6366f1",border:"#333333"
    },

    Sunset:{
        bg:"#431407",card:"#7c2d12",text:"#fff7ed",
        muted:"#fed7aa",accent:"#c2410c",border:"#9a3412"
    },

    Rose:{
        bg:"#fff1f2",card:"#ffffff",text:"#881337",
        muted:"#9f1239",accent:"#be185d",border:"#fecdd3"
    },

    Cyber:{
        bg:"#020617",card:"#0f172a",text:"#ecfeff",
        muted:"#94a3b8",accent:"#0e7490",border:"#155e75"
    },

    Vintage:{
        bg:"#eee4d2",card:"#faf5e9",text:"#44382a",
        muted:"#6b5b45",accent:"#78734d",border:"#d6c8ad"
    }
};

let theme = {...defaultTheme,...read("theme",{})};

function applyTheme() {
    const root = document.documentElement.style;

    ["bg","card","text","muted","accent","border"].forEach(key => {
        root.setProperty("--"+key,theme[key]);
    });

    root.setProperty("--radius",theme.radius+"px");
    root.setProperty("--size",theme.size+"px");
    root.setProperty("--font",theme.font);

    document.body.classList.toggle("no-animation",!theme.animations);

    document.body.style.backgroundImage = theme.image
        ? `linear-gradient(${theme.bg}bb,${theme.bg}bb),url("${theme.image}")`
        : "none";

    ["bg","card","text","accent","muted","border"].forEach(key => {
        $(key+"Color").value = theme[key];
    });

    $("fontStyle").value = theme.font;
    $("fontSize").value = theme.size;
    $("cornerRadius").value = theme.radius;
    $("fontSizeLabel").textContent = theme.size+"px";
    $("radiusLabel").textContent = theme.radius+"px";
    $("animationToggle").checked = theme.animations;
    renderBranding(read("name","Akshat"));
}

function changeTheme(key,value) {
    theme[key] = value;
    applyTheme();

    $("themeStatus").textContent = store("theme",theme)
        ? "Theme automatically saved."
        : "Theme applied, but browser storage is unavailable.";
}

function selectTheme(name) {
    theme = {...defaultTheme,...presets[name]};
    applyTheme();
    saveTheme();
}

function saveTheme() {
    $("themeStatus").textContent = store("theme",theme)
        ? "Your custom theme is saved!"
        : "Unable to save theme.";
}

function resetTheme() {
    theme = {...defaultTheme};
    applyTheme();
    saveTheme();
}

Object.entries(presets).forEach(([name,colors]) => {
    const style = {...defaultTheme,...colors};

    const button = document.createElement("button");
    button.className = "theme-card";
    button.textContent = name;
    button.style.background = style.bg;
    button.style.color = style.text;
    button.style.borderBottom = "6px solid "+style.accent;

    button.onclick = () => selectTheme(name);

    $("themePresets").appendChild(button);
});

[
    "#6366f1","#2563eb","#dc2626","#16a34a",
    "#9333ea","#db2777","#0891b2","#ea580c",
    "#475569","#a16207"
].forEach(color => {
    const button = document.createElement("button");
    button.className = "swatch";
    button.style.background = color;
    button.title = color;
    button.setAttribute("aria-label","Set accent to "+color);
    button.onclick = () => changeTheme("accent",color);
    $("accentSwatches").appendChild(button);
});

function uploadBackground(event) {
    const file = event.target.files[0];

    if(!file) return;

    if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
        return notify("Select a PNG, JPEG, WebP or GIF image.");
    }

    if(file.size > 1500000) {
        return notify("Choose an image smaller than 1.5 MB.");
    }

    const reader = new FileReader();

    reader.onload = () => changeTheme("image",reader.result);
    reader.onerror = () => notify("Could not read the image.");
    reader.readAsDataURL(file);
    event.target.value = "";
}

applyTheme();

// PROFILE & PERSONALIZED BRANDING

function profileBrand(name) {
    const display = String(name || "").trim().slice(0,60) || "Akshat";
    // Unicode letters and numbers support names in different languages.
    // The brand is a local display name, never a URL or new domain.
    const clean = display.normalize("NFKC").toLowerCase()
        .replace(/[^\p{L}\p{N}\p{M}]+/gu,"");
    const base = Array.from(clean).slice(0,32).join("") || "akshat";
    const stem = base.endsWith("s") ? base : base + "s";
    const first = Array.from(display.normalize("NFKC")).find(c => /[\p{L}\p{N}]/u.test(c)) || "a";
    const initial = Array.from(first.toLowerCase())[0] + ".";
    return {display, stem, brand:stem+".ai", initial};
}

function renderBranding(name) {
    const {display, stem, brand, initial} = profileBrand(name);
    $("welcomeName").textContent = display;
    $("brandInitial").textContent = initial;
    $("brandName").textContent = stem;
    $("brandLogo").setAttribute("aria-label",brand+" dashboard");
    $("brandLogo").setAttribute("title",brand);
    ["brandAssistant","brandTheme","brandPreview","brandAbout","brandFooter"].forEach(id => {
        $(id).textContent = brand;
    });
    $("brandForName").textContent = display;
    document.title = brand + " | Your Personal Intelligence Workspace";

    // Personalize the browser favicon locally, without uploading the user's name.
    // Preserve the original square a. icon style using a safe lowercase initial and dot.
    const accent = /^#[0-9a-f]{6}$/i.test(theme.accent) ? theme.accent : defaultTheme.accent;
    const rgb = [1,3,5].map(i => parseInt(accent.slice(i,i+2),16)/255);
    const luminance = rgb.map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4)
        .reduce((sum,c,i) => sum+c*[.2126,.7152,.0722][i],0);
    const foreground = luminance > .179 ? "#101010" : "#ffffff";
    document.documentElement.style.setProperty("--brand-icon-text",foreground);
    const icon = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
        '<rect width="64" height="64" fill="'+accent+'"/>' +
        '<text x="32" y="45" text-anchor="middle" font-family="system-ui,sans-serif" font-size="38" font-weight="800" letter-spacing="-1" fill="'+foreground+'">'+initial+'</text></svg>';
    $("brandFavicon").setAttribute("type","image/svg+xml");
    $("brandFavicon").setAttribute("href","data:image/svg+xml,"+encodeURIComponent(icon));
}

function saveProfile() {
    const {display:name} = profileBrand($("profileName").value);
    const saved = store("name",name);
    $("profileName").value = name;
    renderBranding(name);
    $("settingsStatus").textContent = saved ? "Profile and branding saved!" : "Profile changed for this session only.";
}

$("profileName").value = profileBrand(read("name","Akshat")).display;
$("profileName").addEventListener("keydown",event => {
    if (event.key === "Enter") saveProfile();
});

// Existing profile is already applied by applyTheme() above.

// BACKUP

const backupKeys = [
    "name","theme","notes","noteDraft","tasks",
    "chat","questions","quizTotal","editor"
];

function exportData() {
    const data = {};

    backupKeys.forEach(key => {
        data[key] = read(key,null);
    });

    downloadFile(
        "akshats-ai-backup.json",
        JSON.stringify(data,null,2),
        "application/json"
    );
}

function importData(event) {
    const file = event.target.files[0];

    if(!file) return;

    if(file.size > 5000000) {
        return notify("Backup file is too large.");
    }

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const data = JSON.parse(reader.result);

            if(!data || typeof data !== "object" || Array.isArray(data)) {
                throw new Error("Invalid backup");
            }

            if(data.notes != null && (!Array.isArray(data.notes) ||
                !data.notes.every(n => n && typeof n.title==="string" &&
                    typeof n.text==="string"))) {
                throw new Error("Invalid notes");
            }

            if(data.tasks != null && (!Array.isArray(data.tasks) ||
                !data.tasks.every(t => t && typeof t.text==="string"))) {
                throw new Error("Invalid tasks");
            }

            if(data.chat != null && (!Array.isArray(data.chat) ||
                !data.chat.every(m => m && typeof m.text==="string"))) {
                throw new Error("Invalid chat");
            }

            if(data.noteDraft != null && (typeof data.noteDraft !== "object" || Array.isArray(data.noteDraft) ||
                typeof data.noteDraft.title !== "string" || typeof data.noteDraft.text !== "string")) {
                throw new Error("Invalid note draft");
            }

            if(data.theme != null) {
                if (typeof data.theme !== "object" || Array.isArray(data.theme)) throw new Error("Invalid theme");
                const clean = {...defaultTheme};

                ["bg","card","text","muted","accent","border"].forEach(k => {
                    if(/^#[0-9a-f]{6}$/i.test(data.theme[k])) {
                        clean[k] = data.theme[k];
                    }
                });

                clean.radius = Math.max(0,Math.min(35,Number(data.theme.radius)||0));
                clean.size = Math.max(12,Math.min(22,Number(data.theme.size)||15));
                clean.animations = data.theme.animations !== false;

                const fonts = Array.from($("fontStyle").options).map(o=>o.value);
                if(fonts.includes(data.theme.font)) clean.font=data.theme.font;

                if(typeof data.theme.image==="string" &&
                    /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(data.theme.image)) {
                    clean.image=data.theme.image;
                }

                data.theme=clean;
            }

            if(typeof data.name !== "string") delete data.name;
            if(typeof data.editor !== "string") delete data.editor;

            ["questions","quizTotal"].forEach(k=>{
                if(!Number.isFinite(data[k]) || data[k]<0) delete data[k];
            });

            if(!confirm("Import this backup and replace matching local data?")) return;

            let success = true;

            backupKeys.forEach(key => {
                if(data[key] !== null && data[key] !== undefined) {
                    if(!store(key,data[key])) success = false;
                }
            });

            if(!success) {
                notify("Some data could not be imported because of browser storage limits. Export your current data before reloading.");
                return;
            }

            location.reload();

        } catch {
            notify("Invalid backup file.");
        }
    };

    reader.onerror = () => notify("Could not read the backup file.");
    reader.readAsText(file);
}

function resetData() {
    if(!confirm("Delete all akshats.ai notes, tasks, settings and progress from this browser?")) return;

    try {
        backupKeys.forEach(key => localStorage.removeItem(PREFIX+key));
        location.reload();
    } catch {
        notify("Browser storage could not be accessed.");
    }
}

// DASHBOARD STATISTICS

function updateDashboard() {
    $("dashTasks").textContent = tasks.filter(t=>t.done).length;
    $("dashQuestions").textContent = read("questions",0);
    $("dashScore").textContent = read("quizTotal",0);
}

renderTasks();
updateDashboard();


// Register the PWA in the actual app (not inside the sandboxed code example).
go("dashboard");
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("./sw.js").catch(error => {
        console.warn("Offline installation unavailable:", error);
    });
}
