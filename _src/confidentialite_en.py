# English privacy policies of each AYNEHA Android app and web tool.
# Same content as confidentialite.py (French), which remains the reference text.
# Designer and creator: Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Each entry produces  en/confidentialite-<id>.html

MAJ = "9 November 2026"

CHILDREN = ("Use by children",
            "Since no personal data is collected, the app can be used without particular risk by young people, for example at school.")
import ouvertures as COMPTEUR

CHANGES = ("Changes",
           "This policy may be updated if the app changes. The version in force is always the one published on this page, with its update date.")
NO_TRACKING = ("No account, no tracking",
               "No account to create. No audience analytics, no advertising tracker, no advertising.")


def libre(nom, code=""):
    t = (f"{nom} is free software, developed by MAIGUS with the help of artificial intelligence tools "
         "(Claude, Anthropic). Code under the GNU GPL v3 or later, fonts under the SIL Open Font License 1.1, "
         "logos and images under CC BY-SA 4.0.")
    if code:
        t += f" Source code: {code}"
    return ("Free software", t)


ANDROID = [
    {
        "id": "ayneha-school", "maj": "1 November 2026", "nom": "AYNEHA School", "type": "Android app",
        "intro": "AYNEHA School is an app to learn to read and write AYNEHA. This page explains what it does, and above all what it does not do, with your information.",
        "sections": [
            ("No data collected", "Everything works on your device, offline. Your quiz answers, tracings and Workshop texts are not sent anywhere."),
            ("What stays on your device", "Your best scores, your settings (theme, text size) and, if you enter one, your nickname for shared images. Uninstalling the app erases them."),
            ("Sharing as an image", "When you share a text, the app creates a temporary image, passed only to the app you choose (WhatsApp, for example). It is neither kept nor sent anywhere else."),
            ("Updates from ayneha.org", "Only when you pull the home screen banner down, the app reads a small file on ayneha.org that gives the latest version. If a newer version exists, it can be downloaded from ayneha.org; its fingerprint is checked and you confirm the installation yourself. No personal data is sent."),
            ("Permissions", "Internet and app installation, only for updates from ayneha.org. No access to contacts, location or camera. Everything else works offline."),
            NO_TRACKING, CHILDREN, CHANGES,
        ],
    },
    {
        "id": "ayneha-words", "maj": "24 December 2026", "nom": "AYNEHA Words", "type": "Android app",
        "intro": "AYNEHA Words offers two Songhay word games in AYNEHA.",
        "sections": [
            ("No data collected", "The games work on your device, offline. Your answers and scores are not sent anywhere."),
            ("What stays on your device", "Your settings (theme, timestamp), your trophies, your best scores and, if you enter one, your nickname for shared images. Uninstalling the app erases them."),
            ("Sharing as an image", "When you share a trophy or a grid, the image is created on your phone and passed only to the app you choose."),
            ("Updates from ayneha.org", "Only when you pull the home screen banner down, the app reads a small file on ayneha.org that gives the latest version. If a newer version exists, it can be downloaded; its fingerprint is checked and you confirm the installation yourself. No personal data is sent."),
            ("Permissions", "Internet and app installation, only for updates from ayneha.org. No access to contacts, location or camera. Everything else works offline."),
            NO_TRACKING, CHILDREN, CHANGES,
            libre("AYNEHA Words", "https://github.com/maigus223/ayneha-words"),
        ],
    },
    {
        "id": "ayneha-editor", "maj": "24 December 2026", "nom": "AYNEHA Editor", "type": "Android app",
        "intro": "AYNEHA Editor is a document editor in AYNEHA that works entirely on your phone.",
        "sections": [
            ("No data collected", "The app has no Internet access. Your documents are not sent anywhere."),
            ("What stays on your device", "Your documents, the automatic backups, your settings and, if you enter one, your name or nickname for the footer. Uninstalling the app erases them: to keep a document, save it or export it."),
            ("Exports and sharing", "A document leaves the app only when you save, export or copy it yourself."),
            ("Permissions", "The app asks for no phone permissions: no Internet, no contacts, no location, no camera."),
            NO_TRACKING, CHILDREN, CHANGES,
            ("Free software", "AYNEHA Editor is free software, developed by MAIGUS with the help of artificial intelligence tools (Claude, Anthropic). Code under the GNU GPL v3 or later, AYNEHA font under the SIL Open Font License 1.1. Included libraries: Quill (BSD-3-Clause) and html-to-image (MIT). The AYNEHA name, logos and visual identity are not covered by the GPL. Source code: https://github.com/maigus223/ayneha-editor"),
        ],
    },
    {
        "id": "ayneha-home", "maj": "1 November 2026", "nom": "AYNEHA Home", "type": "Android app",
        "intro": "AYNEHA Home keeps the AYNEHA website on your phone, even offline.",
        "sections": [
            ("No data collected", "The app displays the content of the AYNEHA website. It does not collect, store or send any personal data."),
            ("Internet connection", "When a connection is available, the app checks the AYNEHA website (hosted by GitHub Pages) for a new version of the content, then downloads it. As with any website visit, the host may record technical connection information, such as the IP address."),
            ("Images", "When you save an image created on the website (card, AYNEHA text), it goes to your pictures, in the Pictures/AYNEHA folder. When you share it, it is sent only to the app you choose."),
            ("Links and downloads", "Links to WhatsApp, e-mail or other websites, and files to download (PDF, font, apps), open in the matching app on your phone or in your browser."),
            ("Updates from ayneha.org", "When you pull the screen down, the app also reads a small file on ayneha.org that gives its latest version. If a newer version exists, a window offers it to you; it is downloaded from ayneha.org, its fingerprint is checked and you confirm the installation yourself. No personal data is sent."),
            ("Permissions", "Internet and network state, to update the content and check the app version; app installation, only to install an update after your confirmation."),
            NO_TRACKING, CHILDREN, CHANGES,
        ],
    },
    {
        "id": "ayneha-keyboard", "maj": "1 November 2026", "nom": "AYNEHA Keyboard", "type": "Android app",
        "intro": "AYNEHA Keyboard is a keyboard to write AYNEHA on your phone. Android shows a general warning for any installed keyboard: here is what this one actually does.",
        "sections": [
            ("No keystrokes recorded", "No keystroke and no text typed or composed is recorded, sent or shared. The keyboard works entirely on your device, with no account and no server."),
            ("Sharing as an image", "The Share button creates a temporary image of your text, passed only to the app you choose. It is neither kept nor sent anywhere else."),
            ("What stays on your device", "Your settings: vibration, and the timestamp and nickname shown on shared images."),
            ("Updates from ayneha.org", "The keyboard itself never uses the internet. Only the app's main screen contacts ayneha.org, and only when you pull it down, to read a small file that gives the latest version. If a newer version exists, it can be downloaded from ayneha.org; its fingerprint is checked and you confirm the installation yourself. Nothing you type is sent."),
            ("Permissions", "Vibration, for touch feedback; internet and app installation, only for updates from ayneha.org, from the main screen. No access to contacts, location or files."),
            NO_TRACKING, CHANGES,
        ],
    },
    {
        "id": "ayneha-calc", "maj": "1 November 2026", "nom": "AYNEHA Calc", "type": "Android app",
        "intro": "AYNEHA Calc is a calculator in AYNEHA digits.",
        "sections": [
            ("No data collected", "Calculations are done on your device. They are neither recorded nor sent."),
            ("Updates from ayneha.org", "Only when you pull the top of the screen down, the app reads a small file on ayneha.org that gives the latest version. If a newer version exists, it can be downloaded from ayneha.org; its fingerprint is checked and you confirm the installation yourself. No calculation or personal data is sent."),
            ("Permissions", "Internet and app installation, only for updates from ayneha.org. Calculations work offline."),
            NO_TRACKING, CHILDREN, CHANGES,
        ],
    },
    {
        "id": "ayneha-horloge", "nom": "AYNEHA Horloge", "type": "Android app", "maj": "29 October 2026",
        "intro": "AYNEHA Horloge shows the time and the calendar in AYNEHA, with two home-screen widgets.",
        "sections": [
            ("No data collected", "The app reads your phone's time, date and time zone. Everything is calculated on the phone. Only your settings (start of the lunar month, location if you gave it) are kept on the phone."),
            ("Location (optional)", "The lunar day changes at sunset. By default, sunset is calculated for the main city of your time zone. If you tap the location button, the app asks for your approximate location: it is rounded, kept only on the phone and never sent."),
            ("Updates from ayneha.org", "Only when you pull the screen down, the app reads a small file on ayneha.org that gives the latest version. If a newer version exists, it can download it from ayneha.org; its fingerprint is checked and you confirm the installation yourself. No personal data is sent."),
            ("Permissions", "Exact alarms, to update the clock widget every minute; phone start-up, so that the widgets resume after a restart; approximate location, only if you tap the location button; internet and app installation, only for updates from ayneha.org. No access to contacts, photos or files."),
            NO_TRACKING, CHILDREN, CHANGES,
        ],
    },
    {
        "id": "ayneha-numconvert", "maj": "1 November 2026", "nom": "AYNEHA NumConvert", "type": "Android app",
        "intro": "AYNEHA NumConvert converts digits between six systems: AYNEHA, N'Ko, Adlam, Dogon NÈNÈ, Arabic (Eastern Arabic-Indic digits) and Western.",
        "sections": [
            ("No data collected", "The numbers you enter are neither recorded, sent nor shared. They disappear as soon as you leave or reset the app."),
            ("Updates from ayneha.org", "Only when you pull the screen down, the app reads a small file on ayneha.org that gives the latest version. If a newer version exists, it can be downloaded from ayneha.org; its fingerprint is checked and you confirm the installation yourself. The numbers you type and no personal data are sent."),
            ("Permissions", "Internet and app installation, only for updates from ayneha.org. No access to contacts, location, camera or files. Some fonts (Arabic and N'Ko) may be downloaded once by Google Play services, independently of the app, and then stay cached on your device."),
            NO_TRACKING, CHILDREN, CHANGES,
            libre("AYNEHA NumConvert", "https://github.com/maigus223/ayneha-numconvert"),
        ],
    },
    {
        "id": "ayneha-carnet", "maj": "1 November 2026", "nom": "AYNEHA Carnet", "type": "Android app",
        "intro": "AYNEHA Carnet is a notebook entirely in AYNEHA.",
        "sections": [
            ("Your notes stay with you", "Notes are stored only on your device. No account, no server: they are never sent anywhere else. Uninstalling the app erases them."),
            ("Sharing", "A note is only shared if you decide so, with the app you choose."),
            ("Updates from ayneha.org", "Only when you pull the notes list down, the app reads a small file on ayneha.org that gives the latest version. If a newer version exists, it can be downloaded from ayneha.org; its fingerprint is checked and you confirm the installation yourself. Your notes and what you type are never sent: the built-in keyboard never uses the internet."),
            ("Permissions", "Internet and app installation, only for updates from ayneha.org. No access to contacts, location or files."),
            NO_TRACKING, CHANGES,
        ],
    },
    {
        "id": "ayneha-margey", "maj": "3 November 2026", "nom": "Margey", "type": "Android app",
        "intro": "Margey is a messaging app, usable by everyone in AYNEHA, French or English, that works without Internet: nearby phones talk over Bluetooth and relay each other's messages.",
        "sections": [
            ("No data collected", "No account, no phone number, no server, no advertising, no tracker. Messages never go through the Internet: everything stays on the phones. Margey connects to the Internet for one thing only, when you ask: checking for a new version (see \"Updates\")."),
            ("Your identity", "At first launch, your phone creates your unique code by itself, offline. Only your nickname and this code are visible to the people you show them to (QR code). You can change your nickname at any time."),
            ("Your messages", "Messages are stored only on your phone and on your contact's phone. Private messages are encrypted end to end: only the recipient can read them."),
            ("Relaying (mesh network)", "Every phone with Margey automatically relays the messages of others to keep the network alive. A relayed private message stays encrypted: your phone carries it without being able to read it. If you turn Bluetooth off, you become unavailable until you turn it back on."),
            ("Rooms", "Messages in a room are public: every phone within range of the room can read them. They are deleted after the chosen duration, from 3 days minimum to 90 days maximum. A room holds 500 people at most."),
            ("Private groups", "You can only join a group by scanning its QR invitation code: show it only to the people you invite. Group messages are encrypted: only members can read them, other phones relay them without being able to read them. A group holds 100 people at most. Its messages are never deleted by themselves; only the emergency wipe or leaving the group removes them from your phone."),
            ("Permissions", "Bluetooth and nearby devices: find nearby phones, send and relay messages. Wi-Fi: direct link between compatible phones. Internet: only to check for an update on ayneha.org when you ask, and for the direct Wi-Fi link between phones. Install apps: install a downloaded update, always after you confirm. Location: required by Android on some phones for the Bluetooth search; Margey never records or sends your position. Camera: scan a QR code, only when you ask. Microphone: voice messages, only while recording. Notifications: alert you to a new message."),
            ("Sharing as an image", "The image of a message is created on your phone, only for the app you choose. Margey does not keep it and does not send it anywhere else."),
            ("Deleting your data", "You can erase everything at once with the emergency wipe, in the Settings. You can also choose automatic deletion of private chats. Uninstalling the app removes everything it contains."),
            ("Updates", "Pull the chat list down: Margey reads the latest version number on ayneha.org. If it is newer, you can download it; its fingerprint is checked, then Android asks you to confirm the installation. No personal data is sent, and nothing happens unless you pull the list."),
            CHANGES,
            ("Free software", "Margey is free software developed by MAIGUS with the help of artificial intelligence tools (Claude, Anthropic), based on the free project bitchat (GPL v3). Code under the GNU GPL v3 or later, AYNEHA font under the SIL Open Font License 1.1, logos, images and texts under CC BY-SA 4.0. Source code: https://github.com/maigus223/ayneha-margey"),
        ],
    },
]

WEB = [
    {
        "id": "site", "nom": "The AYNEHA website", "type": "Website",
        "intro": "This website presents the AYNEHA writing system and its tools.",
        "sections": [
            ("No data collected", "No cookies, no trackers, no audience measurement, no advertising."),
            ("No third-party services", "Fonts and scripts are hosted on the website itself: when displaying the pages, your browser does not contact any other service."),
            ("Hosting", "The website is hosted by GitHub Pages, which may record technical connection information (such as the IP address) to provide the service and keep it secure."),
            ("App and book downloads", "The files of the apps, books and printable documents are stored on GitHub. When you tap the Download button, the file comes from GitHub, which counts the total number of downloads (like any host, GitHub may also record technical connection information). This total is shown on the website; no tracker is used."),
            ("External links", "Links to other websites (Omniglot, social networks, Google Drive) lead to services that have their own rules."),
            CHANGES,
        ],
    },
    {
        "id": "transcripteur", "nom": "Transcriber", "type": "Web tool", "page": "convertisseur.html",
        "intro": "The transcriber writes in AYNEHA a Songhay text typed in Latin letters.",
        "sections": [
            ("Everything stays in your browser", "The transcription is done in your browser. Your text is not sent anywhere."),
            ("Memory of your last text", "So that you find it on your next visit, your last text is kept in your browser's storage, on your device only. “Clear all” deletes it."),
            ("Copy and image", "Copying goes through your device's clipboard; the image is created by your browser and saved in your downloads."),
            CHANGES,
        ],
    },
    {
        "id": "editeur", "nom": "AYNEHA Web Editor", "type": "Web tool", "page": "editeur.html",
        "intro": "AYNEHA Web Editor is a text editor for the AYNEHA script that works in the browser, even offline.",
        "sections": [
            ("Everything stays on your device", "Your documents are written and formatted in your browser. They are not sent anywhere: no account, no server, no tracker, no advertising."),
            ("Automatic backup", "Every 60 seconds, the editor keeps a copy of your open documents in your browser's storage, on your device only. Clearing the site's data in your browser deletes these copies."),
            ("Name in the footer", "The name or nickname you type in the “File” menu is kept in your browser's storage, on your device only, and appears only in your own documents."),
            ("Files, PDF and images", "“Save” creates a .ayneha file on your device. The PDF is created by your browser's print window, the image by your browser; they go to your downloads."),
            ("Working offline", "After the first visit, the editor's files are kept by your browser so it works without a connection. They contain no personal data."),
            CHANGES,
        ],
    },
    {
        "id": "dico", "nom": "AYNEHA Dico", "type": "Web tool", "page": "dico.html",
        "intro": "AYNEHA Dico is an AYNEHA, French and English dictionary that works in the browser, even offline.",
        "sections": [
            ("Everything stays on your device", "The words you search for are not sent anywhere: the search runs in your browser. No account, no server, no tracker, no advertising."),
            ("Chosen language", "The interface language (French or English) is kept in your browser's storage, on your device only."),
            ("Copy and share", "“Copy” puts the word in your clipboard. “Share” opens your phone's share window: you choose who to send it to."),
            ("Working offline", "After the first visit, the Dico's files are kept by your browser so it works without a connection. They contain no personal data."),
            CHANGES,
        ],
    },
    {
        "id": "clavier", "nom": "Keyboard", "type": "Web tool", "page": "clavier.html",
        "intro": "The online keyboard lets you write AYNEHA in the browser.",
        "sections": [
            ("Everything stays in your browser", "What you type is neither recorded nor sent. Leaving the page erases the text."),
            ("Copy and image", "Copying goes through your device's clipboard; the image is created by your browser and saved in your downloads."),
            CHANGES,
        ],
    },
    {
        "id": "calculatrice", "nom": "Calculator", "type": "Web tool", "page": "calculatrice.html",
        "intro": "The online calculator calculates in AYNEHA digits.",
        "sections": [
            ("Everything stays in your browser", "Calculations are done in your browser. They are neither recorded nor sent."),
            CHANGES,
        ],
    },
    {
        "id": "nombres", "nom": "Number converter", "type": "Web tool", "page": "nombres.html",
        "intro": "The converter shows a number in AYNEHA, N'Ko, Adlam, Dogon NÈNÈ, Arabic and Western digits.",
        "sections": [
            ("Everything stays in your browser", "The numbers you enter are neither recorded nor sent."),
            CHANGES,
        ],
    },
    {
        "id": "carte", "nom": "My AYNEHA card", "type": "Web tool", "page": "carte.html",
        "intro": "“My AYNEHA card” creates a card to share with a message written in AYNEHA, and lets you submit it to the website's gallery.",
        "sections": [
            ("Everything stays in your browser", "The card is drawn by your browser. Your message, translation and nickname are not sent anywhere unless you decide to share or submit the card."),
            ("Memory of your nickname", "To save you typing it again, your nickname is kept in your browser's storage, on your device only. Clear the field to delete it."),
            ("Sharing", "The Share button passes the image only to the app you choose (WhatsApp, for example). “Save the image” puts it in your downloads."),
            ("Submitting a card", "The “Submit by e-mail” button opens your email app with a message already filled in: template, text, translation and nickname. Nothing is sent unless you send it yourself. The message is received by AYNEHA, which uses it only to review the card and publish it in the gallery. Your email address is never published."),
            ("What is published", "An approved card is published in the gallery with its message, its translation and the nickname exactly as it was typed. To have a card removed from the gallery, simply ask at contact@ayneha.org."),
            CHANGES,
        ],
    },
    {
        "id": "quiz", "nom": "Quiz", "type": "Web tool", "page": "quiz.html",
        "intro": "The quizzes let you practise reading AYNEHA, right in the browser.",
        "sections": [
            ("Everything stays in your browser", "Your answers are neither recorded nor sent."),
            ("Best scores", "Your best score in each game is kept in your browser's storage, on your device only. Clearing the website's data in your browser deletes it."),
            CHANGES,
        ],
    },
    {
        "id": "horloge", "nom": "Clock and calendar", "type": "Web tool", "page": "horloge.html", "maj": "29 October 2026",
        "intro": "The clock shows the time and the calendar in AYNEHA.",
        "sections": [
            ("Everything stays in your browser", "The clock reads the time, date and time zone of your device. This information is not sent."),
            ("Location (optional)", "The lunar day changes at sunset. By default, sunset is calculated for the main city of your time zone. If you tap the location button, your browser asks for your approximate location: it is rounded, kept only in your browser and never sent."),
            CHANGES,
        ],
    },
]

# Opening counter of the web tools: these texts only appear when it is on (see ouvertures.py)
OPENINGS = ("Number of openings",
            "The website counts how many times this tool is opened, at most once a day per device. Only the name of the tool is sent, and only a number is kept: no cookies, no information about you. The date of your last opening stays on your device. This counter is hosted by Cloudflare, which may record technical connection information, like any host.")
if COMPTEUR.ADRESSE:
    for _c in WEB:
        if _c["id"] in COMPTEUR.OUTILS:
            _c["sections"].insert(-1, OPENINGS)
            _c["maj"] = "23 December 2026"
        elif _c["id"] == "site":
            _c["maj"] = "23 December 2026"
            _c["sections"][0] = ("No personal data collected", "No cookies, no trackers, no advertising. The website only counts how many times each online tool is opened: no cookies, no information about you is kept.")
            _c["sections"][1] = ("Outside services", "Fonts and scripts are hosted on the website itself. When you open an online tool, your browser only sends the name of that tool to our counter, at most once a day. This counter is hosted by Cloudflare, which may record technical connection information, like any host. The other pages do not contact any other service.")
