# YouTube Clone

This project is a simple but (not fully) working clone of YouTube, that presents real data by scrapping 'em from YouTube.

The objective of this project is just to practice CSS Flexbox concepts presented by [`Michele Ambrosio`](https://github.com/micheleambrosio) at [DIO frontend classes](https://web.dio.me/track/santander-2025-front-end).

## ToDo

- [ ] Home page
- [x] Video page
- [x] Video download feature
- [ ] Search page
- [ ] Make the search bar actually search (redirect to search page)
- [ ] Channel page

## About

To be able to present a rich experience, this project was made using express.js, so I could add a backend to provide data from YouTube, and since I don't wanted to use the YouTube API, I created a web scrapper that gets all the data I wanted, that is available public to everyone who has access to YouTube.

The project also includes a video download feature that allows users to download YouTube videos directly from the video page.

**Disclaimer:** This project is for educational purposes only. Downloading YouTube videos may violate YouTube's Terms of Service. Use at your own risk.

### Core Technologies

- **cheerio** and **puppeteer** to scrap data from YouTube
- **youtube-dl-exec** for downloading YouTube videos
- **express.js** to serve the backend routes and frontend files
- **typescript** to have a better dev experience (i love typed languages)
- **html**, **css**, **js** the base for every website, right?
- **nodejs** well... express runs over node.js

### Scripts

- `build` - you know, it transpiles typescript into js and save everything to `dist/` folder
- `start` - it starts the builded (aka production) version of the project
- `dev` - uses ts-node-dev to run a dev environment that updates on every change in the project

## Routes

- `localhost:3000/` - later it will be a home page but by now it will do the same as `/watch` route
- `localhost:3000/watch` - load the youtube video that I was using to test during the development (it is cool a music, not my Minecraft mod presentation), except if you pass `/watch?v=AnotherRealVideoID` cuz then you will go straight to another video
- `localhost:3000/api` - will load a simple API doc that I created without following OpenAPI pattern or any other. (I just wanted a simple doc)
- `localhost:3000/api/youtube` - will get data from youtube related to the provided url
- `localhost:3000/api/youtube/download` - will download a video with the provided youtube url

### Team

Me, [`Aaron Carneiro`](https://github.com/euaaron) and a bit of GPT-5, who did a few fixes in the web scrapper and Grok Code 1 who made the download button work by creating a /api/youtube/download route that uses youtube-dl-exec to download the video.

> Disclaimer: this code is "uma zona" cuz I decided to use express thinking that the backend would be simple and small, but in the end it became a mess... for the next version I'll use Next.js and React like most of my projects.
