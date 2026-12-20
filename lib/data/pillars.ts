export interface Pillar {
  index: string;
  title: string;
  description: string;
  skills: string[];
  icon: "code" | "atom" | "cpu";
}

export const pillars: Pillar[] = [
  {
    index: "01",
    title: "Software Engineering & Embedded Systems",
    description:
      // Keep for later: "the full lifecycle, from architecture to deployment."
      "Over two years building consumer-facing and internal software on the Internet-of-Things team developing wireless tracking devices at T-Mobile.",
    skills: [
      "Python / Java / TypeScript / C++",
      "AWS · PostgreSQL · Node.js · Flask",
      "Data Engineering · API Development",
      "React Native · Cross-Platform Apps",
      "Git / GitHub / Jira Workflows",
      "AI & Machine Learning Integration"
    ],
    icon: "code",
  },
  {
    index: "02",
    title: "Computational Physics",
    description:
      "Physics research applying machine learning and numerical methods to quasar spectra and optical sensor data.",
    skills: [
      "Monte Carlo Analysis",
      "Signal Processing (FFT, Denoising)",
      "Convolutional Autoencoders",
      "NumPy / SciPy / Pandas",
      "Machine Learning (PyTorch, Scikit-learn, TensorFlow)",
    ],
    icon: "atom",
  },
  {
    index: "03",
    title: "Electrical & Hardware Systems",
    description:
      "Hardware design, from a custom designed cloud chamber to laser optics experiments — combining circuits, sensors, and data into complete physical systems.",
    skills: [
      "Electrical / Hardware Interfacing",
      "Microcontrollers",
      "Optical Sensors",
      "CAD (Fusion 360) · 3D Printing",
      "Laser Optics Experiments",
      "Hardware Testing & Debugging",
      "Oscilloscope · Digital Multimeter (DMM)",
      "Circuit Breadboarding · Signal Generators",
      "End-to-End System Design",
    ],
    icon: "cpu",
  },
];
