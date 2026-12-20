export type Course = {
  title: string;
  aliases: string;
  href?: string;
};

export type ArchiveEntry = {
  id: string;
  year: string;
  tier: string;
  title: string;
  translation: string;
  subtitle: string;
  href: string;
  semesters: [Course[], Course[]];
};

function course(title: string, aliases: string, href?: string): Course {
  return { title, aliases, href };
}

// The index follows my coursework. Only link folders identified in the public
// semester listings. A subject without a confirmed folder uses the year link.
export const ARCHIVE: ArchiveEntry[] = [
  {
    id: "mpi",
    year: "2024 / 2025",
    tier: "First year",
    title: "Maths · Physique · Informatique",
    translation: "Maths, Physics & Computer Science",
    subtitle: "MPI",
    href: "https://drive.google.com/drive/folders/16Wv5qSuBTX_ZW9IpCWvWk9tTC03zV1h5",
    semesters: [
      [
        course("Algèbre I", "algebra maths", "https://drive.google.com/drive/folders/171JDlt2COmnvIkgpt3aoFm4GDc9sV4f7"),
        course("Analyse I", "analysis calculus maths", "https://drive.google.com/drive/folders/16z-82Arr6kAvp58C_9adTQpcXzojCLBd"),
        course("Algorithmique et structures de données I", "algorithms and data structures asd dsa", "https://drive.google.com/drive/folders/17CNT4dPAlR2TYK_ITNhTvgkoux0Sfixq"),
        course("Anglais", "english", "https://drive.google.com/drive/folders/17YUvqe2uzJndqJlWAvER9KHyJliJNgnj"),
        course("Circuits électriques", "electric electrical circuits physics physique", "https://drive.google.com/drive/folders/16tp3d-VbLzGstLFBamMVCeKAdu0W2Kd5"),
        course("Droit", "law", "https://drive.google.com/drive/folders/17Rc47W9kGk4WngYFNDjR62EeqFtxfZWh"),
        course("Électrostatique", "electrostatics physics physique", "https://drive.google.com/drive/folders/16vFl1tqwtLPLEgeflbg80XpjGPkeF3kB"),
        course("Français", "french", "https://drive.google.com/drive/folders/17gllUMhTXGnq_T34Fz2sv0PAcOCjygbL"),
        course("Mécanique", "mechanics physics physique", "https://drive.google.com/drive/folders/16wS3pZCJWqxSR3W6t304odXjyfq0sE_S"),
        course("Optique", "optics physics physique", "https://drive.google.com/drive/folders/16scSHzymQ_nT6EqXWrcXsCYdYvYevLGK"),
        course("Programmation I", "programming coding", "https://drive.google.com/drive/folders/17Dg4M8mPO1pFh4GmGzr4wPOGS8dtl1Qu"),
      ],
      [
        course("Algèbre II", "algebra maths", "https://drive.google.com/drive/folders/1JJDSA_seHicJPioP9kVQIJN2T9H3KDdQ"),
        course("Analyse II", "analysis calculus maths", "https://drive.google.com/drive/folders/1JXczcHurobM95dnSB9Y9N71z4DR7SxpN"),
        course("Algorithmique et structures de données II", "algorithms and data structures asd dsa", "https://drive.google.com/drive/folders/1IQeVRLHRi2I2OUa4dwnFgYc7NAhA17by"),
        course("Anglais", "english", "https://drive.google.com/drive/folders/1KoYObTbquSswz4jl63UE62pDpEr14lmw"),
        course("Économie", "economics economy", "https://drive.google.com/drive/folders/1KpkupPVdyntRgtOY_Mwe13Cw91Yik3-D"),
        course("Électromagnétisme", "electromagnetism physics physique", "https://drive.google.com/drive/folders/1HkJXkqXEi4NPqy-XEJ5c7OuUHGUzEF30"),
        course("Électronique", "electronics physics physique", "https://drive.google.com/drive/folders/1IfftiQZ5c2bI0nNYPb3WWqbxqWbvnhHK"),
        course("Français", "french", "https://drive.google.com/drive/folders/1KpJqaf1lbh1PcwAvW-XCissKX4XNFLqV"),
        course("Programmation II", "programming coding", "https://drive.google.com/drive/folders/1I5tURphYSY6ihz6URD5FB2ojCCV-19b9"),
        course("Systèmes logiques", "digital logic systems logique numérique", "https://drive.google.com/drive/folders/1IrEBbXubbAOn_hz0T6-XlbzOZD0wRzWb"),
        course("Thermodynamique", "thermodynamics physics physique", "https://drive.google.com/drive/folders/1KnX3Uyq9j-PFKgjpl5TGHogKrqrssc_n"),
      ],
    ],
  },
  {
    id: "gl",
    year: "2025 / 2026",
    tier: "Second year",
    title: "Génie Logiciel",
    translation: "Software Engineering",
    subtitle: "GL",
    href: "https://drive.google.com/drive/folders/1NyRPEBE2nU_eAM1kknRs1qZyYS0Kc08a",
    semesters: [
      [
        course("Bases de données", "databases db bd bdd", "https://drive.google.com/drive/folders/1sCCl9huDzfWtfro14oyUY75EzwZppikB"),
        course("C++", "cpp c plus plus langage language", "https://drive.google.com/drive/folders/1Q9Vvx9ITOS2-XxeCoA7rB0-Jljt-vVa7"),
        course("Français", "french", "https://drive.google.com/drive/folders/1IZ-cTX8ZrePHwetgyjtoXG1OSB_G3xre"),
        course("Gestion", "management", "https://drive.google.com/drive/folders/1THddlBUiS5iepggH74s5fDR1Ginkn4M8"),
        course("Maths et signaux", "mathematics and signals", "https://drive.google.com/drive/folders/1AH52u9Ocp4SL0xvvQbQD6RzpyxiOdD04"),
        course("Probabilités", "probability probabilities maths", "https://drive.google.com/drive/folders/1VBdAyJnZAEHhf9UJHIayTV8qvYo4XxtK"),
        course("Programmation orientée objet", "poo oop object oriented programming", "https://drive.google.com/drive/folders/1US6RJ3DPJ3_qTr-NtmrD6NIoQWYu4pwN"),
        course("Python", "py langage language", "https://drive.google.com/drive/folders/12eyH_5VlOTj5fHWAw6b5KhxnOBCzq9Bj"),
        course("Systèmes d’exploitation", "operating systems os se", "https://drive.google.com/drive/folders/1iYO9tvUmUBJyEjbZBqqiz2YD-K83Bg0o"),
        course("Techniques de transmission", "transmission techniques tx", "https://drive.google.com/drive/folders/1uMB6YO-HPMXkXeuuFdqjO_yh7voxUFTL"),
      ],
      [
        course("Algèbre", "algebra maths", "https://drive.google.com/drive/folders/1Z7C4Genz8H3_uP0WF0IZuhWaWMQZfkZK"),
        course("Analyse", "analysis calculus maths", "https://drive.google.com/drive/folders/1gFEkKdIR-gryZrdoQ1ZWtKKDfRFtM2Gm"),
        course("Applications réparties", "distributed applications apps systèmes distribués", "https://drive.google.com/drive/folders/1lW98EjR0fxo5o3MnmPFAzLO11mprj0h7"),
        course("Comptabilité", "accounting", "https://drive.google.com/drive/folders/1Exefw2x123V69ORgzFz6GCSdCOVAyoAa"),
        course("Conception", "design uml conception des systèmes info information systems", "https://drive.google.com/drive/folders/1e7pKWfou4kzDUdZl_8uVUkzsUZ0NhreU"),
        course("Droit", "law", "https://drive.google.com/drive/folders/1gHuPpECVrTno5Qejl9EjA9PNIprvwpDJ"),
        course("Java", "langage language"),
        course("Réseaux", "networks networking", "https://drive.google.com/drive/folders/1jTP6ZHUevOp8hW7evdPHFvhZOVDTp82_"),
        course("SGBD", "systèmes de gestion de bases de données database management systems databases dbms", "https://drive.google.com/drive/folders/1Y-ji7vfEr08SxUVEggimI9rF9jYGkYHp"),
        course("Unix", "système system", "https://drive.google.com/drive/folders/1fXWOXja58ISpdeJ4eZ6zjSp_isLji2Dc"),
        course("Web", "web development développement", "https://drive.google.com/drive/folders/1JikBnhf9jYTBlg18p174ymoMIa7Awzvl"),
      ],
    ],
  },
];
