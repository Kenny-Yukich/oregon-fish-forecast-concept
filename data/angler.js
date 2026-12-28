/* Angler posts: word of mouth from public social media. Written by scripts/fetch-angler.mjs; edit that script, not this file.
   Posts from public Facebook groups and TikTok are collected with Apify and read by Claude every week.
   - Summaries are short and general. No names, handles or photos.
   - `where` says when a post was on another section of the river or did not say where on the river it was.
   - `scoring: true` only for a catch or guide report on this water, with the section unstated or on this reach.
     Angler posts can only raise a score, never lower it (see assets/member-preview.js), and only for 14 days.
   - Posts stay for 30 days. `elsewhere` lists waters anglers talked about that are not in the guide yet.
   - `read_log` counts the posts read, by the day they were posted; `reviewed` is the total for the last 30 days. */
window.ORFF_ANGLER = {
  "checked_on": "2026-12-28",
  "window_start": "2026-11-28",
  "reviewed": {
    "facebook_posts": 360,
    "tiktok_videos": 29
  },
  "sources": [
    {
      "label": "Oregon Fishing (public Facebook group, about 38,000 people)",
      "url": "https://www.facebook.com/groups/1552453421736697/"
    },
    {
      "label": "Oregon Fishing Network (public Facebook group, about 4,000 people)",
      "url": "https://www.facebook.com/groups/474041098053000/"
    },
    {
      "label": "Rogue River, Chetco River, Elk River, & Sixes River Fishing Reports (public Facebook group, about 11,500 people)",
      "url": "https://www.facebook.com/groups/672427923442117/"
    },
    {
      "label": "TikTok #oregonfishing and Oregon fishing creators",
      "url": "https://www.tiktok.com/tag/oregonfishing"
    }
  ],
  "waters": {
    "detroit-lake-mongold": [
      {
        "date": "2026-12-18",
        "platform": "Facebook",
        "kind": "mention",
        "where": "Detroit Lake, section not stated",
        "note": "One angler found Detroit Lake slow, while a commenter reported catching a limit there midweek.",
        "signal": "mixed",
        "scoring": false,
        "url": "https://www.facebook.com/groups/1552453421736697/permalink/4495309604117716/"
      }
    ],
    "diamond-lake": [
      {
        "date": "2026-12-14",
        "platform": "Facebook",
        "kind": "conditions",
        "where": "At the resort, not the Lake Creek and north-shore area",
        "note": "Air temperature at 27 degrees and ice beginning to form on the lake, with ice fishing season approaching.",
        "signal": "neutral",
        "scoring": false,
        "url": "https://www.facebook.com/groups/474041098053000/permalink/1443607564429677/"
      }
    ],
    "lake-billy-chinook-crooked-arm": [
      {
        "date": "2026-12-23",
        "platform": "Facebook",
        "kind": "guide",
        "where": "Lake Billy Chinook, arm not stated",
        "note": "A guide fished the lake for winter kokanee today and shared an update on the bite and the tackle used.",
        "signal": "neutral",
        "scoring": true,
        "url": "https://www.facebook.com/groups/474041098053000/permalink/1453236620133438/"
      },
      {
        "date": "2026-12-23",
        "platform": "TikTok",
        "kind": "guide",
        "where": "Lake Billy Chinook, arm not stated",
        "note": "A guide video update on winter kokanee fishing at the lake today, with the tackle that was being used.",
        "signal": "neutral",
        "scoring": true,
        "url": "https://www.tiktok.com/@chrome.diggers.gu/video/7722685085056634125"
      },
      {
        "date": "2026-12-13",
        "platform": "Facebook",
        "kind": "guide",
        "where": "Lake Billy Chinook, arm not stated",
        "note": "Guide trolled up a couple of bull trout on a 22°F morning, then jigged kokanee at 65-120 feet with a good bite.",
        "signal": "positive",
        "scoring": true,
        "url": "https://www.facebook.com/groups/474041098053000/permalink/1442903914500042/"
      },
      {
        "date": "2026-12-11",
        "platform": "Facebook",
        "kind": "guide",
        "where": "Lake Billy Chinook, arm not stated",
        "note": "Guide trolled for kokanee in 49°F water, working from 60-75 feet in the morning to 85-100 feet later in the day.",
        "signal": "positive",
        "scoring": true,
        "url": "https://www.facebook.com/groups/474041098053000/permalink/1441039054686528/"
      }
    ],
    "deschutes-river-tumalo": [
      {
        "date": "2026-12-05",
        "platform": "TikTok",
        "kind": "catch",
        "where": "In Bend, upstream of this reach",
        "note": "Fly angler caught rainbow trout on the Deschutes in Bend on a freezing cold day.",
        "signal": "positive",
        "scoring": false,
        "url": "https://www.tiktok.com/@outdoorguy35/video/7715938034478320909"
      },
      {
        "date": "2026-12-04",
        "platform": "TikTok",
        "kind": "catch",
        "where": "In Bend, upstream of this reach",
        "note": "Quick one-hour fly fishing session on the Deschutes in Bend produced rainbow trout.",
        "signal": "positive",
        "scoring": false,
        "url": "https://www.tiktok.com/@outdoorguy35/video/7715610871669542158"
      }
    ],
    "middle-deschutes-culver": [
      {
        "date": "2026-11-28",
        "platform": "TikTok",
        "kind": "catch",
        "where": "Cline Falls near Redmond, upstream of this reach",
        "note": "Angler fished fast water at Cline Falls, lost two lures and caught nothing; easy access and good wading.",
        "signal": "negative",
        "scoring": false,
        "url": "https://www.tiktok.com/@kennyyukich/video/7713426014801595662"
      }
    ],
    "rogue-river-touvelle": [
      {
        "date": "2026-12-19",
        "platform": "Facebook",
        "kind": "catch",
        "where": "Rogue, section not stated",
        "note": "An angler fishing solo reported a winter steelhead trip on the Rogue River.",
        "signal": "positive",
        "scoring": true,
        "url": "https://www.facebook.com/groups/672427923442117/permalink/2121839535167608/"
      }
    ],
    "rogue-river-grants-pass": [
      {
        "date": "2026-12-28",
        "platform": "TikTok",
        "kind": "catch",
        "where": "Wolf Creek area, downstream of Grants Pass",
        "note": "A good day fly fishing for steelhead from a boat on the Rogue.",
        "signal": "positive",
        "scoring": false,
        "url": "https://www.tiktok.com/@mtngirlmeg/video/7724495321392287006"
      },
      {
        "date": "2026-12-11",
        "platform": "Facebook",
        "kind": "guide",
        "where": "Rogue, section not stated; guide trip tied to Grants Pass",
        "note": "Guide offering Rogue steelhead trips says steelhead fishing has been good lately.",
        "signal": "positive",
        "scoring": true,
        "url": "https://www.facebook.com/groups/672427923442117/permalink/2118246428860252/"
      }
    ],
    "chetco-river-loeb": [
      {
        "date": "2026-12-01",
        "platform": "Facebook",
        "kind": "conditions",
        "where": "",
        "note": "Loeb gate was still locked mid-morning, reportedly because the river is running high.",
        "signal": "neutral",
        "scoring": false,
        "url": "https://www.facebook.com/groups/672427923442117/permalink/2107296729955222/"
      }
    ],
    "henry-hagg-lake": [
      {
        "date": "2026-12-20",
        "platform": "TikTok",
        "kind": "catch",
        "where": "",
        "note": "Angler caught a small trout at Hagg Lake during winter fishing.",
        "signal": "positive",
        "scoring": true,
        "url": "https://www.tiktok.com/@juniorvision.era/video/7721549338295455007"
      }
    ],
    "willamette-river-cathedral-park": [
      {
        "date": "2026-12-26",
        "platform": "Facebook",
        "kind": "catch",
        "where": "Kelley Point Park at the Willamette mouth, downstream of this reach",
        "note": "A small juvenile fish, likely a staghorn sculpin, was caught at Kelley Point Park.",
        "signal": "positive",
        "scoring": false,
        "url": "https://www.facebook.com/groups/1552453421736697/permalink/4504561426525867/"
      }
    ]
  },
  "elsewhere": [
    {
      "water": "Columbia River",
      "note": "December boat trip on the Columbia produced a couple of bass, but walleye would not bite.",
      "posts": 2,
      "latest": "2026-12-20"
    },
    {
      "water": "Winchester Bay",
      "note": "Crabbing trip produced four limits of crab, which were reported in great shape.",
      "posts": 2,
      "latest": "2026-12-14"
    },
    {
      "water": "Yaquina Bay",
      "note": "An invasive European green crab was pulled up while crabbing off a dock in the bay the day before posting.",
      "posts": 1,
      "latest": "2026-12-28"
    },
    {
      "water": "Walter Wirth Lake",
      "note": "Wirth Lake is scheduled for a trout stocking this week.",
      "posts": 1,
      "latest": "2026-12-19"
    }
  ],
  "elsewhere_posts": [
    {
      "date": "2026-12-28",
      "state": "OR",
      "water": "Yaquina Bay",
      "note": "An invasive European green crab was pulled up while crabbing off a dock in the bay the day before posting.",
      "url": "https://www.facebook.com/groups/474041098053000/permalink/1458049032985530/"
    },
    {
      "date": "2026-12-20",
      "state": "OR",
      "water": "Columbia River",
      "note": "December boat trip on the Columbia produced a couple of bass, but walleye would not bite.",
      "url": "https://www.tiktok.com/@sobobberfishing/video/7721513224981449998"
    },
    {
      "date": "2026-12-19",
      "state": "OR",
      "water": "Walter Wirth Lake",
      "note": "Wirth Lake is scheduled for a trout stocking this week.",
      "url": "https://www.tiktok.com/@oregontalks/video/7721174777452432653"
    },
    {
      "date": "2026-12-18",
      "state": "OR",
      "water": "Columbia River",
      "note": "Reposted clip of a giant white sturgeon, estimated around 500 pounds, caught on the Columbia River.",
      "url": "https://www.tiktok.com/@catfish.world.official/video/7720595259796753703"
    },
    {
      "date": "2026-12-14",
      "state": "OR",
      "water": "Winchester Bay",
      "note": "Crabbing trip produced four limits of crab, which were reported in great shape.",
      "url": "https://www.facebook.com/groups/474041098053000/permalink/1443960514394382/"
    },
    {
      "date": "2026-12-12",
      "state": "OR",
      "water": "Winchester Bay",
      "note": "Crabbing is open out of Winchester Bay and was good the day of the post.",
      "url": "https://www.facebook.com/groups/474041098053000/permalink/1441790947944672/"
    }
  ],
  "read_log": [
    {
      "date": "2026-11-28",
      "facebook_posts": 9,
      "tiktok_videos": 1
    },
    {
      "date": "2026-11-29",
      "facebook_posts": 10,
      "tiktok_videos": 1
    },
    {
      "date": "2026-11-30",
      "facebook_posts": 9,
      "tiktok_videos": 3
    },
    {
      "date": "2026-12-01",
      "facebook_posts": 15,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-02",
      "facebook_posts": 12,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-03",
      "facebook_posts": 4,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-04",
      "facebook_posts": 14,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-05",
      "facebook_posts": 12,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-06",
      "facebook_posts": 13,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-07",
      "facebook_posts": 13,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-08",
      "facebook_posts": 8,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-09",
      "facebook_posts": 12,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-10",
      "facebook_posts": 8,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-11",
      "facebook_posts": 11,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-12",
      "facebook_posts": 12,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-13",
      "facebook_posts": 9,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-14",
      "facebook_posts": 26,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-15",
      "facebook_posts": 9,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-16",
      "facebook_posts": 10,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-17",
      "facebook_posts": 8,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-18",
      "facebook_posts": 17,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-19",
      "facebook_posts": 13,
      "tiktok_videos": 2
    },
    {
      "date": "2026-12-20",
      "facebook_posts": 7,
      "tiktok_videos": 3
    },
    {
      "date": "2026-12-21",
      "facebook_posts": 9,
      "tiktok_videos": 1
    },
    {
      "date": "2026-12-22",
      "facebook_posts": 13,
      "tiktok_videos": 2
    },
    {
      "date": "2026-12-23",
      "facebook_posts": 15,
      "tiktok_videos": 2
    },
    {
      "date": "2026-12-24",
      "facebook_posts": 9,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-25",
      "facebook_posts": 16,
      "tiktok_videos": 2
    },
    {
      "date": "2026-12-26",
      "facebook_posts": 14,
      "tiktok_videos": 2
    },
    {
      "date": "2026-12-27",
      "facebook_posts": 17,
      "tiktok_videos": 0
    },
    {
      "date": "2026-12-28",
      "facebook_posts": 6,
      "tiktok_videos": 1
    }
  ]
};
