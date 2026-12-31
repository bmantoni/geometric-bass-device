{
  "patcher": {
    "fileversion": 1,
    "appversion": {
      "major": 9,
      "minor": 1,
      "revision": 5,
      "architecture": "x64",
      "modernui": 1
    },
    "classnamespace": "box",
    "rect": [
      80,
      100,
      490,
      460
    ],
    "openinpresentation": 1,
    "devicewidth": 180,
    "boxes": [
      {
        "box": {
          "id": "label",
          "maxclass": "comment",
          "text": "GB   /   MIDI probe",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            15,
            8,
            170,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            10,
            10,
            160,
            22
          ],
          "fontsize": 15.0
        }
      },
      {
        "box": {
          "id": "hint",
          "maxclass": "comment",
          "text": "C3 trigger   \u2022   Channel 1",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            200,
            8,
            180,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            10,
            43,
            168,
            22
          ]
        }
      },
      {
        "box": {
          "id": "in",
          "maxclass": "newobj",
          "text": "midiin",
          "numinlets": 0,
          "numoutlets": 1,
          "patching_rect": [
            20,
            52,
            50,
            22
          ]
        }
      },
      {
        "box": {
          "id": "parse",
          "maxclass": "newobj",
          "text": "midiparse",
          "numinlets": 1,
          "numoutlets": 8,
          "patching_rect": [
            20,
            90,
            85,
            22
          ]
        }
      },
      {
        "box": {
          "id": "split",
          "maxclass": "newobj",
          "text": "unpack i i",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            20,
            130,
            110,
            22
          ]
        }
      },
      {
        "box": {
          "id": "shift",
          "maxclass": "newobj",
          "text": "+ -24",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            20,
            170,
            55,
            22
          ]
        }
      },
      {
        "box": {
          "id": "edit",
          "maxclass": "comment",
          "text": "Edit transpose here while stopped",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            100,
            170,
            240,
            22
          ]
        }
      },
      {
        "box": {
          "id": "pair",
          "maxclass": "newobj",
          "text": "pack i i",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            20,
            212,
            110,
            22
          ]
        }
      },
      {
        "box": {
          "id": "tap",
          "maxclass": "newobj",
          "text": "t l l",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            20,
            252,
            60,
            22
          ]
        }
      },
      {
        "box": {
          "id": "format",
          "maxclass": "newobj",
          "text": "midiformat 1",
          "numinlets": 7,
          "numoutlets": 1,
          "patching_rect": [
            20,
            300,
            100,
            22
          ]
        }
      },
      {
        "box": {
          "id": "out",
          "maxclass": "newobj",
          "text": "midiout",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            20,
            350,
            60,
            22
          ]
        }
      },
      {
        "box": {
          "id": "trace",
          "maxclass": "newobj",
          "text": "prepend /gb",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            200,
            300,
            100,
            22
          ]
        }
      },
      {
        "box": {
          "id": "udp",
          "maxclass": "newobj",
          "text": "udpsend 127.0.0.1 17401",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            200,
            350,
            180,
            22
          ]
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "in",
            0
          ],
          "destination": [
            "parse",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parse",
            0
          ],
          "destination": [
            "split",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "split",
            0
          ],
          "destination": [
            "shift",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "shift",
            0
          ],
          "destination": [
            "pair",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pair",
            0
          ],
          "destination": [
            "tap",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tap",
            0
          ],
          "destination": [
            "format",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "format",
            0
          ],
          "destination": [
            "out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "split",
            1
          ],
          "destination": [
            "pair",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tap",
            1
          ],
          "destination": [
            "trace",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trace",
            0
          ],
          "destination": [
            "udp",
            0
          ]
        }
      }
    ]
  }
}
