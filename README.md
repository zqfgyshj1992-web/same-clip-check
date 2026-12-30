# Same clip check

Load two video files and see whether one is a copy of the other, even after compression, mirroring, small crops, captions or added black bars.

**Use it:** https://zqfgyshj1992-web.github.io/same-clip-check/

Everything runs in the browser. `match.js` has no dependencies:

1. Sample both clips at 4 frames per second, 64x36, in grey.
2. Drop bars: rows and columns at the edge that never change.
3. Turn each frame into a 64-bit difference hash. Skip blank frames.
4. Slide one list of hashes along the other, as it is and mirrored, and keep the lowest average difference.

## Results

`node test.js source.mp4 [different.mp4 ...]` makes 12 edited copies with ffmpeg and scores them. On four clips (rocket launch, two aerial shots, screen recording), average bits that differ out of 64:

| Copy | Launch | Aerial 1 | Aerial 2 | Screen rec. |
|---|---|---|---|---|
| same file | 0.1 | 0.3 | 0.1 | 3.9 |
| 4 s cut from the middle | 0.3 | 0.4 | 0.0 | 3.9 |
| 240 px, heavy compression | 2.0 | 2.1 | 1.1 | 14.9 |
| brighter, more contrast | 0.9 | 0.5 | 0.1 | 5.8 |
| caption bar on bottom 15% | 6.3 | 9.0 | 17.6 | 11.8 |
| cropped 5% per side | 7.0 | 5.9 | 8.5 | 17.7 |
| cropped 15% per side | 16.4 | 12.4 | 13.3 | 24.1 |
| cropped 25% per side | 20.6 | 16.4 | 22.8 | 24.5 |
| black bars to 9:16 | 1.9 | 1.6 | 1.6 | 9.8 |
| mirrored | 3.9 | 2.4 | 2.8 | 7.2 |
| sped up 1.25x | 6.9 | 4.0 | 0.8 | 8.2 |
| mirrored + bars + 5% crop | 6.4 | 5.3 | 8.3 | 14.0 |

Eight comparisons between different clips scored 23.1 to 30.4. The page calls 10 or less a match and 10 to 20 unclear. Four clips is a small test.

Made by the team behind [RevideoSearch](https://revideosearch.com/). Written with help from Claude. MIT license.
