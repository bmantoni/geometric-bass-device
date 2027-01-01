{
  "patcher": {
    "fileversion": 1,
    "classnamespace": "box",
    "latency": 0,
    "appversion": {
      "major": 9,
      "minor": 1,
      "revision": 5,
      "architecture": "x64",
      "modernui": 1
    },
    "rect": [
      50,
      60,
      1000,
      600
    ],
    "openinpresentation": 1,
    "devicewidth": 530,
    "boxes": [
      {
        "box": {
          "id": "inputs",
          "maxclass": "newobj",
          "numinlets": 4,
          "numoutlets": 4,
          "patching_rect": [
            30,
            40,
            117,
            22
          ],
          "outlettype": [
            "signal",
            "signal",
            "signal",
            "signal"
          ],
          "text": "plugin~ 1 2 3 4"
        }
      },
      {
        "box": {
          "id": "outputs",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "patching_rect": [
            30,
            430,
            96,
            22
          ],
          "outlettype": [
            "signal",
            "signal"
          ],
          "text": "plugout~ 1 2"
        }
      },
      {
        "box": {
          "id": "disk",
          "maxclass": "newobj",
          "numinlets": 4,
          "numoutlets": 1,
          "patching_rect": [
            200,
            430,
            89,
            22
          ],
          "text": "sfrecord~ 4"
        }
      },
      {
        "box": {
          "id": "meter0",
          "maxclass": "meter~",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            40,
            340,
            65,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            14,
            51,
            153,
            10
          ]
        }
      },
      {
        "box": {
          "id": "meter1",
          "maxclass": "meter~",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            120,
            340,
            65,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            14,
            66,
            153,
            10
          ]
        }
      },
      {
        "box": {
          "id": "meter2",
          "maxclass": "meter~",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            200,
            340,
            65,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            183,
            51,
            153,
            10
          ]
        }
      },
      {
        "box": {
          "id": "meter3",
          "maxclass": "meter~",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            280,
            340,
            65,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            183,
            66,
            153,
            10
          ]
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            20,
            490,
            369,
            22
          ],
          "text": "GB   /   INPUT LAB      \u2022      ALIGNMENT UNVERIFIED",
          "presentation": 1,
          "presentation_rect": [
            10,
            6,
            340,
            20
          ]
        }
      },
      {
        "box": {
          "id": "label0",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            20,
            525,
            103,
            22
          ],
          "text": "BASS    1 + 2",
          "presentation": 1,
          "presentation_rect": [
            10,
            28,
            150,
            20
          ]
        }
      },
      {
        "box": {
          "id": "label1",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            180,
            525,
            103,
            22
          ],
          "text": "KICK    3 + 4",
          "presentation": 1,
          "presentation_rect": [
            179,
            28,
            150,
            20
          ]
        }
      },
      {
        "box": {
          "id": "api",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            420,
            280,
            138,
            22
          ],
          "text": "v8 gb_input_lab.js"
        }
      },
      {
        "box": {
          "id": "ready",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            420,
            30,
            117,
            22
          ],
          "text": "live.thisdevice"
        }
      },
      {
        "box": {
          "id": "init",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            420,
            67,
            82,
            22
          ],
          "text": "initialize"
        }
      },
      {
        "box": {
          "id": "status",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            380,
            430,
            65,
            22
          ],
          "text": "Idle",
          "presentation": 1,
          "presentation_rect": [
            10,
            135,
            340,
            22
          ]
        }
      },
      {
        "box": {
          "id": "InspectTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            450,
            110,
            65,
            22
          ],
          "text": "Inspect",
          "presentation": 1,
          "presentation_rect": [
            12,
            84,
            76,
            20
          ]
        }
      },
      {
        "box": {
          "id": "Inspect",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            450,
            140,
            65,
            22
          ],
          "varname": "Inspect",
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Inspect",
              "parameter_shortname": "Inspect",
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            12,
            105,
            68,
            22
          ]
        }
      },
      {
        "box": {
          "id": "InspectCmd",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            450,
            190,
            117,
            22
          ],
          "text": "prepend inspect"
        }
      },
      {
        "box": {
          "id": "CaptureTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            575,
            110,
            65,
            22
          ],
          "text": "Capture",
          "presentation": 1,
          "presentation_rect": [
            96,
            84,
            76,
            20
          ]
        }
      },
      {
        "box": {
          "id": "Capture",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            575,
            140,
            65,
            22
          ],
          "varname": "Capture",
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Capture",
              "parameter_shortname": "Capture",
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            96,
            105,
            68,
            22
          ]
        }
      },
      {
        "box": {
          "id": "CaptureCmd",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            575,
            190,
            117,
            22
          ],
          "text": "prepend capture"
        }
      },
      {
        "box": {
          "id": "SourceTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            700,
            110,
            65,
            22
          ],
          "text": "Source",
          "presentation": 1,
          "presentation_rect": [
            180,
            84,
            76,
            20
          ]
        }
      },
      {
        "box": {
          "id": "Source",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            700,
            140,
            65,
            22
          ],
          "varname": "Source",
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Source",
              "parameter_shortname": "Source",
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 128,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            180,
            105,
            68,
            22
          ]
        }
      },
      {
        "box": {
          "id": "SourceCmd",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            700,
            190,
            110,
            22
          ],
          "text": "prepend source"
        }
      },
      {
        "box": {
          "id": "TapTitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            825,
            110,
            65,
            22
          ],
          "text": "Tap",
          "presentation": 1,
          "presentation_rect": [
            264,
            84,
            76,
            20
          ]
        }
      },
      {
        "box": {
          "id": "Tap",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            825,
            140,
            65,
            22
          ],
          "varname": "Tap",
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Tap",
              "parameter_shortname": "Tap",
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 128,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            264,
            105,
            68,
            22
          ]
        }
      },
      {
        "box": {
          "id": "TapCmd",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            825,
            190,
            89,
            22
          ],
          "text": "prepend tap"
        }
      },
      {
        "box": {
          "id": "memory",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            650,
            350,
            178,
            22
          ],
          "text": "buffer~ ---gbring 4000 2"
        }
      },
      {
        "box": {
          "id": "capture",
          "maxclass": "newobj",
          "numinlets": 4,
          "numoutlets": 1,
          "patching_rect": [
            650,
            390,
            199,
            22
          ],
          "text": "record~ ---gbring 2 @loop 1"
        }
      },
      {
        "box": {
          "id": "sync",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            650,
            430,
            94,
            22
          ],
          "text": "snapshot~ 40"
        }
      },
      {
        "box": {
          "id": "low",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            650,
            470,
            66,
            22
          ],
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "poll",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            380,
            475,
            55,
            22
          ],
          "text": "t f b"
        }
      },
      {
        "box": {
          "id": "dsp",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 4,
          "patching_rect": [
            380,
            515,
            73,
            22
          ],
          "text": "dspstate~"
        }
      },
      {
        "box": {
          "id": "sr",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            380,
            555,
            115,
            22
          ],
          "text": "prepend dsprate"
        }
      },
      {
        "box": {
          "id": "position",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            650,
            510,
            122,
            22
          ],
          "text": "prepend position"
        }
      },
      {
        "box": {
          "id": "tx",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 4,
          "patching_rect": [
            650,
            550,
            129,
            22
          ],
          "text": "v8 gb_transmit.js"
        }
      },
      {
        "box": {
          "id": "send",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            650,
            590,
            129,
            22
          ],
          "text": "s gb.m2.frames.v1"
        }
      },
      {
        "box": {
          "id": "frame",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            650,
            630,
            129,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            357,
            15,
            164,
            115
          ],
          "text": "Waiting for input"
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "inputs",
            0
          ],
          "destination": [
            "outputs",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            0
          ],
          "destination": [
            "disk",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            0
          ],
          "destination": [
            "meter0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            1
          ],
          "destination": [
            "outputs",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            1
          ],
          "destination": [
            "disk",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            1
          ],
          "destination": [
            "meter1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            2
          ],
          "destination": [
            "disk",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            2
          ],
          "destination": [
            "meter2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            3
          ],
          "destination": [
            "disk",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            3
          ],
          "destination": [
            "meter3",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ready",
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
            0
          ],
          "destination": [
            "api",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "api",
            0
          ],
          "destination": [
            "disk",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "api",
            1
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
            "Inspect",
            0
          ],
          "destination": [
            "InspectCmd",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "InspectCmd",
            0
          ],
          "destination": [
            "api",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "Capture",
            0
          ],
          "destination": [
            "CaptureCmd",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "CaptureCmd",
            0
          ],
          "destination": [
            "api",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "Source",
            0
          ],
          "destination": [
            "SourceCmd",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "SourceCmd",
            0
          ],
          "destination": [
            "api",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "Tap",
            0
          ],
          "destination": [
            "TapCmd",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "TapCmd",
            0
          ],
          "destination": [
            "api",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tx",
            2
          ],
          "destination": [
            "memory",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tx",
            3
          ],
          "destination": [
            "capture",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "poll",
            1
          ],
          "destination": [
            "dsp",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dsp",
            1
          ],
          "destination": [
            "sr",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sr",
            0
          ],
          "destination": [
            "tx",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            0
          ],
          "destination": [
            "capture",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "inputs",
            2
          ],
          "destination": [
            "capture",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "capture",
            0
          ],
          "destination": [
            "sync",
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
            "poll",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "poll",
            0
          ],
          "destination": [
            "position",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "position",
            0
          ],
          "destination": [
            "tx",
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
            "tx",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tx",
            0
          ],
          "destination": [
            "send",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tx",
            1
          ],
          "destination": [
            "frame",
            0
          ]
        }
      }
    ],
    "parameters": {
      "Inspect": [
        "Inspect",
        "Inspect",
        0
      ],
      "Capture": [
        "Capture",
        "Capture",
        0
      ],
      "Source": [
        "Source",
        "Source",
        0
      ],
      "Tap": [
        "Tap",
        "Tap",
        0
      ]
    }
  }
}
