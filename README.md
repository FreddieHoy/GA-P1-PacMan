# PacMan

A browser version of the arcade classic, built with vanilla JavaScript, HTML and CSS. It was my first coding project, made in one week in 2019 during General Assembly's Software Engineering Immersive.

**Play it:** https://freddiehoy.github.io/GA-P1-PacMan/

![PacMan screenshot](https://user-images.githubusercontent.com/51379192/61525224-dcf84400-aa0f-11e9-87b7-6162992fc5f3.png)

## How to play

- Click **Start**, then steer PacMan with the arrow keys.
- Eat every dot to win. Each dot is worth 10 points.
- Eat an orange power pill and the ghosts turn white and run for 6 seconds. Catch one for 200 points.
- The blue tunnels on each side warp you to the other side of the board.
- If a ghost catches you, the game is over. Your best score and time stay in the TopScore box until you reload the page.

## Run it locally

There's no build step and there are no dependencies. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Write-up

My original project write-up, covering the brief, the approach and the ghost logic, is in [docs/write-up.md](docs/write-up.md).
