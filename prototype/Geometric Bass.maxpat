{
  "patcher": {
    "fileversion": 1,
    "classnamespace": "box",
    "is_mpe": 1,
    "appversion": {
      "major": 9,
      "minor": 1,
      "revision": 5,
      "architecture": "x64",
      "modernui": 1
    },
    "rect": [
      60,
      60,
      1100,
      1020
    ],
    "openinpresentation": 1,
    "devicewidth": 265,
    "boxes": [
      {
        "box": {
          "id": "RootTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            8,
            50,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            12,
            80,
            20
          ],
          "text": "Root"
        }
      },
      {
        "box": {
          "id": "Root",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            12,
            35,
            50,
            22
          ],
          "varname": "Root",
          "parameter_enable": 1,
          "presentation": 1,
          "presentation_rect": [
            12,
            38,
            66,
            24
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Root",
              "parameter_shortname": "Root",
              "parameter_type": 1,
              "parameter_mmin": 24,
              "parameter_mmax": 72,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                36
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "BendTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            100,
            8,
            78,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            100,
            12,
            80,
            20
          ],
          "text": "Bend (st)"
        }
      },
      {
        "box": {
          "id": "Bend",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            100,
            35,
            50,
            22
          ],
          "varname": "Bend",
          "parameter_enable": 1,
          "presentation": 1,
          "presentation_rect": [
            100,
            38,
            66,
            24
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Bend",
              "parameter_shortname": "Bend",
              "parameter_type": 0,
              "parameter_mmin": -2,
              "parameter_mmax": 2,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                2
              ],
              "parameter_unitstyle": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "EnableTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            195,
            8,
            57,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            195,
            12,
            80,
            20
          ],
          "text": "Enable"
        }
      },
      {
        "box": {
          "id": "Enable",
          "maxclass": "live.toggle",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            195,
            35,
            50,
            22
          ],
          "varname": "Enable",
          "parameter_enable": 1,
          "presentation": 1,
          "presentation_rect": [
            195,
            38,
            24,
            24
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Enable",
              "parameter_shortname": "Enable",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "mode",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            300,
            10,
            281,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            82,
            252,
            22
          ],
          "text": "GB   /   MPE   /   Ch 2   /   +/-48 st"
        }
      },
      {
        "box": {
          "id": "sync",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 9,
          "patching_rect": [
            310,
            55,
            78,
            22
          ],
          "text": "plugsync~"
        }
      },
      {
        "box": {
          "id": "pos",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            310,
            180,
            50,
            22
          ],
          "text": "f"
        }
      },
      {
        "box": {
          "id": "run",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            205,
            95,
            64,
            22
          ],
          "text": "pak 0 0"
        }
      },
      {
        "box": {
          "id": "both",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            205,
            128,
            120,
            22
          ],
          "text": "expr $i1 && $i2"
        }
      },
      {
        "box": {
          "id": "flags",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            450,
            95,
            85,
            22
          ],
          "text": "unpack i i"
        }
      },
      {
        "box": {
          "id": "choose",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            205,
            165,
            64,
            22
          ],
          "text": "sel 0 1"
        }
      },
      {
        "box": {
          "id": "stop",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            125,
            210,
            50,
            22
          ],
          "text": "-1"
        }
      },
      {
        "box": {
          "id": "tick",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            300,
            220,
            204,
            22
          ],
          "text": "expr int($f1 * 480.) % 1920"
        }
      },
      {
        "box": {
          "id": "distinct",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            205,
            256,
            78,
            22
          ],
          "text": "change -2"
        }
      },
      {
        "box": {
          "id": "order",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            205,
            294,
            50,
            22
          ],
          "text": "t i i"
        }
      },
      {
        "box": {
          "id": "voice",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            320,
            330,
            757,
            22
          ],
          "text": "expr 1*(($i1 >= 120) && ($i1 < 264)) + 2*(($i1 >= 576) && ($i1 < 922)) + 3*(($i1 >= 1776) && ($i1 < 1882))"
        }
      },
      {
        "box": {
          "id": "transition",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            320,
            365,
            57,
            22
          ],
          "text": "change"
        }
      },
      {
        "box": {
          "id": "offFirst",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            320,
            404,
            50,
            22
          ],
          "text": "t i b"
        }
      },
      {
        "box": {
          "id": "rest",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            320,
            446,
            50,
            22
          ],
          "text": "sel 0"
        }
      },
      {
        "box": {
          "id": "new",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            320,
            485,
            50,
            22
          ],
          "text": "t b"
        }
      },
      {
        "box": {
          "id": "pitch",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            320,
            525,
            50,
            22
          ],
          "text": "i 36"
        }
      },
      {
        "box": {
          "id": "savePitch",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            320,
            565,
            50,
            22
          ],
          "text": "t i i"
        }
      },
      {
        "box": {
          "id": "held",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            520,
            490,
            50,
            22
          ],
          "text": "i 0"
        }
      },
      {
        "box": {
          "id": "active",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            520,
            530,
            50,
            22
          ],
          "text": "sel 0"
        }
      },
      {
        "box": {
          "id": "release",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 4,
          "patching_rect": [
            520,
            570,
            78,
            22
          ],
          "text": "t b b b i"
        }
      },
      {
        "box": {
          "id": "clear",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            685,
            530,
            50,
            22
          ],
          "text": "0"
        }
      },
      {
        "box": {
          "id": "on",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            320,
            610,
            78,
            22
          ],
          "text": "145 $1 84"
        }
      },
      {
        "box": {
          "id": "off",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            520,
            610,
            71,
            22
          ],
          "text": "129 $1 0"
        }
      },
      {
        "box": {
          "id": "center",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            680,
            610,
            71,
            22
          ],
          "text": "225 0 64"
        }
      },
      {
        "box": {
          "id": "neutral",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            820,
            610,
            71,
            22
          ],
          "text": "set 8192"
        }
      },
      {
        "box": {
          "id": "curve",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            12,
            680,
            400,
            22
          ],
          "text": "expr (($i1 >= 576) && ($i1 < 922)) * ($i1 - 576) / 345."
        }
      },
      {
        "box": {
          "id": "scale",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            12,
            720,
            309,
            22
          ],
          "text": "expr int(8192.5 + $f1 * $f2 * 8191. / 48.)"
        }
      },
      {
        "box": {
          "id": "delta",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            12,
            760,
            92,
            22
          ],
          "text": "change 8192"
        }
      },
      {
        "box": {
          "id": "bytes",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            12,
            800,
            50,
            22
          ],
          "text": "t i i"
        }
      },
      {
        "box": {
          "id": "lo",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            12,
            840,
            50,
            22
          ],
          "text": "% 128"
        }
      },
      {
        "box": {
          "id": "hi",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            120,
            840,
            50,
            22
          ],
          "text": "/ 128"
        }
      },
      {
        "box": {
          "id": "pair",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            12,
            880,
            71,
            22
          ],
          "text": "pack i i"
        }
      },
      {
        "box": {
          "id": "bend",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            12,
            920,
            92,
            22
          ],
          "text": "prepend 225"
        }
      },
      {
        "box": {
          "id": "stream",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            420,
            935,
            50,
            22
          ],
          "text": "iter"
        }
      },
      {
        "box": {
          "id": "out",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            420,
            975,
            64,
            22
          ],
          "text": "midiout"
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "sync",
            6
          ],
          "destination": [
            "pos",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sync",
            0
          ],
          "destination": [
            "run",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "Enable",
            0
          ],
          "destination": [
            "run",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "run",
            0
          ],
          "destination": [
            "flags",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "flags",
            1
          ],
          "destination": [
            "both",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "flags",
            0
          ],
          "destination": [
            "both",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "both",
            0
          ],
          "destination": [
            "choose",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "choose",
            1
          ],
          "destination": [
            "pos",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "choose",
            0
          ],
          "destination": [
            "stop",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pos",
            0
          ],
          "destination": [
            "tick",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tick",
            0
          ],
          "destination": [
            "distinct",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "stop",
            0
          ],
          "destination": [
            "distinct",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "distinct",
            0
          ],
          "destination": [
            "order",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "order",
            1
          ],
          "destination": [
            "voice",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "voice",
            0
          ],
          "destination": [
            "transition",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transition",
            0
          ],
          "destination": [
            "offFirst",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "offFirst",
            0
          ],
          "destination": [
            "rest",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rest",
            1
          ],
          "destination": [
            "new",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "Root",
            0
          ],
          "destination": [
            "pitch",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "new",
            0
          ],
          "destination": [
            "pitch",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pitch",
            0
          ],
          "destination": [
            "savePitch",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "savePitch",
            1
          ],
          "destination": [
            "held",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "offFirst",
            1
          ],
          "destination": [
            "held",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "held",
            0
          ],
          "destination": [
            "active",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "active",
            1
          ],
          "destination": [
            "release",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "release",
            0
          ],
          "destination": [
            "clear",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "clear",
            0
          ],
          "destination": [
            "held",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "savePitch",
            0
          ],
          "destination": [
            "on",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "release",
            3
          ],
          "destination": [
            "off",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "release",
            1
          ],
          "destination": [
            "center",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "release",
            0
          ],
          "destination": [
            "neutral",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "neutral",
            0
          ],
          "destination": [
            "delta",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "order",
            0
          ],
          "destination": [
            "curve",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "curve",
            0
          ],
          "destination": [
            "scale",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "Bend",
            0
          ],
          "destination": [
            "scale",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scale",
            0
          ],
          "destination": [
            "delta",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "delta",
            0
          ],
          "destination": [
            "bytes",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "bytes",
            1
          ],
          "destination": [
            "hi",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "bytes",
            0
          ],
          "destination": [
            "lo",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lo",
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
            "hi",
            0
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
            "pair",
            0
          ],
          "destination": [
            "bend",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "stream",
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
            "on",
            0
          ],
          "destination": [
            "stream",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "off",
            0
          ],
          "destination": [
            "stream",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "center",
            0
          ],
          "destination": [
            "stream",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "bend",
            0
          ],
          "destination": [
            "stream",
            0
          ]
        }
      }
    ],
    "parameters": {
      "Root": [
        "Root",
        "Root",
        0
      ],
      "Bend": [
        "Bend",
        "Bend",
        0
      ],
      "Enable": [
        "Enable",
        "Enable",
        0
      ]
    }
  }
}
