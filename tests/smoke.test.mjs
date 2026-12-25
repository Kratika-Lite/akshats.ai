import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const source = fs.readFileSync(path.join(root, "app.js"), "utf8");
assert.deepEqual([...html.matchAll(/<script\b[^>]*>/gi)].map(m => m[0]), ['<script src="./app.js">']);
assert.match(html, /sandbox="allow-scripts"/);
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length);

class Element {
    constructor(tag = "div") {
        this.tagName = tag.toUpperCase();
        this.children = [];
        this.style = {setProperty(k, v) { this[k] = v; }};
        this.value = "";
        this.textContent = "";
        this.listeners = {};
        this.classes = new Set();
        this.classList = {
            add: k => this.classes.add(k),
            remove: k => this.classes.delete(k),
            toggle: (k, flag = !this.classes.has(k)) => {
                if (flag) this.classes.add(k); else this.classes.delete(k);
                return flag;
            }
        };
        this.attrs = {};
    }
    setAttribute(k, v) { this.attrs[k] = v; }
    getAttribute(k) { return this.attrs[k]; }
    append(...nodes) {
        this.children.push(...nodes);
        if (this.tagName === "SELECT" && this.children.length && !this.value)
            this.value = String(this.children[0].value);
    }
    appendChild(n) { this.append(n); return n; }
    replaceChildren(...nodes) { this.children = []; if (this.tagName === "SELECT") this.value = ""; this.append(...nodes); }
    addEventListener(k, fn) { this.listeners[k] = fn; }
    scrollIntoView() {}
    click() { this.onclick?.(); }
    get options() { return this.children; }
    get selectedOptions() { return this.children.filter(n => String(n.value) === String(this.value)); }
}
const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
for (const match of html.matchAll(/<select\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) {
    const select = elements[match[1]];
    select.tagName = "SELECT";
    for (const o of match[2].matchAll(/<option([^>]*)>([^<]*)<\/option>/g)) {
        const option = new Element("option");
        option.textContent = o[2];
        option.value = o[1].match(/value="([^"]*)"/)?.[1] ?? o[2];
        select.append(option);
        if (o[1].includes("selected")) select.value = option.value;
    }
}
for (const match of html.matchAll(/<input[^>]*\bid="([^"]+)"[^>]*>/g)) {
    elements[match[1]].value = match[0].match(/\bvalue="([^"]*)"/)?.[1] ?? "";
}
const pages = [...html.matchAll(/<section class="page(?: active)?" id="([^"]+)"/g)].map(m => elements[m[1]]);
const nav = [...html.matchAll(/<button onclick="(go\('[^']+'\))">/g)].map(m => {
    const e = new Element("button"); e.setAttribute("onclick", m[1]); return e;
});
let store = new Map(), alerts = [], opened = [], copied = [], downloads = [], registered = [];
let reloaded = false;
const ctx = vm.createContext({
    console, document: {
        getElementById: id => elements[id] ?? null,
        createElement: tag => { const e = new Element(tag); if(tag === "a") e.onclick = () => downloads.push(e.download); return e; },
        querySelectorAll: q => q === ".page" ? pages : q === "aside button" ? nav : [],
        body: new Element(), documentElement: new Element()
    },
    localStorage: {getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k)},
    window: {open: url => opened.push(url), scrollTo() {}},
    location: {protocol: "https:", hostname: "example.com", reload: () => {reloaded = true;}},
    navigator: {clipboard: {writeText: async text => copied.push(text)}, serviceWorker: {register: async url => registered.push(url)}},
    alert: x => alerts.push(x), confirm: () => true, prompt: (message, value) => copied.push(value),
    URL: {createObjectURL: () => "blob:test", revokeObjectURL() {}}, Blob,
    FileReader: class {
        readAsText(file) { this.result = file.text; this.onload?.(); }
        readAsDataURL(file) { this.result = file.data; this.onload?.(); }
    },
    setTimeout: fn => fn(), setInterval: () => 1, clearInterval() {}
});
const run = code => vm.runInContext(code, ctx);
run(source);
const el = id => elements[id];
const val = (id, value) => {el(id).value = value;};
const click = (fn) => run(fn);
const persisted = key => JSON.parse(store.get("akshatsAI_" + key));
assert.equal(el("toolGrid").children.length, 14);
assert.equal(el("welcomeName").textContent, "Akshat");
assert.equal(el("brandInitial").textContent,"a.");
assert.equal(el("brandName").textContent,"akshats");
assert.match(run("document.title"),/^akshats\.ai/);
assert.match(el("brandFavicon").getAttribute("href"),/^data:image\/svg\+xml,/);
assert.match(decodeURIComponent(el("brandFavicon").getAttribute("href")),/>a\.<\/text>/);
for (const page of [...html.matchAll(/<section class="page(?: active)?" id="([^"]+)"/g)].map(m => m[1])) {
    run(`go("${page}")`);
    assert(el(page).classes.has("active"), page);
}
val("toolSearch", "calculator"); click("filterTools()"); assert.equal(el("toolGrid").children.length, 1);
click("quickAsk('What is DNS?')"); assert.match(el("chat").children.at(-1).textContent, /Domain Name System/);
assert.equal(el("dashQuestions").textContent, 1);
assert.equal(run("getAnswer('6 * 7')"), "Answer: 42");
click("clearChat()"); assert.equal(el("chat").children.length, 1);
val("homeQuestion", "What is gravity?"); click("homeworkHelp()"); assert.match(el("homeResult").textContent, /attractive force/);
click("onlineHomework()"); await Promise.resolve(); assert.equal(opened.at(-1), "https://chatgpt.com/"); assert.match(copied.at(-1), /Class 6/);
for(const language of el("codingLanguage").options) {
    val("codingLanguage",language.value); click("loadLessons()"); assert(el("lessonCode").textContent.length > 0, language.value);
}
val("editor", "<h1>Test</h1><script>console.log('ok')</script>"); click("runCode()"); assert.equal(el("preview").srcdoc,el("editor").value);
click("saveCode()"); assert.equal(persisted("editor"), el("editor").value);
click("downloadCode()"); assert.equal(downloads.at(-1), "index.html");
click("resetEditor()"); assert.match(el("editor").value, /Hello Akshat/);
val("topicSearch","gravity"); click("renderTopics()"); assert.equal(el("topicGrid").children.length,1); el("topicGrid").children[0].click(); assert.match(el("topicResult").textContent, /Gravity/);
val("cyberTopic","DNS"); click("showCyber()"); assert.match(el("cyberTask").textContent,/nslookup/);
val("writingTopic","Trees"); click("generateWriting()"); assert.match(el("writingResult").textContent,/Trees/);
val("analyzeText","one two three"); click("analyzeWriting()"); assert.match(el("writingStats").textContent,/Words: 3/);
val("num1","12"); val("num2","8"); val("operation","*"); click("calculate()"); assert.match(el("mathResult").textContent,/96/);
val("operation","/"); val("num2","0"); click("calculate()"); assert.match(el("mathResult").textContent,/Undefined/);
val("noteTitle","Smoke Note"); val("noteText","Saved note"); click("saveNote()"); assert.equal(persisted("notes")[0].text,"Saved note");
click("newNote()"); el("noteList").children[0].children[1].click(); assert.equal(el("noteText").value,"Saved note"); click("downloadNotes()"); assert.equal(downloads.at(-1),"akshats-notes.txt");
el("noteList").children[0].children[2].click(); assert.equal(persisted("notes").length,0);
val("taskInput","Homework"); click("addTask()"); assert.equal(persisted("tasks").length,1);
const check=el("taskList").children[0].children[0]; check.checked = true; check.onchange();
assert.equal(el("dashTasks").textContent,1);
el("taskList").children[0].children[2].click(); assert.equal(persisted("tasks").length,0);
for (const category of el("quizCategory").options) {
    val("quizCategory",category.value); click("startQuiz()"); assert(el("quizOptions").children.length > 0);
    while(run("quizIndex < quizQuestions.length")) {
        el("quizOptions").children[run("quizQuestions[quizIndex][3]")].click();
        click("nextQuiz()");
        if(el("quizPosition").textContent === "Quiz complete") break;
    }
    assert.equal(el("quizPosition").textContent,"Quiz complete");
}
click("setMinutes(5)"); assert.equal(el("timerDisplay").textContent,"05:00");
click("startTimer()"); assert.match(el("timerStatus").textContent,/running/); click("pauseTimer()"); assert.equal(el("timerStatus").textContent,"Paused");
click("selectTheme('Snow')"); assert.equal(persisted("theme").bg,"#f1f5f9");
click("changeTheme('radius',10)"); assert.equal(persisted("theme").radius,10);
click("resetTheme()"); assert.equal(persisted("theme").bg,"#090d1a");
val("profileName","Kratika"); click("saveProfile()"); assert.equal(el("welcomeName").textContent,"Kratika"); assert.equal(persisted("name"),"Kratika");
assert.equal(el("brandInitial").textContent,"k.");
assert.equal(el("brandName").textContent,"kratikas");
for (const id of ["brandAssistant","brandTheme","brandPreview","brandAbout","brandFooter"]) assert.equal(el(id).textContent,"kratikas.ai");
assert.equal(el("brandForName").textContent,"Kratika");
assert.match(run("document.title"),/^kratikas\.ai/);
assert.match(decodeURIComponent(el("brandFavicon").getAttribute("href")),/>k\.<\/text>/);
click("changeTheme('accent','#ff0000')");
assert.match(decodeURIComponent(el("brandFavicon").getAttribute("href")),/#ff0000/);
assert.equal(el("brandName").textContent,"kratikas");
val("profileName","अक्षत"); click("saveProfile()"); assert.equal(el("brandInitial").textContent,"अ.");
assert.match(el("brandName").textContent,/अक्षत/);
val("profileName","<script>alert(1)</script>"); click("saveProfile()");
assert(!el("brandName").textContent.includes("<"));
assert(!decodeURIComponent(el("brandFavicon").getAttribute("href")).includes("<script>"));
val("profileName","  "); click("saveProfile()"); assert.equal(el("brandName").textContent,"akshats");
val("profileName","Kratika"); click("saveProfile()");
store.set("akshatsAI_name",JSON.stringify("Zian")); click('renderBranding(read("name","Akshat"))');
assert.equal(el("brandInitial").textContent,"z.");
assert.equal(el("brandName").textContent,"zians");
click("exportData()"); assert.equal(downloads.at(-1),"akshats-ai-backup.json");
run('importData({target:{files:[{size:100,text:JSON.stringify({name:"Imported"})}]}})'); assert.equal(persisted("name"),"Imported"); assert(reloaded);
reloaded = false;
run('importData({target:{files:[{size:100,text:JSON.stringify({notes:false})}]}})'); assert.equal(reloaded,false); assert.match(alerts.at(-1),/Invalid backup/);
click("resetData()"); assert.equal(store.size,0); assert(reloaded);
assert.deepEqual(registered,["./sw.js"]);
console.log("PASS: all 15 routes, assistant, homework, 9 coding languages, playground, topics, cyber, writing, calculator, notes, tasks, all quiz categories, timer, theme, profile, backup, reset and service worker registration (simulated DOM).");
