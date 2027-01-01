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
      40,
      40,
      650,
      450
    ],
    "openinpresentation": 1,
    "devicewidth": 194,
    "boxes": [
      {
        "box": {
          "id": "in",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "patching_rect": [
            20,
            20,
            87,
            22
          ],
          "text": "plugin~ 1 2"
        }
      },
      {
        "box": {
          "id": "out",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "patching_rect": [
            20,
            170,
            94,
            22
          ],
          "text": "plugout~ 1 2"
        }
      },
      {
        "box": {
          "id": "delay0",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            20,
            90,
            108,
            22
          ],
          "text": "delay~ 512 128"
        }
      },
      {
        "box": {
          "id": "delay1",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            170,
            90,
            108,
            22
          ],
          "text": "delay~ 512 128"
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            10,
            210,
            150,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            8,
            10,
            178,
            23
          ],
          "text": "GB   /   128 samples"
        }
      },
      {
        "box": {
          "id": "label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            10,
            245,
            80,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            8,
            38,
            178,
            23
          ],
          "text": "Unreported"
        }
      },
      {
        "box": {
          "id": "ready",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            350,
            20,
            115,
            22
          ],
          "text": "live.thisdevice"
        }
      },
      {
        "box": {
          "id": "defer",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            350,
            60,
            66,
            22
          ],
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "info",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            350,
            100,
            122,
            22
          ],
          "text": "v8 gb_latency.js"
        }
      },
      {
        "box": {
          "id": "status",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            350,
            160,
            122,
            22
          ],
          "presentation": 1,
          "presentation_rect": [
            8,
            72,
            178,
            54
          ],
          "text": "Checking latency"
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
            "delay0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "delay0",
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
            "delay1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "delay1",
            0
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
            "ready",
            0
          ],
          "destination": [
            "defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "defer",
            0
          ],
          "destination": [
            "info",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "info",
            0
          ],
          "destination": [
            "status",
            0
          ]
        }
      }
    ],
    "parameters": {}
  }
}
