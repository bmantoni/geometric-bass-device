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
    "devicewidth": 235,
    "boxes": [
      {
        "box": {
          "id": "in",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "patching_rect": [
            30,
            30,
            59,
            22
          ],
          "text": "plugin~"
        }
      },
      {
        "box": {
          "id": "out",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "patching_rect": [
            30,
            130,
            66,
            22
          ],
          "text": "plugout~"
        }
      },
      {
        "box": {
          "id": "live",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            150,
            30,
            115,
            22
          ],
          "text": "live.thisdevice"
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
            8,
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
            8,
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
            10,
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
            "in",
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
            "in",
            1
          ],
          "destination": [
            "out",
            1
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
      "linkInspect": [
        "LinkReport",
        "LinkReport",
        0
      ]
    }
  }
}
