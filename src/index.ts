/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import cors from 'cors';
import express from 'express';
import path from 'path';

import { YoutubeRouter } from './api/youtube/youtube.route';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || 'localhost';
const PROTOCOL = process.env.PROTOCOL || 'http';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', express.static('src/api/docs'));
app.use('/api/youtube/', YoutubeRouter);

// Serve the watch page directly to prevent redirect
app.get('/watch', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'src/app/index.html'));
});

// Serve the app (HTML + assets) statically so styles/scripts are accessible
app.use('/watch', express.static('src/app', { redirect: false }));
app.use(express.static('src/app', { redirect: false }));

function startServer(port: number, maxPort: number = port + 10) {
  if (port > maxPort) {
    console.error('No available ports found');
    process.exit(1);
  }

  const server = app.listen(port, () => {
    const serverUrl = `${PROTOCOL}://${HOST}:${port}`;
    // Server startup message - important for debugging and monitoring

    console.log(`🛰️ YouTube Clone server is running on ${serverUrl}`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying ${port + 1}...`);
      startServer(port + 1, maxPort);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

startServer(PORT);
