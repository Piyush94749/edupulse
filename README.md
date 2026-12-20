# EDUPULSE – Your Free Exam Preparation Hub

**Your Goals. Your Pace. Your Success.**

EDUPULSE is a free online platform that helps students prepare for school examinations and for the IOE and CEE entrance tests. It brings together practice questions, mock tests, sample papers, chapter-wise exercises, quick revision and performance analysis.

Created by Class 11 Science students of **Model Secondary School, Janakpurdham, Dhanusha, Nepal**:

1. Piyush Jha
2. Himanshu Yadav
3. Rishant Jha
4. Dhiraj Mahoto

---

## What is inside

| Category | Subjects | Questions |
|---|---|---|
| Class 11 (+2) | Physics, Chemistry, Mathematics, Biology, English | 308 |
| Class 12 (+2) | Physics, Chemistry, Mathematics, Biology, English | 292 |
| IOE Entrance | Physics, Chemistry, Mathematics, English | 231 |
| CEE Entrance | Physics, Chemistry, Biology, English | 226 |

Every subject bank has at least 50 MCQs, **1,057 in total** (`data/manifest.js` holds the exact counts). Each question has four options, a correct answer, an explanation, a chapter or topic and a difficulty level.

Each category has these eight tools:

1. **Mock Tests.** Timed tests that cover all subjects, in three lengths, with optional negative marking.
2. **Sample Papers.** Two papers per subject and two full model papers per category. Each paper has instructions, sections and a marking scheme. You can attempt a paper online, print it, or save it as a PDF.
3. **PYQ-style Practice.** Original questions written in the pattern of past exams.
4. **Chapter-wise Practice.** Shows the answer and explanation straight after each question.
5. **Subject-wise Tests.** Timed tests of 15, 25 or 40 questions.
6. **Quick Revision.** Formulas, definitions, key concepts, reactions, short notes, diagrams, frequently tested topics and last-minute points.
7. **Important Questions.** High-yield medium and hard questions grouped by topic.
8. **Daily Practice.** Ten new mixed questions each day, with a day-streak counter.

The exam portal shows one question at a time. It has Previous and Next buttons, a question palette, marking for review, and counts of answered, unanswered and marked questions. It also has a countdown timer that submits the test automatically when time runs out. Questions and options are shuffled every time while the answer key stays correct. After a test you get a result page and a full answer review.

Results, saved questions, test progress and the daily streak are stored in the browser with `localStorage`. There is no backend, no login and no database.

### About the questions

All questions are **original practice questions** written for EDUPULSE. Questions tagged "PYQ-style" follow the pattern of past examinations. **They are not official previous-year questions**, and the site says so wherever they appear. Numerical questions are calculated from their formulas, so their answer keys are exact.

---

## Project structure

```
EDUPULSE/
├── index.html            Main page (the whole site runs from this file)
├── 404.html              Sends unknown URLs back to the home page
├── .nojekyll             Tells GitHub Pages to serve files as they are
├── assets/
│   ├── css/style.css     All styling
│   ├── js/core.js        Settings, icons, storage, data loading
│   ├── js/engine.js      Exam system: timer, scoring, results, review
│   ├── js/views.js       All pages
│   ├── js/papers.js      Sample paper builder
│   ├── js/revision.js    Quick-revision notes and diagrams
│   ├── js/app.js         Page router
│   └── images/           Logo, favicon, hero graphic (SVG)
├── data/
│   ├── manifest.js       Question counts
│   ├── class11/  class12/  ioe/  cee/
│   │   └── <subject>.js and <subject>.json   Question banks
└── tools/                Only used on your own computer (not needed online)
    ├── build.js          Builds /data from tools/content
    ├── content/          Question source files
    ├── e2e.js            Automated browser test
    └── shots.js          Takes layout screenshots
```

---

## Run it on your computer

**Option 1 (simplest):** double-click `index.html`. It opens in your browser and everything works, including tests, papers and revision. No internet or server is needed.

**Option 2 (local web server):** if you have Python installed, run this inside the EDUPULSE folder:

```
python -m http.server 8000
```

Then open http://localhost:8000.

### Editing questions (optional)

The files in `data/` are generated. To change a question:

1. Install Node.js from https://nodejs.org.
2. Edit the subject file in `tools/content/` (for example `tools/content/physics.js`).
3. Run `node tools/build.js`. The script checks every question: four different options, an explanation, a difficulty level, no duplicates and at least 50 questions per subject. It then rewrites `data/`.
4. Optional: run `node tools/e2e.js` to test every page and the exam system in headless Edge or Chrome.

---

## Step 1: Put the project on GitHub

### 1.1 Create a GitHub account
1. Go to https://github.com and click **Sign up**.
2. Enter your email address, a password and a username, then verify your email.

### 1.2 Create a public repository called `edupulse`
1. After signing in, click **+** at the top right, then **New repository**.
2. In **Repository name**, type `edupulse`.
3. Choose **Public**.
4. Leave "Add a README file" **unticked**, because the project already has one.
5. Click **Create repository**.

### 1.3 Upload the project files

**Method A: in the browser (no software needed)**
1. On the new repository page, click **uploading an existing file**.
2. Open the EDUPULSE folder on your computer and select **everything inside it**: `index.html`, `404.html`, `.nojekyll`, `README.md` and the `assets`, `data` and `tools` folders. Drag them into the browser window. Upload the contents of the folder, not the EDUPULSE folder itself, so that `index.html` ends up at the top level of the repository.
3. Wait until every file is listed, write a message such as "First version of EDUPULSE", then click **Commit changes**.
4. Check the repository page. `index.html` should appear in the main list, next to the `assets` and `data` folders.

If your file explorer hides `.nojekyll` and it does not get uploaded, the site still works. This project has no files that GitHub Pages would skip.

**Method B: with Git**

Install Git from https://git-scm.com if you do not have it. Then run these commands inside the EDUPULSE folder, replacing `YOUR-USERNAME` with your GitHub username:

```
git init -b main
git add .
git commit -m "First version of EDUPULSE"
git remote add origin https://github.com/YOUR-USERNAME/edupulse.git
git branch -M main
git push -u origin main
```

When Git asks you to sign in, use your browser login or a personal access token (GitHub → Settings → Developer settings → Personal access tokens).

---

## Step 2: Publish free with GitHub Pages

1. Open your `edupulse` repository on GitHub and click **Settings** (the tab at the top of the repository).
2. In the left menu, click **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Under **Branch**, choose `main` and the folder `/ (root)`, then click **Save**.
5. Wait one or two minutes, then refresh the Pages settings page. A box appears saying **Your site is live at** `https://YOUR-USERNAME.github.io/edupulse/`. Click **Visit site**.
6. Share that address with anyone. It works on phones, tablets and computers.

GitHub Pages is free for public repositories. No credit card is needed.

If the page shows a 404 error at first, wait another minute and refresh. The first publish can take a little longer.

---

## Step 3: Update the site later

GitHub Pages republishes the site automatically every time you change a file in the repository. The update usually appears within one or two minutes.

**In the browser:**
1. Open the repository on GitHub and go to the folder that contains the file.
2. To edit one file, open it, click the pencil icon, make the change and click **Commit changes**.
3. To replace files, click **Add file → Upload files**, drag in the changed files (keeping the same folder) and click **Commit changes**. Files with the same name are replaced.
4. If you changed questions in `tools/content/`, run `node tools/build.js` on your computer first, then upload the changed files in `data/` as well.

**With Git:**
```
git add .
git commit -m "Describe what you changed"
git push
```

To watch an update go live, open the **Actions** tab of the repository. A green tick next to "pages build and deployment" means the new version is published. If the old version still shows, press Ctrl + F5 to refresh without the browser cache.

---

## Technical notes

- Plain HTML, CSS and JavaScript. No frameworks, no build step, no external fonts or CDNs. The site works offline once it has loaded.
- All file paths are relative, so the same files work when opened directly from disk and under the GitHub Pages address `https://YOUR-USERNAME.github.io/edupulse/`.
- Pages use hash URLs (`#/cat/ioe/mock`). Refreshing any page or opening a shared link always works on GitHub Pages. `404.html` sends any mistyped address back to the home page.
- Question banks are JavaScript files loaded on demand, one subject at a time, so the home page loads quickly. JSON copies are included for reuse.
- No admin panel is included. A secure admin panel needs a server to check passwords, and a password stored in front-end JavaScript can be read by anyone. Teachers should change questions by editing `tools/content/` and uploading the result to GitHub, which is protected by your GitHub login.

© EDUPULSE · Model Secondary School, Janakpurdham, Dhanusha, Nepal
