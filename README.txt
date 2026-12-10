Tekk Connect  -  Shashikant's portfolio and Tekk  notes
=================================================

OPEN IT
  Double-click index.html. It works offline. No install, no build.

FOLDER MAP
  index.html            page shell (rarely edited)
  404.html              "page not found" page
  privacy.html          Privacy Policy      (replace the placeholder email)
  terms.html            Terms of Use        (replace the placeholder email)
  css/style.css         all styling, colors and animations
  js/data.js            YOUR CONTENT: name, links, projects, notes   <-- edit this
  js/app.js             site logic (routing, filters, login, comments)
  js/firebase-config.js paste Firebase keys here to enable real Google login
  firestore.rules       security rules to paste into Firebase
  images/               project screenshots (smart-bridge.png is already here)
  robots.txt, sitemap.xml   for search engines (update the web address)

ADD A PROJECT / NOTE
  Open js/data.js. The instructions are at the top of that file.
  Copy a block, change the text, save, refresh the browser.

CHANGE YOUR DETAILS
  js/data.js -> window.SITE: email, github, linkedin, bio, skills.
  Replace Shashikant.dev@example.com in privacy.html and terms.html too.

TURN ON REAL GOOGLE LOGIN (optional, free)
  Follow the steps at the top of js/firebase-config.js, then paste
  firestore.rules into Firebase. Until then the site uses a demo login
  that is saved only in your own browser.
  Google login does not work from a double-clicked file. Test on
  http://localhost:  open a terminal in this folder and run
      python -m http.server 8000
  then visit http://localhost:8000

PUBLISH FREE ON GITHUB PAGES
  1. Create a GitHub repository (e.g. Tekk -connect) and upload ALL files and
     folders from this folder (not the folder itself).
  2. Repository Settings -> Pages -> Deploy from branch -> main -> / (root).
  3. Your site appears at https://YOUR-USERNAME.github.io/Tekk -connect/
  4. Put that address in js/data.js (url), robots.txt and sitemap.xml.

OPTIONAL LATER
  - Resume button: add resume.pdf next to index.html, then set resume: "resume.pdf" in data.js.
  - Contact form delivery: set formEndpoint in data.js to a Formspree link.
