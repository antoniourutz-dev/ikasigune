import type { ClassicalWork } from './classicalCatalog';

/** Candidate excerpts from pinned Mutopia LilyPond editions; see pilot manifest. */
export const PILOT_REPERTOIRE: ClassicalWork[] = [
  {
    "id": "pilot-bwv115",
    "title": {
      "es": "Minueto en sol menor · BWV Anh. 115 (fragmento)",
      "eu": "Sol minorreko minuetoa · BWV Anh. 115 (zatia)",
      "en": "Minuet in G minor · BWV Anh. 115 (excerpt)"
    },
    "composer": "Christian Petzold",
    "era": "baroque",
    "year": "c. 1725",
    "genre": {
      "es": "Minueto",
      "eu": "Minuetoa",
      "en": "Minuet"
    },
    "keySignature": "G minor",
    "timeSignature": {
      "numerator": 3,
      "denominator": 4
    },
    "defaultBpm": 84,
    "totalMeasures": 4,
    "instrumentation": {
      "es": "Piano a dos manos",
      "eu": "Bi eskuko pianoa",
      "en": "Two-hand piano"
    },
    "durationLabel": "0:09",
    "difficulty": "beginner",
    "concepts": [
      {
        "es": "Modo menor y acompañamiento",
        "eu": "Modu minorra eta akonpainamendua",
        "en": "Minor mode and accompaniment"
      }
    ],
    "fragments": [
      {
        "id": "pilot-bwv115-f1",
        "title": {
          "es": "Compases 1–2",
          "eu": "1–2. konpasak",
          "en": "Measures 1–2"
        },
        "startMeasure": 1,
        "endMeasure": 2,
        "focusConcept": {
          "es": "Modo menor y acompañamiento",
          "eu": "Modu minorra eta akonpainamendua",
          "en": "Minor mode and accompaniment"
        }
      },
      {
        "id": "pilot-bwv115-f2",
        "title": {
          "es": "Compases 3–4",
          "eu": "3–4. konpasak",
          "en": "Measures 3–4"
        },
        "startMeasure": 3,
        "endMeasure": 4,
        "focusConcept": {
          "es": "Modo menor y acompañamiento",
          "eu": "Modu minorra eta akonpainamendua",
          "en": "Minor mode and accompaniment"
        }
      }
    ],
    "musicogram": [
      {
        "id": "pilot-bwv115-mg1",
        "label": "1",
        "title": {
          "es": "Compases 1–2",
          "eu": "1–2. konpasak",
          "en": "Measures 1–2"
        },
        "startMeasure": 1,
        "endMeasure": 2,
        "colorClass": "bg-sky-500",
        "dynamics": "—",
        "contour": [
          5,
          5,
          4,
          5,
          1,
          1
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      },
      {
        "id": "pilot-bwv115-mg2",
        "label": "2",
        "title": {
          "es": "Compases 3–4",
          "eu": "3–4. konpasak",
          "en": "Measures 3–4"
        },
        "startMeasure": 3,
        "endMeasure": 4,
        "colorClass": "bg-indigo-500",
        "dynamics": "—",
        "contour": [
          5,
          1,
          2,
          2,
          3,
          3
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      }
    ],
    "midiAvailable": true,
    "audioRecording": {
      "status": "not_bundled",
      "performerNote": {
        "es": "Reproducción MIDI del fragmento; no es una grabación humana",
        "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
        "en": "MIDI rendition of the excerpt; not a human performance"
      }
    },
    "musicXml": {
      "status": "bundled",
      "url": "/musika/pilot/pilot-bwv115.musicxml",
      "note": {
        "es": "MusicXML del fragmento; adaptación piloto sin repeticiones ni marcas expresivas.",
        "eu": "Zatiaren MusicXML; errepikapenik eta adierazpen-markarik gabeko egokitzapen pilotua.",
        "en": "Excerpt MusicXML; pilot adaptation without repeats or expressive markings."
      }
    },
    "sourceName": "Mutopia · Allen Garvin",
    "sourceUrl": "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=76",
    "performer": {
      "es": "Reproducción MIDI del fragmento; no es una grabación humana",
      "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
      "en": "MIDI rendition of the excerpt; not a human performance"
    },
    "licenses": {
      "composition": "Public Domain (historical work)",
      "edition": "Mutopia source edition: Public Domain; educational pitch/rhythm excerpt",
      "recording": "Not included; MIDI rendering only"
    },
    "trackBlueprints": [
      {
        "name": "Right hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 82,
            "startBeat": 0,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 81,
            "startBeat": 1,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 81,
            "startBeat": 3,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 4,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 5,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 6,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 7,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 7.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 8,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 8.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 9,
            "durationBeats": 3,
            "velocity": 90
          }
        ]
      },
      {
        "name": "Left hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 55,
            "startBeat": 0,
            "durationBeats": 3,
            "velocity": 76
          },
          {
            "midi": 53,
            "startBeat": 3,
            "durationBeats": 3,
            "velocity": 76
          },
          {
            "midi": 51,
            "startBeat": 6,
            "durationBeats": 3,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 9,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 62,
            "startBeat": 10,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 60,
            "startBeat": 10.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 58,
            "startBeat": 11,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 57,
            "startBeat": 11.5,
            "durationBeats": 0.5,
            "velocity": 76
          }
        ]
      }
    ],
    "pilot": true
  },
  {
    "id": "pilot-bwv116",
    "title": {
      "es": "Minueto en sol mayor · BWV Anh. 116 (fragmento)",
      "eu": "Sol maiorreko minuetoa · BWV Anh. 116 (zatia)",
      "en": "Minuet in G major · BWV Anh. 116 (excerpt)"
    },
    "composer": "Anonymous (Notebook for Anna Magdalena Bach)",
    "era": "baroque",
    "year": "c. 1725",
    "genre": {
      "es": "Minueto",
      "eu": "Minuetoa",
      "en": "Minuet"
    },
    "keySignature": "G major",
    "timeSignature": {
      "numerator": 3,
      "denominator": 4
    },
    "defaultBpm": 90,
    "totalMeasures": 8,
    "instrumentation": {
      "es": "Piano a dos manos",
      "eu": "Bi eskuko pianoa",
      "en": "Two-hand piano"
    },
    "durationLabel": "0:16",
    "difficulty": "intermediate",
    "concepts": [
      {
        "es": "Arpegios y compás ternario",
        "eu": "Arpegioak eta konpas hirutarra",
        "en": "Arpeggios and triple meter"
      }
    ],
    "fragments": [
      {
        "id": "pilot-bwv116-f1",
        "title": {
          "es": "Compases 1–4",
          "eu": "1–4. konpasak",
          "en": "Measures 1–4"
        },
        "startMeasure": 1,
        "endMeasure": 4,
        "focusConcept": {
          "es": "Arpegios y compás ternario",
          "eu": "Arpegioak eta konpas hirutarra",
          "en": "Arpeggios and triple meter"
        }
      },
      {
        "id": "pilot-bwv116-f2",
        "title": {
          "es": "Compases 5–8",
          "eu": "5–8. konpasak",
          "en": "Measures 5–8"
        },
        "startMeasure": 5,
        "endMeasure": 8,
        "focusConcept": {
          "es": "Arpegios y compás ternario",
          "eu": "Arpegioak eta konpas hirutarra",
          "en": "Arpeggios and triple meter"
        }
      }
    ],
    "musicogram": [
      {
        "id": "pilot-bwv116-mg1",
        "label": "1",
        "title": {
          "es": "Compases 1–4",
          "eu": "1–4. konpasak",
          "en": "Measures 1–4"
        },
        "startMeasure": 1,
        "endMeasure": 4,
        "colorClass": "bg-sky-500",
        "dynamics": "—",
        "contour": [
          1,
          2,
          3,
          5,
          2,
          5,
          5,
          1,
          1,
          1,
          2,
          3
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      },
      {
        "id": "pilot-bwv116-mg2",
        "label": "2",
        "title": {
          "es": "Compases 5–8",
          "eu": "5–8. konpasak",
          "en": "Measures 5–8"
        },
        "startMeasure": 5,
        "endMeasure": 8,
        "colorClass": "bg-indigo-500",
        "dynamics": "—",
        "contour": [
          4,
          4,
          4,
          5,
          3,
          3,
          3,
          5,
          2,
          3,
          2,
          1
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      }
    ],
    "midiAvailable": true,
    "audioRecording": {
      "status": "not_bundled",
      "performerNote": {
        "es": "Reproducción MIDI del fragmento; no es una grabación humana",
        "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
        "en": "MIDI rendition of the excerpt; not a human performance"
      }
    },
    "musicXml": {
      "status": "bundled",
      "url": "/musika/pilot/pilot-bwv116.musicxml",
      "note": {
        "es": "MusicXML del fragmento; adaptación piloto sin repeticiones ni marcas expresivas.",
        "eu": "Zatiaren MusicXML; errepikapenik eta adierazpen-markarik gabeko egokitzapen pilotua.",
        "en": "Excerpt MusicXML; pilot adaptation without repeats or expressive markings."
      }
    },
    "sourceName": "Mutopia · Allen Garvin",
    "sourceUrl": "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=77",
    "performer": {
      "es": "Reproducción MIDI del fragmento; no es una grabación humana",
      "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
      "en": "MIDI rendition of the excerpt; not a human performance"
    },
    "licenses": {
      "composition": "Public Domain (historical work)",
      "edition": "Mutopia source edition: Public Domain; educational pitch/rhythm excerpt",
      "recording": "Not included; MIDI rendering only"
    },
    "trackBlueprints": [
      {
        "name": "Right hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 67,
            "startBeat": 0,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 71,
            "startBeat": 0.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 1,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 1.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 2,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 78,
            "startBeat": 2.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 3,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 4,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 5,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 6,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 71,
            "startBeat": 6.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 7,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 7.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 8,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 78,
            "startBeat": 8.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 9,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 10,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 11,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 12,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 13,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 14,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 14.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 15,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 16,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 17,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 17.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 18,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 19,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 19.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 71,
            "startBeat": 20,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 20.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 21,
            "durationBeats": 3,
            "velocity": 90
          }
        ]
      },
      {
        "name": "Left hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 55,
            "startBeat": 0,
            "durationBeats": 2,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 43,
            "startBeat": 3,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 47,
            "startBeat": 3.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 4,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 4.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 47,
            "startBeat": 5.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 43,
            "startBeat": 6,
            "durationBeats": 2,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 8,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 43,
            "startBeat": 9,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 47,
            "startBeat": 9.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 10,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 10.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 11,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 47,
            "startBeat": 11.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 12,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 13,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 14,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 47,
            "startBeat": 15,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 16,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 47,
            "startBeat": 17,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 45,
            "startBeat": 18,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 19,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 20,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 21,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 52,
            "startBeat": 21.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 22,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 22.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 52,
            "startBeat": 23,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 23.5,
            "durationBeats": 0.5,
            "velocity": 76
          }
        ]
      }
    ],
    "pilot": true
  },
  {
    "id": "pilot-bwv119",
    "title": {
      "es": "Polonesa en sol menor · BWV Anh. 119 (fragmento)",
      "eu": "Sol minorreko polonesa · BWV Anh. 119 (zatia)",
      "en": "Polonaise in G minor · BWV Anh. 119 (excerpt)"
    },
    "composer": "Anonymous (Notebook for Anna Magdalena Bach)",
    "era": "baroque",
    "year": "c. 1725",
    "genre": {
      "es": "Polonesa",
      "eu": "Polonesa",
      "en": "Polonaise"
    },
    "keySignature": "G minor",
    "timeSignature": {
      "numerator": 3,
      "denominator": 4
    },
    "defaultBpm": 76,
    "totalMeasures": 4,
    "instrumentation": {
      "es": "Piano a dos manos",
      "eu": "Bi eskuko pianoa",
      "en": "Two-hand piano"
    },
    "durationLabel": "0:09",
    "difficulty": "intermediate",
    "concepts": [
      {
        "es": "Corcheas con puntillo y semicorcheas",
        "eu": "Puntudun kortxeak eta erdikortxeak",
        "en": "Dotted eighths and sixteenth notes"
      }
    ],
    "fragments": [
      {
        "id": "pilot-bwv119-f1",
        "title": {
          "es": "Compases 1–2",
          "eu": "1–2. konpasak",
          "en": "Measures 1–2"
        },
        "startMeasure": 1,
        "endMeasure": 2,
        "focusConcept": {
          "es": "Corcheas con puntillo y semicorcheas",
          "eu": "Puntudun kortxeak eta erdikortxeak",
          "en": "Dotted eighths and sixteenth notes"
        }
      },
      {
        "id": "pilot-bwv119-f2",
        "title": {
          "es": "Compases 3–4",
          "eu": "3–4. konpasak",
          "en": "Measures 3–4"
        },
        "startMeasure": 3,
        "endMeasure": 4,
        "focusConcept": {
          "es": "Corcheas con puntillo y semicorcheas",
          "eu": "Puntudun kortxeak eta erdikortxeak",
          "en": "Dotted eighths and sixteenth notes"
        }
      }
    ],
    "musicogram": [
      {
        "id": "pilot-bwv119-mg1",
        "label": "1",
        "title": {
          "es": "Compases 1–2",
          "eu": "1–2. konpasak",
          "en": "Measures 1–2"
        },
        "startMeasure": 1,
        "endMeasure": 2,
        "colorClass": "bg-sky-500",
        "dynamics": "—",
        "contour": [
          1,
          3,
          3,
          5,
          3,
          3,
          3,
          5
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      },
      {
        "id": "pilot-bwv119-mg2",
        "label": "2",
        "title": {
          "es": "Compases 3–4",
          "eu": "3–4. konpasak",
          "en": "Measures 3–4"
        },
        "startMeasure": 3,
        "endMeasure": 4,
        "colorClass": "bg-indigo-500",
        "dynamics": "—",
        "contour": [
          2,
          2,
          3,
          3,
          5,
          3,
          5,
          2,
          2,
          2,
          1
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      }
    ],
    "midiAvailable": true,
    "audioRecording": {
      "status": "not_bundled",
      "performerNote": {
        "es": "Reproducción MIDI del fragmento; no es una grabación humana",
        "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
        "en": "MIDI rendition of the excerpt; not a human performance"
      }
    },
    "musicXml": {
      "status": "bundled",
      "url": "/musika/pilot/pilot-bwv119.musicxml",
      "note": {
        "es": "MusicXML del fragmento; adaptación piloto sin repeticiones ni marcas expresivas.",
        "eu": "Zatiaren MusicXML; errepikapenik eta adierazpen-markarik gabeko egokitzapen pilotua.",
        "en": "Excerpt MusicXML; pilot adaptation without repeats or expressive markings."
      }
    },
    "sourceName": "Mutopia · Steven McDougall",
    "sourceUrl": "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1016",
    "performer": {
      "es": "Reproducción MIDI del fragmento; no es una grabación humana",
      "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
      "en": "MIDI rendition of the excerpt; not a human performance"
    },
    "licenses": {
      "composition": "Public Domain (historical work)",
      "edition": "Mutopia source edition: Public Domain; educational pitch/rhythm excerpt",
      "recording": "Not included; MIDI rendering only"
    },
    "trackBlueprints": [
      {
        "name": "Right hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 67,
            "startBeat": 0,
            "durationBeats": 0.75,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 0.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 1,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 3,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 3.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 3.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 4,
            "durationBeats": 2,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 6,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 6.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 6.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 7,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 7.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 8,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 8.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 9,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 9.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 9.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 10,
            "durationBeats": 2,
            "velocity": 90
          }
        ]
      },
      {
        "name": "Left hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 55,
            "startBeat": 0,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 1,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 3,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 4,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 52,
            "startBeat": 4.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 5.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 6,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 43,
            "startBeat": 7,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 8,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 9,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 10,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 43,
            "startBeat": 10.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 46,
            "startBeat": 11,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 11.5,
            "durationBeats": 0.5,
            "velocity": 76
          }
        ]
      }
    ],
    "pilot": true
  },
  {
    "id": "pilot-bwv126",
    "title": {
      "es": "Musette en re mayor · BWV Anh. 126 (fragmento)",
      "eu": "Re maiorreko musettea · BWV Anh. 126 (zatia)",
      "en": "Musette in D major · BWV Anh. 126 (excerpt)"
    },
    "composer": "Anonymous (Notebook for Anna Magdalena Bach)",
    "era": "baroque",
    "year": "c. 1725",
    "genre": {
      "es": "Musette",
      "eu": "Musettea",
      "en": "Musette"
    },
    "keySignature": "D major",
    "timeSignature": {
      "numerator": 2,
      "denominator": 4
    },
    "defaultBpm": 84,
    "totalMeasures": 8,
    "instrumentation": {
      "es": "Piano a dos manos",
      "eu": "Bi eskuko pianoa",
      "en": "Two-hand piano"
    },
    "durationLabel": "0:11",
    "difficulty": "intermediate",
    "concepts": [
      {
        "es": "Semicorcheas y bajo repetido",
        "eu": "Erdikortxeak eta baxu errepikatua",
        "en": "Sixteenths and repeated bass"
      }
    ],
    "fragments": [
      {
        "id": "pilot-bwv126-f1",
        "title": {
          "es": "Compases 1–4",
          "eu": "1–4. konpasak",
          "en": "Measures 1–4"
        },
        "startMeasure": 1,
        "endMeasure": 4,
        "focusConcept": {
          "es": "Semicorcheas y bajo repetido",
          "eu": "Erdikortxeak eta baxu errepikatua",
          "en": "Sixteenths and repeated bass"
        }
      },
      {
        "id": "pilot-bwv126-f2",
        "title": {
          "es": "Compases 5–8",
          "eu": "5–8. konpasak",
          "en": "Measures 5–8"
        },
        "startMeasure": 5,
        "endMeasure": 8,
        "focusConcept": {
          "es": "Semicorcheas y bajo repetido",
          "eu": "Erdikortxeak eta baxu errepikatua",
          "en": "Sixteenths and repeated bass"
        }
      }
    ],
    "musicogram": [
      {
        "id": "pilot-bwv126-mg1",
        "label": "1",
        "title": {
          "es": "Compases 1–4",
          "eu": "1–4. konpasak",
          "en": "Measures 1–4"
        },
        "startMeasure": 1,
        "endMeasure": 4,
        "colorClass": "bg-sky-500",
        "dynamics": "—",
        "contour": [
          5,
          4,
          4,
          4,
          3,
          5,
          4,
          4,
          4,
          3,
          1,
          1
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      },
      {
        "id": "pilot-bwv126-mg2",
        "label": "2",
        "title": {
          "es": "Compases 5–8",
          "eu": "5–8. konpasak",
          "en": "Measures 5–8"
        },
        "startMeasure": 5,
        "endMeasure": 8,
        "colorClass": "bg-indigo-500",
        "dynamics": "—",
        "contour": [
          5,
          4,
          4,
          4,
          3,
          5,
          4,
          4,
          4,
          3,
          1,
          1
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      }
    ],
    "midiAvailable": true,
    "audioRecording": {
      "status": "not_bundled",
      "performerNote": {
        "es": "Reproducción MIDI del fragmento; no es una grabación humana",
        "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
        "en": "MIDI rendition of the excerpt; not a human performance"
      }
    },
    "musicXml": {
      "status": "bundled",
      "url": "/musika/pilot/pilot-bwv126.musicxml",
      "note": {
        "es": "MusicXML del fragmento; adaptación piloto sin repeticiones ni marcas expresivas.",
        "eu": "Zatiaren MusicXML; errepikapenik eta adierazpen-markarik gabeko egokitzapen pilotua.",
        "en": "Excerpt MusicXML; pilot adaptation without repeats or expressive markings."
      }
    },
    "sourceName": "Mutopia · Allen Garvin",
    "sourceUrl": "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=79",
    "performer": {
      "es": "Reproducción MIDI del fragmento; no es una grabación humana",
      "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
      "en": "MIDI rendition of the excerpt; not a human performance"
    },
    "licenses": {
      "composition": "Public Domain (historical work)",
      "edition": "Mutopia source edition: Public Domain; educational pitch/rhythm excerpt",
      "recording": "Not included; MIDI rendering only"
    },
    "trackBlueprints": [
      {
        "name": "Right hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 81,
            "startBeat": 0,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 1,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 78,
            "startBeat": 1.25,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 1.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 1.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 81,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 3,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 78,
            "startBeat": 3.25,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 3.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 3.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 66,
            "startBeat": 4,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 4.25,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 4.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 66,
            "startBeat": 5.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 64,
            "startBeat": 6,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 6.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 66,
            "startBeat": 7,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 62,
            "startBeat": 7.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 81,
            "startBeat": 8,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 9,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 78,
            "startBeat": 9.25,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 9.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 9.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 81,
            "startBeat": 10,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 79,
            "startBeat": 11,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 78,
            "startBeat": 11.25,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 76,
            "startBeat": 11.5,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 11.75,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 66,
            "startBeat": 12,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 12.25,
            "durationBeats": 0.25,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 12.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 13,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 66,
            "startBeat": 13.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 64,
            "startBeat": 14,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 14.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 62,
            "startBeat": 15,
            "durationBeats": 1,
            "velocity": 90
          }
        ]
      },
      {
        "name": "Left hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 38,
            "startBeat": 0,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 0.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 1,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 1.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 2,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 2.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 3,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 3.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 4,
            "durationBeats": 0.25,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 4.25,
            "durationBeats": 0.25,
            "velocity": 76
          },
          {
            "midi": 57,
            "startBeat": 4.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 5.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 52,
            "startBeat": 6,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 57,
            "startBeat": 6.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 7,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 7.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 8,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 8.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 9,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 9.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 10,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 10.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 38,
            "startBeat": 11,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 11.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 12,
            "durationBeats": 0.25,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 12.25,
            "durationBeats": 0.25,
            "velocity": 76
          },
          {
            "midi": 57,
            "startBeat": 12.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 55,
            "startBeat": 13,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 54,
            "startBeat": 13.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 52,
            "startBeat": 14,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 57,
            "startBeat": 14.5,
            "durationBeats": 0.5,
            "velocity": 76
          },
          {
            "midi": 50,
            "startBeat": 15,
            "durationBeats": 1,
            "velocity": 76
          }
        ]
      }
    ],
    "pilot": true
  },
  {
    "id": "pilot-mozart-k2",
    "title": {
      "es": "Minueto en fa mayor · K. 2 (fragmento)",
      "eu": "Fa maiorreko minuetoa · K. 2 (zatia)",
      "en": "Minuet in F major · K. 2 (excerpt)"
    },
    "composer": "Wolfgang Amadeus Mozart",
    "era": "classical",
    "year": "1762",
    "genre": {
      "es": "Minueto",
      "eu": "Minuetoa",
      "en": "Minuet"
    },
    "keySignature": "F major",
    "timeSignature": {
      "numerator": 3,
      "denominator": 4
    },
    "defaultBpm": 84,
    "totalMeasures": 6,
    "instrumentation": {
      "es": "Piano a dos manos",
      "eu": "Bi eskuko pianoa",
      "en": "Two-hand piano"
    },
    "durationLabel": "0:13",
    "difficulty": "beginner",
    "concepts": [
      {
        "es": "Fraseo y lectura a dos manos",
        "eu": "Esaldi musikala eta bi eskuko irakurketa",
        "en": "Phrasing and two-hand reading"
      }
    ],
    "fragments": [
      {
        "id": "pilot-mozart-k2-f1",
        "title": {
          "es": "Compases 1–3",
          "eu": "1–3. konpasak",
          "en": "Measures 1–3"
        },
        "startMeasure": 1,
        "endMeasure": 3,
        "focusConcept": {
          "es": "Fraseo y lectura a dos manos",
          "eu": "Esaldi musikala eta bi eskuko irakurketa",
          "en": "Phrasing and two-hand reading"
        }
      },
      {
        "id": "pilot-mozart-k2-f2",
        "title": {
          "es": "Compases 4–6",
          "eu": "4–6. konpasak",
          "en": "Measures 4–6"
        },
        "startMeasure": 4,
        "endMeasure": 6,
        "focusConcept": {
          "es": "Fraseo y lectura a dos manos",
          "eu": "Esaldi musikala eta bi eskuko irakurketa",
          "en": "Phrasing and two-hand reading"
        }
      }
    ],
    "musicogram": [
      {
        "id": "pilot-mozart-k2-mg1",
        "label": "1",
        "title": {
          "es": "Compases 1–3",
          "eu": "1–3. konpasak",
          "en": "Measures 1–3"
        },
        "startMeasure": 1,
        "endMeasure": 3,
        "colorClass": "bg-sky-500",
        "dynamics": "—",
        "contour": [
          4,
          5,
          3,
          3,
          3,
          4,
          2,
          2,
          2,
          3,
          1,
          1
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      },
      {
        "id": "pilot-mozart-k2-mg2",
        "label": "2",
        "title": {
          "es": "Compases 4–6",
          "eu": "4–6. konpasak",
          "en": "Measures 4–6"
        },
        "startMeasure": 4,
        "endMeasure": 6,
        "colorClass": "bg-indigo-500",
        "dynamics": "—",
        "contour": [
          3,
          3,
          1,
          3,
          4,
          4,
          1,
          3,
          5,
          5
        ],
        "instrumentationNote": {
          "es": "Piano a dos manos",
          "eu": "Bi eskuko pianoa",
          "en": "Two-hand piano"
        }
      }
    ],
    "midiAvailable": true,
    "audioRecording": {
      "status": "not_bundled",
      "performerNote": {
        "es": "Reproducción MIDI del fragmento; no es una grabación humana",
        "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
        "en": "MIDI rendition of the excerpt; not a human performance"
      }
    },
    "musicXml": {
      "status": "bundled",
      "url": "/musika/pilot/pilot-mozart-k2.musicxml",
      "note": {
        "es": "MusicXML del fragmento; adaptación piloto sin repeticiones ni marcas expresivas.",
        "eu": "Zatiaren MusicXML; errepikapenik eta adierazpen-markarik gabeko egokitzapen pilotua.",
        "en": "Excerpt MusicXML; pilot adaptation without repeats or expressive markings."
      }
    },
    "sourceName": "Mutopia · Nicolas Morant",
    "sourceUrl": "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1770",
    "performer": {
      "es": "Reproducción MIDI del fragmento; no es una grabación humana",
      "eu": "Zatiaren MIDI bidezko erreprodukzioa; ez da giza grabazioa",
      "en": "MIDI rendition of the excerpt; not a human performance"
    },
    "licenses": {
      "composition": "Public Domain (historical work)",
      "edition": "Mutopia source edition: Public Domain; educational pitch/rhythm excerpt",
      "recording": "Not included; MIDI rendering only"
    },
    "trackBlueprints": [
      {
        "name": "Right hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 77,
            "startBeat": 0,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 81,
            "startBeat": 0.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 1,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 74,
            "startBeat": 3,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 77,
            "startBeat": 3.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 4,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 70,
            "startBeat": 5,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 6,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 72,
            "startBeat": 6.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 65,
            "startBeat": 7,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 64,
            "startBeat": 8,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 64,
            "startBeat": 9,
            "durationBeats": 2,
            "velocity": 90
          },
          {
            "midi": 65,
            "startBeat": 11,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 60,
            "startBeat": 12,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 64,
            "startBeat": 12.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 13,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 67,
            "startBeat": 14,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 60,
            "startBeat": 15,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 65,
            "startBeat": 15.5,
            "durationBeats": 0.5,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 16,
            "durationBeats": 1,
            "velocity": 90
          },
          {
            "midi": 69,
            "startBeat": 17,
            "durationBeats": 1,
            "velocity": 90
          }
        ]
      },
      {
        "name": "Left hand",
        "gmProgram": 0,
        "defaultInstrument": "piano",
        "notes": [
          {
            "midi": 53,
            "startBeat": 0,
            "durationBeats": 2,
            "velocity": 76
          },
          {
            "midi": 57,
            "startBeat": 2,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 58,
            "startBeat": 3,
            "durationBeats": 2,
            "velocity": 76
          },
          {
            "midi": 58,
            "startBeat": 5,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 60,
            "startBeat": 6,
            "durationBeats": 2,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 8,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 53,
            "startBeat": 9,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 10,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 41,
            "startBeat": 11,
            "durationBeats": 1,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 12,
            "durationBeats": 3,
            "velocity": 76
          },
          {
            "midi": 48,
            "startBeat": 15,
            "durationBeats": 3,
            "velocity": 76
          }
        ]
      }
    ],
    "pilot": true
  }
];
