export const profile = {
  name: "Sinatrio Seto Wahyudi",
  role: "Computer Engineering undergraduate at Universitas Diponegoro",
  focus: "Robotics, embedded systems and cybersecurity",
  tagline: "I build systems that sense, decide, and act.",
  about:
    "I'm a Computer Engineering student with a strong interest in robotics and cybersecurity. I'm currently exploring machine learning and computer vision, and I enjoy learning how things work and turning ideas into systems that act securely in the real world.",
  location: "Depok, West Java",
  email: "siinatrio@students.undip.ac.id",
  github: "https://github.com/Syna00",
  linkedin: "https://www.linkedin.com/in/sinatrioseto/",
  instagram: "https://www.instagram.com/siinatrio/",
  spotify: "https://open.spotify.com/user/dtzbcbykpebrr27qyxjth0k9h",
  cv: "/cv/Sinatrio-Seto-Wahyudi-CV.pdf",
};

export const experience = [
  { title: "Junior Programming Staff", org: "Aterkia Roboboat UNDIP", period: "Dec 2026 to present",
    text: "Developing control systems for underwater robots (ROV/AUV). Promoted after the internship." },
  { title: "Electrical & Programming Staff Intern", org: "Aterkia Roboboat UNDIP", period: "Oct to Dec 2026",
    text: "Contributed to ROV and AUV development in the Electronics, Programming, and Control division." },
];

type Project = {
  slug: string; title: string; summary: string; bullets: string[]; stack: string[]; role: string; points: string[]; note: string;
  image?: { src: string; w: number; h: number; alt: string }; repo?: string; tree?: string; demo?: string;
  flow?: { name: string; via?: string; text: string }[];
  log?: { title: string; symptom: string; cause: string; fix: string; lesson: string }[];
};

export const projects: Project[] = [
  {
    slug: "rov-thruster-control",
    // "via" is the link that carries the command to the next step
    flow: [
      { name: "Controller", via: "USB", text: "An Xbox controller reads the pilot. The sticks become surge, yaw, heave and roll; the buttons arm, disarm and change the gain." },
      { name: "Laptop", via: "MAVLink over UDP", text: "main.py runs the dashboard, mixes the motion command into four thruster outputs and sends them 20 times a second." },
      { name: "Mini PC", via: "USB serial", text: "MAVProxy relays messages between the laptop and the Pixhawk. This is where the dropping link came from: a second MAVProxy was running." },
      { name: "Pixhawk 6C", via: "PWM", text: "ArduRover firmware receives the servo commands and turns them into a PWM signal on four outputs." },
      { name: "ESCs", via: "Motor power", text: "Four bidirectional 40 A speed controllers. 1500 \u00b5s is neutral; above or below it, the motor turns one way or the other." },
      { name: "Thrusters", text: "Two horizontal thrusters move the ROV forward and back and turn it. Two vertical thrusters move it up and down and roll it." },
    ],
    log: [
      {
        "title": "The Pixhawk link kept dropping",
        "symptom": "The connection from the Pixhawk and mini PC to my laptop kept cutting out and coming back.",
        "cause": "An extra MAVProxy process was running by accident alongside the one I meant to use.",
        "fix": "I listed the running processes, stopped MAVProxy, started a single instance and checked the link health before driving again.",
        "lesson": "Check what is already running before blaming the network or the cable. One serial port should have one owner."
      },
      {
        "title": "Reaching the mini PC over SSH",
        "symptom": "Early on, I struggled to connect my laptop to the mini PC.",
        "cause": "I did not know the mini PC's IP address.",
        "fix": "I tracked it down with ipconfig, a few Linux commands and nmap.",
        "lesson": "Confirm both machines can find each other on the network before debugging anything above it."
      },
      {
        "title": "One thruster spun faster than the others",
        "symptom": "The thrust was lopsided: one motor ran noticeably faster.",
        "cause": "An unbalanced ESC.",
        "fix": "I tried a calibration program first. When that did not work, I switched to a new ESC, which a teammate soldered in.",
        "lesson": "If calibration cannot fix it, stop tuning software and test the hardware."
      }
    ],
    repo: "https://github.com/5EG0/rov-project/tree/setogantengdewe",
    tree: "├── backend/                      # data contract between modules\n│   ├── __init__.py\n│   └── communication.py\n├── computer-vision/\n│   ├── best.pt\n│   ├── detector.py\n│   ├── main.py\n│   ├── README.md\n│   ├── requirements.txt\n│   └── yolo26n.pt\n├── computer_vision/              # camera and YOLO\n│   ├── __init__.py\n│   ├── README.md\n│   ├── requirements.txt\n│   ├── vision.py\n│   └── yolo26n.pt\n├── gui/                          # dashboard, controller, joystick\n│   ├── __init__.py\n│   ├── gui_controller.py\n│   ├── README.md\n│   ├── rov_gui.py\n│   └── rov_joystick.py\n├── minipc/                       # runs on the mini PC\n│   ├── camera_stream.py\n│   └── link_guard.py\n├── thruster-control/\n│   ├── driver.py\n│   ├── movement.py\n│   └── README.md\n├── thruster_control/             # MAVLink driver and mixing\n│   ├── __init__.py\n│   ├── driver.py\n│   ├── movement.py\n│   └── README.md\n├── .gitignore\n├── best.pt\n├── cek_link.py\n├── kalibrasi_esc.py              # ESC calibration\n├── lihat_tampilan.py\n├── main.py                       # runs on the laptop\n├── PERUBAHAN.md\n├── README.md\n└── test_gui.py",
    bullets: ["Thruster driver", "Four-thruster layout", "Emergency stop"],
    title: "ROV thruster control",
    summary: "The thruster driver behind a team-built ROV and its command dashboard.",
    image: { src: "/projects/rov-dashboard.webp", w: 1440, h: 860, alt: "ROV command dashboard rendered in simulation mode with sample data" },
    stack: ["Python", "MAVLink", "Pixhawk 6C", "ArduRover", "PyQt5"],
    role: "I worked on the thruster driver, so the four thrusters respond to commands from the dashboard. The ROV was a five-person assembly challenge at Aterkia.",
    points: [
      "Commands travel from the joystick or dashboard through MAVProxy and a Pixhawk 6C to four bidirectional ESCs.",
      "Two thrusters handle surge and yaw; two handle heave and roll.",
      "Safety layers include arming only with a centered stick, command failsafes and an emergency stop.",
    ],
    note: "Dashboard screenshot: simulation mode with sample data.",
  },
  {
    slug: "auv-power-distribution",
    bullets: ["14.8 V battery input", "Six thruster ESCs", "5 V buck converter"],
    title: "AUV power distribution",
    summary: "A schematic that feeds six thruster ESCs and the onboard computer from one battery.",
    image: { src: "/projects/auv-power.webp", w: 1227, h: 654, alt: "Power distribution schematic: battery, fuse, switch, six ESCs and a buck converter" },
    stack: ["EasyEDA", "Raspberry Pi 3", "Pixhawk"],
    role: "I designed this schematic myself.",
    points: [
      "A 14.8 V battery feeds six ESCs through a fuse and a main switch.",
      "A buck converter steps down to 5 V for the onboard electronics.",
      "A Raspberry Pi 3 talks to the Pixhawk, which drives the ESCs; a depth sensor provides depth data.",
    ],
    note: "Schematic design.",
  },
  {
    slug: "skillsync",
    demo: "https://skillsync-mvp-gold.vercel.app/",
    bullets: ["Skill-tag profiles", "Recommended candidates", "Dual-track ranking"],
    title: "SkillSync",
    summary: "A platform that helps students find teammates by skill. Hackathon semifinalist.",
    image: { src: "/projects/skillsync.webp", w: 1040, h: 992, alt: "SkillSync demo dashboard with fictional data" },
    stack: ["Next.js", "Tailwind CSS", "Node.js", "PostgreSQL"],
    role: "Member of Team HumanCom. Semifinalist, STACK GDGoC ITB Hackathon 2026.",
    points: [
      "Students build profiles with skill tags, achievements and committee history.",
      "Openings list clear role requirements and receive recommended candidates.",
      "Dual-track ranking separates competition results from organizational experience.",
    ],
    note: "Demo MVP with fictional data. The listed stack is the one planned in the proposal.",
  },
  {
    slug: "kocokin",
    repo: "https://github.com/Syna00/TA_PROGDAS_SINATRIO-SETO-WAHYUDI_21120126140163_KOCOK.IN",
    tree: "├── anggota.py                    # member classes\n├── arisan.py                     # queue and undo stack\n├── gui.py                        # Tkinter window\n├── main.py                       # entry point\n├── README.md\n├── transaksi.py                  # transaction classes\n└── utils.py                      # rupiah formatting",
    bullets: ["Turn queue", "Undo history", "Abstract classes"],
    title: "Kocok.in",
    summary: "A digital arisan (rotating savings group) app.",
    image: { src: "/projects/kocokin.webp", w: 1150, h: 620, alt: "Kocok.in window with sample members, turn queue and transaction history" },
    stack: ["Python", "Tkinter", "OOP", "Queue and stack"],
    role: "Final project for Programming Fundamentals Practicum, 2026.",
    points: [
      "Member and transaction types are modelled with abstract classes and inheritance.",
      "A queue keeps the turn order.",
      "A stack keeps the history so actions can be undone.",
    ],
    note: "Screenshot with sample members.",
  },
];

export const skills = {
  Languages: ["Python", "C++", "Java"],
  "Hardware and tools": ["EasyEDA", "Linux", "Git and GitHub", "Jupyter"],
  "Currently exploring": ["Machine learning", "Computer vision", "Cybersecurity"],
};

export const education = [
  { school: "Universitas Diponegoro", detail: "B.Eng. Computer Engineering", period: "2026 to 2030" },
  { school: "MAN 14 Jakarta", detail: "Science (MIPA), grade 90/100", period: "2022 to 2025" },
];

export const honors = [
  "Semifinalist, STACK GDGoC ITB Hackathon 2026",
  "Basic Cybersecurity certificate, CODEPOLITAN, 2026",
  "Division head, OSIS MAN 14 Jakarta, 2022 to 2023",
];
