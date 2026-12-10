/* =========================================================
   Tekk Connect — data.js
   >>> THIS IS THE ONLY FILE YOU NEED TO EDIT TO ADD CONTENT <<<

   HOW TO ADD A PROJECT
   1. Copy any block inside PROJECTS below (from "{" to "},").
   2. Paste it at the top of the list and change the text.
   3. Save. The card, filter button and counts update by themselves.
      - slug  : short id used in the link (lowercase-with-dashes, must be unique)
      - image : "images/your-file.png" (put the file in the images folder) or ""
      - demo / code : full links, or "" to hide the button
      - sample: true  -> shows a "Sample" tag. Delete the line for real projects.

   HOW TO ADD A NOTE
   Copy a block inside NOTES, change it, save. Write the note body in `content`
   using this simple format:
       ## Heading            ### Smaller heading
       - bullet              1. numbered item
       > quote / tip         **bold**      {{inline code}}
       [link text](https://example.com)
       | table | header |   (then a |---|---| line, then rows)
       ~~~python             (code block: start line, language name after ~~~)
       print("hi")
       ~~~                   (code block: end line)
   Do NOT use the backtick character inside `content`; use {{ }} for inline code.
   ========================================================= */

window.SITE = {
  name: "Tekk Connect",
  shortTitle: "Projects, Notes & Tekk  Garden",
  owner: "Shashikant",
  description: "Tekk Connect is Shashikant's portfolio and digital garden: IoT, AI and web projects, plus clear study notes on Python, DBMS, Java and embedded systems.",

  // >>> CHANGE after you deploy (used for sharing previews and sitemap) <<<
  url: " https://prajapatishashi8928-ai.github.io/Tekk-Connect/",

  // >>> PLACEHOLDERS: swap for your real details <<<
  email: "prajapatishashi8928@gmail.com",
  github: "https://github.com/prajapatishashi8928-ai",
  linkedin: "https://www.linkedin.com/in/shashikant-prajapati-aa8756454/",

  // Put a PDF next to index.html (e.g. "resume.pdf") and write its name here to show a Resume button.
  resume: "",

  // Optional: a Formspree-style endpoint (https://formspree.io/f/xxxx). Empty = contact form opens the visitor's email app.
  formEndpoint: "",

  headline: "Hardware, data and the web, connected with clean code and clear notes.",
  typed: [
    "IoT systems that sense and act.",
    "AI projects that learn from data.",
    "web apps people enjoy using.",
    "study notes you can actually reuse."
  ],
  stack: ["ESP32", "Arduino", "Python", "Java", "C++", "SQL / DBMS", "TensorFlow", "JavaScript", "HTML & CSS", "Git", "IoT", "AI / ML"],

  about: [
    "I'm Shashikant, a student developer who likes projects where code meets the real world: sensors, microcontrollers, data and clean interfaces.",
    "Tekk Connect is where I keep two things in one place: the projects I build, and the notes I write while learning, so they are easy to find, reuse and share."
  ],
  focus: [
    "Building IoT prototypes with ESP32 and Arduino",
    "Learning AI / ML with Python",
    "Writing clear study notes on Python, DBMS and Java",
    "Making small, fast, accessible web interfaces"
  ],
  skills: {
    "Languages": ["Python", "Java", "C++", "JavaScript", "SQL"],
    "Embedded & IoT": ["ESP32", "Arduino IDE", "HX711 / load cells", "Ultrasonic sensors", "I2C displays", "Servo control"],
    "Web & Tools": ["HTML", "CSS", "Git & GitHub", "VS Code", "Firebase"]
  }
};

/* ------------------------- PROJECTS ------------------------- */
window.PROJECTS = [
  {
    slug: "smart-bridge-monitoring",
    title: "Smart Bridge Monitoring System",
    category: "IoT",
    featured: true,
    summary: "Automated vehicle overload detection and barricade control using an ESP32.",
    tagline: "An IoT-based safety prototype that weighs a vehicle before it is allowed to cross, and keeps the barricade shut if it is overloaded.",
    stack: ["ESP32", "C++ / Arduino IDE", "HX711 Load Cell", "HC-SR04", "I2C LCD", "Servo"],
    demo: "",
    code: "https://github.com/Shashikant-dev/smart-bridge-monitoring", // PLACEHOLDER: replace with your real repo
    image: "images/smart-bridge.png",
    imageCaption: "Project guide: circuit wiring diagram, pin table, code and working flow. Click to open full size.",
    facts: [
      { k: "Category", v: "IoT / Embedded" },
      { k: "Board", v: "ESP32-WROOM-32" },
      { k: "Load limit", v: "400 g (prototype)" },
      { k: "Language", v: "C++ (Arduino)" }
    ],
    source: {
      file: "smart_bridge.ino",
      language: "cpp",
      code: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "HX711.h"
#include <ESP32Servo.h>

// Pin Definitions
#define TRIG_PIN 5
#define ECHO_PIN 18
#define BUZZER_PIN 13
#define DT_PIN 22
#define SCK_PIN 23
#define SERVO_PIN 19
#define RED_LED 26
#define GREEN_LED 27
#define LCD_SDA 21
#define LCD_SCL 25

// Objects
HX711 scale;
Servo barrier;
LiquidCrystal_I2C lcd(0x27, 16, 2);

// Calibration & Thresholds
float calibrationFactor = 1.0; // Update after calibrating with a known weight
float weightLimit = 400.0;     // Maximum allowed weight in grams
int openAngle = 90;
int closeAngle = 0;
int detectionDistance = 15;    // Distance threshold in cm

bool barrierOpen = false;

void setup() {
  Serial.begin(115200);

  // Initialize I2C LCD on custom pins (SDA=21, SCL=25)
  Wire.begin(LCD_SDA, LCD_SCL);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Smart Bridge");
  lcd.setCursor(0, 1);
  lcd.print("Ready...");

  // Pin Modes
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RED_LED, OUTPUT);
  pinMode(GREEN_LED, OUTPUT);

  // Default LED State (Closed = Red ON)
  digitalWrite(RED_LED, HIGH);
  digitalWrite(GREEN_LED, LOW);

  // Servo Setup
  barrier.setPeriodHertz(50);
  barrier.attach(SERVO_PIN, 500, 2400);
  barrier.write(closeAngle);

  // Load Cell Setup
  scale.begin(DT_PIN, SCK_PIN);
  scale.set_scale(calibrationFactor);
  scale.tare();

  Serial.println("Smart Bridge System Started!");
}

long getDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  if (duration == 0) return 999;
  return duration * 0.034 / 2;
}

void openBarrier() {
  if (!barrierOpen) {
    barrier.write(openAngle);
    barrierOpen = true;
  }
  digitalWrite(GREEN_LED, HIGH);
  digitalWrite(RED_LED, LOW);
  digitalWrite(BUZZER_PIN, LOW);
}

void closeBarrier() {
  if (barrierOpen) {
    barrier.write(closeAngle);
    barrierOpen = false;
  }
  digitalWrite(GREEN_LED, LOW);
  digitalWrite(RED_LED, HIGH);
}

void loop() {
  long distance = getDistance();

  if (distance <= detectionDistance) {
    float weight = scale.get_units(5);
    if (weight < 0) weight = 0;

    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("Weight: ");
    lcd.print((int)weight);
    lcd.print(" g");

    if (weight <= weightLimit) {
      lcd.setCursor(0, 1);
      lcd.print("Status: OK");
      openBarrier();
    } else {
      lcd.setCursor(0, 1);
      lcd.print("OVERLOAD! STOP");
      closeBarrier();
      // Beep Alert
      digitalWrite(BUZZER_PIN, HIGH);
      delay(200);
      digitalWrite(BUZZER_PIN, LOW);
    }
  } else {
    closeBarrier();
    digitalWrite(BUZZER_PIN, LOW);
    lcd.setCursor(0, 0);
    lcd.print("Smart Bridge    ");
    lcd.setCursor(0, 1);
    lcd.print("Ready...        ");
  }

  delay(300);
}
`
    },
    body: `## Overview
The **Smart Bridge Monitoring System** is an IoT-based structural safety prototype designed to prevent damage caused by overweight vehicles. When an approaching vehicle is detected, the system weighs it in real time before granting access. Safe vehicles make the barricade open with a green status indicator. Overweight vehicles keep the barricade locked, sound a buzzer and show an overload warning on the LCD.

## Key features
- **Automated vehicle detection:** an ultrasonic sensor detects an approaching vehicle within a 15 cm threshold before the weight check starts.
- **Precision weight measurement:** a 1 kg strain-gauge load cell with a 24-bit HX711 amplifier gives gram-level readings.
- **Automated barricade gate:** an SG90 servo raises or locks the barrier based on the weight threshold.
- **Multi-sensory alerts:** a 16×2 I2C LCD for live weight and status, red and green LEDs for signalling, and a buzzer for overload warnings.
- **3.3 V logic protection:** a 1 kΩ + 2 kΩ voltage divider on the ultrasonic echo line lets the 5 V sensor talk safely to the 3.3 V ESP32.

## Components required
- **Microcontroller:** ESP32-WROOM-32 development board
- **Sensors:** HC-SR04 ultrasonic distance sensor, 1 kg load cell with HX711 amplifier module
- **Actuators and indicators:** SG90 micro servo, 16×2 LCD with I2C backpack, buzzer, red and green LEDs
- **Passives and wiring:** 220 Ω resistors (LEDs), 1 kΩ and 2 kΩ resistors (voltage divider), breadboard and jumper wires

## Pin connections
| Component | Pin | ESP32 pin / power | Notes |
|---|---|---|---|
| HC-SR04 ultrasonic | VCC / GND | 5V (VIN) / GND | Needs a 5 V supply |
| HC-SR04 ultrasonic | TRIG | {{GPIO 5}} | Output trigger pulse |
| HC-SR04 ultrasonic | ECHO | {{GPIO 18}} | Through a 1 kΩ + 2 kΩ voltage divider |
| HX711 amplifier | VCC / GND | 3V3 / GND | 3.3 V logic compatible |
| HX711 amplifier | DT / SCK | {{GPIO 22}} / {{GPIO 23}} | Data and clock lines |
| SG90 servo | Signal | {{GPIO 19}} | PWM control signal |
| SG90 servo | +5V / GND | 5V external / GND | Share a common ground with the ESP32 |
| 16×2 I2C LCD | VCC / GND | 5V (VIN) / GND | I2C address is usually 0x27 |
| 16×2 I2C LCD | SDA / SCL | {{GPIO 21}} / {{GPIO 25}} | Set in code with {{Wire.begin(21, 25)}} |
| Buzzer | + / - | {{GPIO 13}} / GND | Active buzzer |
| Red and green LEDs | Anode (+) | {{GPIO 26}} / {{GPIO 27}} | Each through a 220 Ω resistor |

> **Important:** use a voltage divider (1 kΩ + 2 kΩ) on the HC-SR04 echo pin. The ESP32 inputs are 3.3 V only.

## How it works
1. **Idle:** the LCD shows "Smart Bridge Ready...", the barrier stays closed (0°) and the red LED is lit.
2. **Vehicle detection:** when something comes within 15 cm of the HC-SR04, the ESP32 reads the load cell.
3. **Safe load (400 g or less):** the LCD shows the weight and "Status: OK", the green LED turns on and the servo moves to 90° to open the barricade.
4. **Overload (above 400 g):** the LCD shows "OVERLOAD! STOP", the red LED stays on, the buzzer beeps and the barrier stays locked at 0°.

## Source code
Complete ESP32 sketch. Use the copy button to paste it straight into the Arduino IDE.

[[source]]

## Setup and calibration
1. **Install libraries** in the Arduino IDE: {{HX711}} (by Bogdan Necula), {{ESP32Servo}} and {{LiquidCrystal I2C}}.
2. **Wire the circuit** using the pin table above. Place the voltage divider between the HC-SR04 ECHO pin and {{GPIO 18}}, and share a common ground between the ESP32 and the external 5 V servo supply.
3. **Calibrate the load cell:** put a known weight (for example 200 g) on the cell, read the raw value on the Serial Monitor, then set {{calibrationFactor = rawReading / knownWeight}}.
4. **Upload and test** with objects below and above 400 g.

> **Remember:** {{calibrationFactor = 1.0}} is only a starting value. Weight readings will not be accurate until you calibrate with a known weight.

## Real-world applications
- **Bridge and road safety:** protecting weight-restricted bridges from structural fatigue.
- **Toll and weighbridge booths:** screening heavy vehicles without manual checks.
- **Industrial logistics:** enforcing load limits on ramps, freight lifts and loading docks.
- **Smart traffic and security systems:** automated access control based on measured load.

> This is a small-scale educational prototype and is not designed or certified for use on real structures.`
  },

  {
    slug: "sample-digit-recognizer",
    title: "Handwritten Digit Recognizer",
    category: "AI/ML",
    sample: true,
    summary: "A small neural network that reads handwritten digits drawn in the browser.",
    tagline: "Sample entry: replace with your own AI/ML project.",
    stack: ["Python", "TensorFlow", "Flask", "JavaScript"],
    demo: "", code: "", image: "",
    facts: [{ k: "Category", v: "AI / ML" }, { k: "Language", v: "Python" }],
    body: `## About this sample
This is a **placeholder** showing how an AI/ML project page looks. Replace the text with your own: what problem it solves, the dataset, the model, and the accuracy you reached.

## What to write here
- The problem and why it matters
- Dataset and how you prepared it
- Model architecture and training results
- How to run it locally`
  },

  {
    slug: "sample-task-board",
    title: "Task Board Web App",
    category: "Web Dev",
    sample: true,
    summary: "A drag-and-drop kanban board with local saving and a clean dark UI.",
    tagline: "Sample entry: replace with your own web project.",
    stack: ["HTML", "CSS", "JavaScript"],
    demo: "", code: "", image: "",
    facts: [{ k: "Category", v: "Web Dev" }, { k: "Language", v: "JavaScript" }],
    body: `## About this sample
This is a **placeholder** for a web development project. Add screenshots in the images folder and point {{image}} at them.

## What to write here
- The idea and the features
- Challenges you solved
- Live demo and source links`
  },

  {
    slug: "sample-report-mailer",
    title: "Auto Report Mailer",
    category: "Automation",
    sample: true,
    summary: "A Python script that builds a daily spreadsheet report and emails it automatically.",
    tagline: "Sample entry: replace with your own automation project.",
    stack: ["Python", "pandas", "SMTP"],
    demo: "", code: "", image: "",
    facts: [{ k: "Category", v: "Automation" }, { k: "Language", v: "Python" }],
    body: `## About this sample
This is a **placeholder** for an automation project. Describe the manual task you replaced and how much time it saves.

## What to write here
- The workflow before and after
- Tools and libraries used
- How to schedule and run it`
  }
];

/* --------------------------- NOTES --------------------------- */
window.NOTES = [
  {
    slug: "esp32-pin-guide",
    title: "ESP32 pins: which ones are safe to use",
    category: "IoT",
    sample: true,
    date: "2026-11-28",
    tags: ["ESP32", "GPIO", "Arduino"],
    summary: "Input-only pins, flash pins, strapping pins and 3.3 V rules that save hours of debugging.",
    content: `## The 3.3 V rule
ESP32 GPIO pins work at **3.3 V**. They are not 5 V tolerant. If a sensor outputs 5 V (like the HC-SR04 echo pin), use a voltage divider or a level shifter.

## Pins to know about
| Pins | What to know |
|---|---|
| {{GPIO 34 - 39}} | Input only. No internal pull-up or pull-down. |
| {{GPIO 6 - 11}} | Connected to the on-board flash. Do not use. |
| {{GPIO 0, 2, 5, 12, 15}} | Strapping pins. They affect boot, so avoid heavy loads on them at reset. |
| ADC2 pins | Cannot be read while Wi-Fi is active. Use ADC1 pins for analog reads with Wi-Fi. |

## Blink test
Many dev boards have an on-board LED on {{GPIO 2}}. This is a quick way to confirm your toolchain works.

~~~cpp:blink.ino
const int LED_PIN = 2;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}
~~~

> **Tip:** if the board will not enter upload mode, check that nothing is holding a strapping pin high or low during reset.`
  },

  {
    slug: "python-comprehensions-generators",
    title: "Python comprehensions and generators",
    category: "Python",
    sample: true,
    date: "2026-11-20",
    tags: ["Python", "Basics", "Memory"],
    summary: "Write shorter loops with comprehensions and save memory with generators.",
    content: `## List comprehensions
A comprehension builds a list in one readable line.

~~~python
squares = [n * n for n in range(10)]
evens = [n for n in range(20) if n % 2 == 0]
print(squares)
print(evens)
~~~

## Generators
A generator produces values **one at a time** using {{yield}}, so it never holds the whole sequence in memory.

~~~python
def countdown(n):
    while n > 0:
        yield n
        n -= 1

for x in countdown(3):
    print(x)   # 3, 2, 1
~~~

## Generator expressions
Use round brackets instead of square brackets to get a generator instead of a list.

~~~python
total = sum(n * n for n in range(1_000_000))
print(total)
~~~

## When to use which
- Use a **list** when you need to loop more than once or index into the data.
- Use a **generator** for large or streaming data you only read once.`
  },

  {
    slug: "dbms-normalization",
    title: "DBMS normalization: 1NF, 2NF and 3NF",
    category: "DBMS",
    sample: true,
    date: "2026-11-12",
    tags: ["DBMS", "SQL", "Normalization"],
    summary: "Remove redundancy step by step, with a worked example and SQL.",
    content: `## The idea
Normalization organizes tables so each fact is stored **once**. That prevents update, insert and delete anomalies.

## The first three normal forms
| Form | Rule |
|---|---|
| 1NF | Every column holds a single (atomic) value, with no repeating groups. |
| 2NF | In 1NF, and no non-key column depends on only part of a composite key. |
| 3NF | In 2NF, and no non-key column depends on another non-key column. |

## Worked example (2NF)
Table {{order_items(order_id, product_id, product_name, qty)}} has the key ({{order_id}}, {{product_id}}). But {{product_name}} depends only on {{product_id}}, which is a partial dependency. Split it:

~~~sql
CREATE TABLE products (
  product_id   INT PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL
);

CREATE TABLE order_items (
  order_id   INT,
  product_id INT REFERENCES products(product_id),
  qty        INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
~~~

## Quick check for 3NF
If {{student(student_id, dept_id, dept_name)}} stores {{dept_name}}, it depends on {{dept_id}} rather than directly on {{student_id}}. That is a transitive dependency, so move departments into their own table.`
  },

  {
    slug: "java-oop-pillars",
    title: "Java OOP: the four pillars with one example",
    category: "Java",
    sample: true,
    date: "2026-11-05",
    tags: ["Java", "OOP"],
    summary: "Encapsulation, inheritance, polymorphism and abstraction in one short program.",
    content: `## The four pillars
- **Encapsulation:** keep data private and expose it through methods.
- **Inheritance:** a class reuses and extends another class.
- **Polymorphism:** the same call behaves differently depending on the real object.
- **Abstraction:** expose what an object does, hide how it does it.

## One program that shows all four
{{Shape}} is abstract. {{Circle}} and {{Rect}} inherit from it, keep their fields private, and each gives its own {{area()}}.

~~~java:Main.java
abstract class Shape {
    abstract double area();
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}

class Rect extends Shape {
    private final double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2), new Rect(3, 4) };
        for (Shape s : shapes) {
            System.out.printf("%.2f%n", s.area());
        }
    }
}
~~~

Output:

~~~text
12.57
12.00
~~~

The loop calls {{area()}} on a {{Shape}} reference, and Java picks the right version at runtime. That is polymorphism.`
  }
];
