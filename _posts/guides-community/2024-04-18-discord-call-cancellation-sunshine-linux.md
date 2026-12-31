---
layout: post
title: Discord Call Cancellation in Sunshine on Linux
github_repository: LizardByte/LizardByte.github.io
github_badges:
  - follow
  - stars
reading_time: true
tags:
  - community-guide
  - community-guide-sunshine
  - linux
  - sunshine
  - discord
comments: true
authors:
  - github: RickAndTired
thumbnail: /assets/img/banners/posts/2024-04-18-discord-call-cancellation-sunshine-linux.png
share_image: /assets/img/banners/posts/2024-04-18-discord-call-cancellation-sunshine-linux.png
---

1. Set your normal *Sound Output* volume to 100%

   ![]({{ '/assets/img/posts/2024-04-18-discord-call-cancellation-sunshine-linux/01.png' | relative_url }})

2. Start Sunshine

3. Set *Sound Output* to *sink-sunshine-stereo* (if it isn't automatic)

   ![]({{ '/assets/img/posts/2024-04-18-discord-call-cancellation-sunshine-linux/02.png' | relative_url }})

4. In Discord, right click *Deafen* and select your normal *Output Device*.
  This is also where you will need to adjust output volume for Discord calls

   ![]({{ '/assets/img/posts/2024-04-18-discord-call-cancellation-sunshine-linux/03.png' | relative_url }})

5. Open *qpwgraph*

   ![]({{ '/assets/img/posts/2024-04-18-discord-call-cancellation-sunshine-linux/04.png' | relative_url }})

6. Connect `sunshine [sunshine-record]` to your normal *Output Device*
   * Drag `monitor_FL` to `playback_FL`
   * Drag `monitor_FR` to `playback_FR`

   ![]({{ '/assets/img/posts/2024-04-18-discord-call-cancellation-sunshine-linux/05.png' | relative_url }})
