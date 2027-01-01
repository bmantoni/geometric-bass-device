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
      1350,
      1060
    ],
    "openinpresentation": 1,
    "devicewidth": 763,
    "boxes": [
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
            470,
            12,
            54,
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
            481,
            38,
            23,
            23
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
          "text": "i -1"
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
          "text": "sel -1"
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
          "text": "-1"
        }
      },
      {
        "box": {
          "id": "on",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            300,
            645,
            90,
            22
          ],
          "text": "145 $1 $2"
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
      },
      {
        "box": {
          "id": "editor",
          "text": "v8 gb_radial_engine.js",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 4,
          "patching_rect": [
            930,
            285,
            178,
            22
          ]
        }
      },
      {
        "box": {
          "id": "live",
          "text": "live.thisdevice",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            600,
            10,
            119,
            22
          ]
        }
      },
      {
        "box": {
          "id": "init",
          "text": "t b b",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            600,
            50,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "default",
          "text": "initialize",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            600,
            90,
            84,
            22
          ]
        }
      },
      {
        "box": {
          "id": "state",
          "text": "pattr gbstate",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            860,
            365,
            105,
            22
          ],
          "restore": [
            "empty"
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0,
            "thru": 2
          },
          "varname": "gbstate",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Groove",
              "parameter_shortname": "Groove",
              "parameter_type": 3,
              "parameter_invisible": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "restore",
          "text": "prepend restore",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            1000,
            410,
            119,
            22
          ]
        }
      },
      {
        "box": {
          "id": "publish",
          "text": "t l b",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            720,
            315,
            63,
            22
          ]
        }
      },
      {
        "box": {
          "id": "plan",
          "text": "unpack i i",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            610,
            345,
            84,
            22
          ]
        }
      },
      {
        "box": {
          "id": "invalidate",
          "text": "set -2",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            730,
            360,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "idle",
          "text": "0 0 0 8192",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            35,
            330,
            84,
            22
          ]
        }
      },
      {
        "box": {
          "id": "address",
          "text": "expr (int($f1 * 960.) % ($i2 + ($i2 == 0))) + $i3",
          "maxclass": "newobj",
          "numinlets": 3,
          "numoutlets": 1,
          "patching_rect": [
            300,
            220,
            357,
            22
          ]
        }
      },
      {
        "box": {
          "id": "lookup",
          "text": "coll @embed 0",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 4,
          "patching_rect": [
            185,
            300,
            105,
            22
          ]
        }
      },
      {
        "box": {
          "id": "row",
          "text": "unpack i i i i",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 4,
          "patching_rect": [
            190,
            360,
            112,
            22
          ]
        }
      },
      {
        "box": {
          "id": "times",
          "text": "t f f f",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            500,
            80,
            63,
            22
          ]
        }
      },
      {
        "box": {
          "id": "cycle",
          "text": "expr int($f1 * 960.) / ($i2 + ($i2 == 0))",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            550,
            125,
            301,
            22
          ]
        }
      },
      {
        "box": {
          "id": "cycleChange",
          "text": "change",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            560,
            165,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "rewind",
          "text": "t f f",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            850,
            700,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "earlier",
          "text": "< 0.",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            850,
            750,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "back",
          "text": "sel 1",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            850,
            790,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "cut",
          "text": "t b b",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            40,
            245,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "playChange",
          "text": "change -1",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            30,
            145,
            77,
            22
          ]
        }
      },
      {
        "box": {
          "id": "stopped",
          "text": "sel 0",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            30,
            185,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "rowOrder",
          "text": "t b i",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            200,
            408,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "rowBend",
          "text": "i 8192",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            15,
            600,
            56,
            22
          ]
        }
      },
      {
        "box": {
          "id": "attack",
          "text": "pack i i",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            300,
            605,
            70,
            22
          ]
        }
      },
      {
        "box": {
          "id": "dial",
          "maxclass": "v8ui",
          "filename": "gb_radial_ui.js",
          "textfile": {
            "filename": "gb_radial_ui.js",
            "flags": 0,
            "embed": 0,
            "autowatch": 0
          },
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 0,
          "patching_rect": [
            800,
            510,
            460,
            160
          ],
          "presentation": 1,
          "presentation_rect": [
            4,
            3,
            460,
            160
          ]
        }
      },
      {
        "box": {
          "id": "popup",
          "maxclass": "newobj",
          "text": "p Radial",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            900,
            740,
            110,
            22
          ],
          "patcher": {
            "fileversion": 1,
            "rect": [
              120,
              90,
              900,
              700
            ],
            "title": "GB Radial",
            "toolbarvisible": 0,
            "enablehscroll": 0,
            "enablevscroll": 0,
            "openinpresentation": 0,
            "boxes": [
              {
                "box": {
                  "id": "input",
                  "maxclass": "inlet",
                  "patching_rect": [
                    10,
                    735,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 0,
                  "numoutlets": 1,
                  "index": 1
                }
              },
              {
                "box": {
                  "id": "route",
                  "maxclass": "newobj",
                  "patching_rect": [
                    10,
                    770,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 1,
                  "numoutlets": 2,
                  "text": "route expand"
                }
              },
              {
                "box": {
                  "id": "flags",
                  "maxclass": "message",
                  "patching_rect": [
                    140,
                    770,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 2,
                  "numoutlets": 1,
                  "text": "window flags float grow close, window exec"
                }
              },
              {
                "box": {
                  "id": "window",
                  "maxclass": "newobj",
                  "patching_rect": [
                    140,
                    810,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 1,
                  "numoutlets": 2,
                  "text": "thispatcher"
                }
              },
              {
                "box": {
                  "id": "start",
                  "maxclass": "message",
                  "patching_rect": [
                    260,
                    770,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 2,
                  "numoutlets": 1,
                  "text": "expanded"
                }
              },
              {
                "box": {
                  "id": "canvas",
                  "maxclass": "v8ui",
                  "filename": "gb_radial_ui.js",
                  "textfile": {
                    "filename": "gb_radial_ui.js",
                    "flags": 0,
                    "embed": 0,
                    "autowatch": 0
                  },
                  "numinlets": 1,
                  "numoutlets": 2,
                  "outlettype": [
                    "",
                    ""
                  ],
                  "parameter_enable": 0,
                  "patching_rect": [
                    0,
                    0,
                    900,
                    700
                  ],
                  "presentation": 0,
                  "presentation_rect": [
                    4,
                    3,
                    460,
                    160
                  ]
                }
              },
              {
                "box": {
                  "id": "changes",
                  "maxclass": "outlet",
                  "patching_rect": [
                    400,
                    770,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 1,
                  "numoutlets": 0,
                  "index": 1
                }
              },
              {
                "box": {
                  "id": "selection",
                  "maxclass": "outlet",
                  "patching_rect": [
                    520,
                    770,
                    100,
                    22
                  ],
                  "hidden": 1,
                  "numinlets": 1,
                  "numoutlets": 0,
                  "index": 2
                }
              }
            ],
            "lines": [
              {
                "patchline": {
                  "source": [
                    "input",
                    0
                  ],
                  "destination": [
                    "route",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "route",
                    1
                  ],
                  "destination": [
                    "canvas",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "route",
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
                    0
                  ],
                  "destination": [
                    "window",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "route",
                    0
                  ],
                  "destination": [
                    "start",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "start",
                    0
                  ],
                  "destination": [
                    "canvas",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "canvas",
                    0
                  ],
                  "destination": [
                    "changes",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "canvas",
                    1
                  ],
                  "destination": [
                    "selection",
                    0
                  ]
                }
              }
            ]
          }
        }
      },
      {
        "box": {
          "id": "expand",
          "maxclass": "message",
          "text": "Expand",
          "patching_rect": [
            760,
            705,
            76,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "presentation": 1,
          "presentation_rect": [
            469,
            82,
            54,
            23
          ]
        }
      },
      {
        "box": {
          "id": "openOrder",
          "maxclass": "newobj",
          "text": "t b b",
          "patching_rect": [
            760,
            740,
            76,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "openMsg",
          "maxclass": "message",
          "text": "open",
          "patching_rect": [
            700,
            780,
            76,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "openPanel",
          "maxclass": "newobj",
          "text": "pcontrol",
          "patching_rect": [
            700,
            820,
            76,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "resizeMsg",
          "maxclass": "message",
          "text": "expand",
          "patching_rect": [
            810,
            820,
            76,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "limit",
          "maxclass": "newobj",
          "text": "qlim 33",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            120,
            900,
            124,
            22
          ]
        }
      },
      {
        "box": {
          "id": "phase",
          "maxclass": "newobj",
          "text": "prepend playhead",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            252,
            900,
            124,
            22
          ]
        }
      },
      {
        "box": {
          "id": "playing",
          "maxclass": "newobj",
          "text": "change -1",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            384,
            900,
            124,
            22
          ]
        }
      },
      {
        "box": {
          "id": "low",
          "maxclass": "newobj",
          "text": "deferlow",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            516,
            900,
            124,
            22
          ]
        }
      },
      {
        "box": {
          "id": "status",
          "maxclass": "newobj",
          "text": "prepend running",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            648,
            900,
            124,
            22
          ]
        }
      },
      {
        "box": {
          "id": "linkInit",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            380,
            980,
            80,
            22
          ],
          "text": "initialize"
        }
      },
      {
        "box": {
          "id": "linkBus",
          "maxclass": "newobj",
          "numinlets": 0,
          "numoutlets": 1,
          "patching_rect": [
            500,
            980,
            129,
            22
          ],
          "text": "r gb.m2.frames.v1"
        }
      },
      {
        "box": {
          "id": "linkLow",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            500,
            1020,
            66,
            22
          ],
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "linkRx",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            500,
            1060,
            122,
            22
          ],
          "text": "v8 gb_receive.js"
        }
      },
      {
        "box": {
          "id": "linkTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            800,
            1000,
            164,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            536,
            12,
            215,
            22
          ],
          "text": "GB   /   BEAT LINK LAB"
        }
      },
      {
        "box": {
          "id": "linkDisplay",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            800,
            1040,
            59,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            536,
            40,
            213,
            54
          ],
          "text": "Waiting"
        }
      },
      {
        "box": {
          "id": "linkInspect",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            700,
            980,
            55,
            22
          ],
          "varname": "LinkReport",
          "parameter_enable": 1,
          "presentation": 1,
          "presentation_rect": [
            538,
            108,
            40,
            22
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "LinkReport",
              "parameter_shortname": "LinkReport",
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "linkCmd",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            700,
            1020,
            115,
            22
          ],
          "text": "prepend inspect"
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
          ],
          "order": 0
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
          ],
          "order": 0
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
          ],
          "order": 1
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
      },
      {
        "patchline": {
          "source": [
            "live",
            0
          ],
          "destination": [
            "init",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            1
          ],
          "destination": [
            "state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            0
          ],
          "destination": [
            "default",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "default",
            0
          ],
          "destination": [
            "editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "editor",
            2
          ],
          "destination": [
            "state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "state",
            0
          ],
          "destination": [
            "restore",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore",
            0
          ],
          "destination": [
            "editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "editor",
            0
          ],
          "destination": [
            "lookup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "editor",
            1
          ],
          "destination": [
            "publish",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "publish",
            1
          ],
          "destination": [
            "invalidate",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "invalidate",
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
            "publish",
            0
          ],
          "destination": [
            "plan",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "plan",
            1
          ],
          "destination": [
            "address",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "plan",
            0
          ],
          "destination": [
            "address",
            1
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "pos",
            0
          ],
          "destination": [
            "times",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "times",
            0
          ],
          "destination": [
            "address",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "times",
            1
          ],
          "destination": [
            "cycle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "plan",
            0
          ],
          "destination": [
            "cycle",
            1
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "cycle",
            0
          ],
          "destination": [
            "cycleChange",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "cycleChange",
            0
          ],
          "destination": [
            "cut",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "times",
            2
          ],
          "destination": [
            "rewind",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rewind",
            1
          ],
          "destination": [
            "earlier",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rewind",
            0
          ],
          "destination": [
            "earlier",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "earlier",
            0
          ],
          "destination": [
            "back",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "back",
            0
          ],
          "destination": [
            "cut",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "cut",
            1
          ],
          "destination": [
            "idle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "cut",
            0
          ],
          "destination": [
            "invalidate",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "address",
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
            "lookup",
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
            "playChange",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "playChange",
            0
          ],
          "destination": [
            "stopped",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "stopped",
            0
          ],
          "destination": [
            "cut",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "idle",
            0
          ],
          "destination": [
            "row",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lookup",
            0
          ],
          "destination": [
            "row",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "row",
            3
          ],
          "destination": [
            "rowBend",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "row",
            1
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
            "row",
            0
          ],
          "destination": [
            "rowOrder",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rowOrder",
            1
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
            "rowOrder",
            0
          ],
          "destination": [
            "rowBend",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rowBend",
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
            "row",
            2
          ],
          "destination": [
            "attack",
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
            "attack",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "attack",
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
            "expand",
            0
          ],
          "destination": [
            "openOrder",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "openOrder",
            1
          ],
          "destination": [
            "openMsg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "openMsg",
            0
          ],
          "destination": [
            "openPanel",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "openPanel",
            0
          ],
          "destination": [
            "popup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "openOrder",
            0
          ],
          "destination": [
            "resizeMsg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "resizeMsg",
            0
          ],
          "destination": [
            "popup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "editor",
            3
          ],
          "destination": [
            "popup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "popup",
            0
          ],
          "destination": [
            "editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dial",
            1
          ],
          "destination": [
            "popup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "popup",
            1
          ],
          "destination": [
            "dial",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dial",
            0
          ],
          "destination": [
            "editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "editor",
            3
          ],
          "destination": [
            "dial",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sync",
            6
          ],
          "destination": [
            "limit",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "limit",
            0
          ],
          "destination": [
            "phase",
            0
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
            "playing",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "playing",
            0
          ],
          "destination": [
            "low",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "low",
            0
          ],
          "destination": [
            "status",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "phase",
            0
          ],
          "destination": [
            "dial",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "status",
            0
          ],
          "destination": [
            "dial",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "phase",
            0
          ],
          "destination": [
            "popup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "status",
            0
          ],
          "destination": [
            "popup",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "live",
            0
          ],
          "destination": [
            "linkInit",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linkBus",
            0
          ],
          "destination": [
            "linkLow",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linkLow",
            0
          ],
          "destination": [
            "linkRx",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linkInit",
            0
          ],
          "destination": [
            "linkRx",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linkInspect",
            0
          ],
          "destination": [
            "linkCmd",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linkCmd",
            0
          ],
          "destination": [
            "linkRx",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linkRx",
            0
          ],
          "destination": [
            "linkDisplay",
            0
          ]
        }
      }
    ],
    "parameters": {
      "Enable": [
        "Enable",
        "Enable",
        0
      ],
      "state": [
        "Groove",
        "Groove",
        0
      ],
      "linkInspect": [
        "LinkReport",
        "LinkReport",
        0
      ]
    }
  }
}
